import { z } from "zod/v4";
import { router, protectedProcedure, driverProcedure, operatorProcedure } from "../trpc";
import { supabase, isSupabaseMock } from "@/lib/supabase/client";
import type { Reservation } from "@/types";

export const reservationRouter = router({
  // Create reservation (driver)
  create: driverProcedure
    .input(
      z.object({
        lot_id: z.string().uuid(),
        scheduled_start: z.string(),
        scheduled_end: z.string(),
        vehicle_plate: z.string().optional(),
        pricing_rule_id: z.string().uuid().optional(),
        estimated_cost: z.number().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return {
          id: crypto.randomUUID(),
          ...input,
          driver_id: ctx.userId,
          status: "confirmed",
          actual_start: null,
          actual_end: null,
          final_cost: null,
          spot_number: null,
          cancellation_reason: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Reservation;
      }

      // Check for conflicting reservations
      const { data: conflicts } = await supabase
        .from("reservations")
        .select("id")
        .eq("lot_id", input.lot_id)
        .eq("driver_id", ctx.userId)
        .in("status", ["pending", "confirmed", "active"])
        .or(
          `and(scheduled_start.lte.${input.scheduled_end},scheduled_end.gte.${input.scheduled_start})`
        );

      if (conflicts && conflicts.length > 0) {
        throw new Error("Bu zaman araliginda zaten bir rezervasyonunuz var");
      }

      // Check availability
      const { data: lot } = await supabase
        .from("parking_lots")
        .select("available_spots")
        .eq("id", input.lot_id)
        .single();

      if (!lot || lot.available_spots <= 0) {
        throw new Error("Bu otopark su anda dolu");
      }

      const { data, error } = await supabase
        .from("reservations")
        .insert({
          ...input,
          driver_id: ctx.userId,
          status: "confirmed",
        })
        .select()
        .single();

      if (error) throw error;

      // Decrement available spots
      await supabase.rpc("decrement_available_spots", { lot_id: input.lot_id });

      return data as Reservation;
    }),

  // Get driver's reservations
  getMyReservations: driverProcedure
    .input(
      z.object({
        status: z.enum(["active", "upcoming", "past", "all"]).default("all"),
        page: z.number().int().min(1).default(1),
        pageSize: z.number().int().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { data: [], total: 0, page: 1, pageSize: input.pageSize, hasMore: false };
      }

      let query = supabase
        .from("reservations")
        .select("*, parking_lot:parking_lots(*), pricing_rule:pricing_rules(*)", {
          count: "exact",
        })
        .eq("driver_id", ctx.userId);

      const now = new Date().toISOString();

      switch (input.status) {
        case "active":
          query = query.in("status", ["active", "confirmed"]);
          break;
        case "upcoming":
          query = query.eq("status", "confirmed").gt("scheduled_start", now);
          break;
        case "past":
          query = query.in("status", ["completed", "cancelled", "expired"]);
          break;
      }

      const from = (input.page - 1) * input.pageSize;
      const to = from + input.pageSize - 1;

      const { data, error, count } = await query
        .order("scheduled_start", { ascending: false })
        .range(from, to);

      if (error) throw error;

      return {
        data: data as Reservation[],
        total: count ?? 0,
        page: input.page,
        pageSize: input.pageSize,
        hasMore: (count ?? 0) > from + input.pageSize,
      };
    }),

  // Get single reservation
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return null;
      }

      const { data, error } = await supabase
        .from("reservations")
        .select("*, parking_lot:parking_lots(*), pricing_rule:pricing_rules(*)")
        .eq("id", input.id)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Rezervasyon bulunamadi");

      // Check ownership
      if (data.driver_id !== ctx.userId) {
        const { data: lot } = await supabase
          .from("parking_lots")
          .select("operator_id")
          .eq("id", data.lot_id)
          .single();

        if (!lot || lot.operator_id !== ctx.userId) {
          throw new Error("Bu rezervasyonu goruntuleme yetkiniz yok");
        }
      }

      return data as Reservation;
    }),

  // Cancel reservation
  cancel: driverProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { id: input.id, status: "cancelled" } as unknown as Reservation;
      }

      const { data, error } = await supabase
        .from("reservations")
        .update({
          status: "cancelled",
          cancellation_reason: input.reason,
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.id)
        .eq("driver_id", ctx.userId)
        .in("status", ["pending", "confirmed"])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        await supabase.rpc("increment_available_spots", { lot_id: data.lot_id });
      }

      return data as Reservation;
    }),

  // Start parking session
  startSession: driverProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { id: input.id, status: "active", actual_start: new Date().toISOString() } as unknown as Reservation;
      }

      const { data, error } = await supabase
        .from("reservations")
        .update({
          status: "active",
          actual_start: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.id)
        .eq("driver_id", ctx.userId)
        .eq("status", "confirmed")
        .select()
        .single();

      if (error) throw error;
      return data as Reservation;
    }),

  // End parking session
  endSession: driverProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { id: input.id, status: "completed", actual_end: new Date().toISOString() } as unknown as Reservation;
      }

      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from("reservations")
        .update({
          status: "completed",
          actual_end: now,
          updated_at: now,
        })
        .eq("id", input.id)
        .eq("driver_id", ctx.userId)
        .eq("status", "active")
        .select("*, pricing_rule:pricing_rules(*)")
        .single();

      if (error) throw error;

      if (data) {
        await supabase.rpc("increment_available_spots", { lot_id: data.lot_id });
      }

      return data as Reservation;
    }),

  // Get operator reservations for their lots
  getOperatorReservations: operatorProcedure
    .input(
      z.object({
        lotId: z.string().uuid().optional(),
        status: z.string().optional(),
        page: z.number().int().min(1).default(1),
        pageSize: z.number().int().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      if (isSupabaseMock()) {
        return { data: [], total: 0, page: 1, pageSize: input.pageSize, hasMore: false };
      }

      const { data: lots } = await supabase
        .from("parking_lots")
        .select("id")
        .eq("operator_id", ctx.userId);

      if (!lots || lots.length === 0) {
        return { data: [], total: 0, page: 1, pageSize: input.pageSize, hasMore: false };
      }

      const lotIds = lots.map((l) => l.id);

      let query = supabase
        .from("reservations")
        .select("*, parking_lot:parking_lots(name), driver:profiles(full_name, phone)", {
          count: "exact",
        })
        .in("lot_id", lotIds);

      if (input.lotId) {
        query = query.eq("lot_id", input.lotId);
      }

      if (input.status) {
        query = query.eq("status", input.status);
      }

      const from = (input.page - 1) * input.pageSize;
      const to = from + input.pageSize - 1;

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      return {
        data: data ?? [],
        total: count ?? 0,
        page: input.page,
        pageSize: input.pageSize,
        hasMore: (count ?? 0) > from + input.pageSize,
      };
    }),
});
