import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { supabase, isSupabaseMock } from "@/lib/supabase/client";
import type { UserRole } from "@/types";

export interface TRPCContext {
  userId: string | null;
  userRole: UserRole | null;
}

export async function createContext(): Promise<TRPCContext> {
  if (isSupabaseMock()) {
    // In mock mode, check the Zustand auth store isn't available server-side
    // Return unauthenticated context — pages use mock data directly anyway
    return { userId: null, userRole: null };
  }

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return { userId: null, userRole: null };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();

    return {
      userId: session.user.id,
      userRole: (profile?.role as UserRole) ?? null,
    };
  } catch {
    return { userId: null, userRole: null };
  }
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory;

// Auth middleware
const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Giris yapmaniz gerekiyor" });
  }
  return next({
    ctx: {
      userId: ctx.userId,
      userRole: ctx.userRole,
    },
  });
});

export const protectedProcedure = t.procedure.use(isAuthed);

// Role-based middleware
const isOperator = t.middleware(({ ctx, next }) => {
  if (!ctx.userId || ctx.userRole !== "operator") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Isletmeci yetkisi gerekiyor" });
  }
  return next({
    ctx: {
      userId: ctx.userId,
      userRole: ctx.userRole as "operator",
    },
  });
});

export const operatorProcedure = t.procedure.use(isOperator);

const isDriver = t.middleware(({ ctx, next }) => {
  if (!ctx.userId || ctx.userRole !== "driver") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Surucu yetkisi gerekiyor" });
  }
  return next({
    ctx: {
      userId: ctx.userId,
      userRole: ctx.userRole as "driver",
    },
  });
});

export const driverProcedure = t.procedure.use(isDriver);
