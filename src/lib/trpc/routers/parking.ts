import { z } from "zod/v4";
import { router, publicProcedure, operatorProcedure } from "../trpc";
import { supabase, isSupabaseMock } from "@/lib/supabase/client";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { calculateDistance } from "@/lib/utils";
import type { ParkingLot } from "@/types";

export const parkingRouter = router({
  // Get nearby parking lots
  getNearby: publicProcedure
    .input(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
        radiusKm: z.number().default(5),
        filters: z
          .object({
            types: z.array(z.string()).optional(),
            amenities: z.array(z.string()).optional(),
            minRating: z.number().optional(),
            maxPrice: z.number().optional(),
            availableOnly: z.boolean().optional(),
          })
          .optional(),
      })
    )
    .query(async ({ input }) => {
      if (isSupabaseMock()) {
        // Return mock data with distance calculation
        return MOCK_PARKING_LOTS.map((lot) => ({
          ...lot,
          distance: calculateDistance(input.latitude, input.longitude, lot.latitude, lot.longitude),
        }))
          .filter((lot) => lot.distance <= input.radiusKm)
          .sort((a, b) => a.distance - b.distance);
      }

      let query = supabase
        .from("parking_lots")
        .select("*")
        .eq("is_active", true);

      if (input.filters?.types && input.filters.types.length > 0) {
        query = query.in("type", input.filters.types);
      }

      if (input.filters?.availableOnly) {
        query = query.gt("available_spots", 0);
      }

      if (input.filters?.minRating) {
        query = query.gte("rating", input.filters.minRating);
      }

      if (input.filters?.amenities && input.filters.amenities.length > 0) {
        query = query.contains("amenities", input.filters.amenities);
      }

      const { data, error } = await query;

      if (error) throw error;

      const lotsWithDistance = (data as ParkingLot[])
        .map((lot) => ({
          ...lot,
          distance: calculateDistance(
            input.latitude,
            input.longitude,
            lot.latitude,
            lot.longitude
          ),
        }))
        .filter((lot) => lot.distance <= input.radiusKm)
        .sort((a, b) => a.distance - b.distance);

      return lotsWithDistance;
    }),

  // Get single parking lot
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      if (isSupabaseMock()) {
        const lot = MOCK_PARKING_LOTS.find((l) => l.id === input.id);
        return lot ?? null;
      }

      const { data, error } = await supabase
        .from("parking_lots")
        .select(
          `
          *,
          pricing_rules(*),
          reviews(*, profile:profiles(full_name, avatar_url))
        `
        )
        .eq("id", input.id)
        .single();

      if (error) throw error;
      return data;
    }),

  // Create parking lot (operator only)
  create: operatorProcedure
    .input(
      z.object({
        name: z.string().min(2).max(100),
        description: z.string().optional(),
        type: z.enum(["garage", "open_lot", "street", "underground"]),
        address: z.string().min(5),
        city: z.string().min(2),
        district: z.string().optional(),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        total_spots: z.number().int().min(1),
        amenities: z.array(z.string()).default([]),
        images: z.array(z.string()).default([]),
        operating_hours: z.record(z.string(), z.object({ open: z.string(), close: z.string() })).optional(),
        is_24h: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { id: crypto.randomUUID(), ...input, operator_id: ctx.userId, slug: generateSlug(input.name), available_spots: input.total_spots };
      }

      const slug = generateSlug(input.name);

      const { data, error } = await supabase
        .from("parking_lots")
        .insert({
          ...input,
          operator_id: ctx.userId,
          slug,
          available_spots: input.total_spots,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    }),

  // Update parking lot
  update: operatorProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        name: z.string().min(2).max(100).optional(),
        description: z.string().optional(),
        total_spots: z.number().int().min(1).optional(),
        amenities: z.array(z.string()).optional(),
        images: z.array(z.string()).optional(),
        operating_hours: z.record(z.string(), z.object({ open: z.string(), close: z.string() })).optional(),
        is_24h: z.boolean().optional(),
        is_active: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { ...input };
      }

      const { id, ...updates } = input;

      const { data, error } = await supabase
        .from("parking_lots")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id)
        .eq("operator_id", ctx.userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    }),

  // Delete parking lot
  delete: operatorProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { success: true };
      }

      const { error } = await supabase
        .from("parking_lots")
        .delete()
        .eq("id", input.id)
        .eq("operator_id", ctx.userId);

      if (error) throw error;
      return { success: true };
    }),

  // Get operator's parking lots
  getMyLots: operatorProcedure.query(async ({ ctx }) => {
    if (isSupabaseMock()) {
      return MOCK_PARKING_LOTS as ParkingLot[];
    }

    const { data, error } = await supabase
      .from("parking_lots")
      .select("*, pricing_rules(*)")
      .eq("operator_id", ctx.userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as ParkingLot[];
  }),
});

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}
