import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const isMock = !supabaseUrl || supabaseUrl.includes("placeholder");

export const supabase = isMock
  ? (createMockClient() as unknown as ReturnType<typeof createClient>)
  : createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });

export function isSupabaseMock(): boolean {
  return isMock;
}

// Lightweight mock client that won't crash when methods are called
function createMockClient() {
  const noopQuery = () => ({
    select: () => noopQuery(),
    insert: () => noopQuery(),
    update: () => noopQuery(),
    delete: () => noopQuery(),
    eq: () => noopQuery(),
    neq: () => noopQuery(),
    gt: () => noopQuery(),
    gte: () => noopQuery(),
    lt: () => noopQuery(),
    lte: () => noopQuery(),
    in: () => noopQuery(),
    contains: () => noopQuery(),
    or: () => noopQuery(),
    order: () => noopQuery(),
    range: () => noopQuery(),
    single: () => Promise.resolve({ data: null, error: null, count: 0 }),
    then: (resolve: (val: { data: null; error: null; count: number }) => void) =>
      Promise.resolve({ data: null, error: null, count: 0 }).then(resolve),
  });

  return {
    auth: {
      getSession: () =>
        Promise.resolve({ data: { session: null }, error: null }),
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      signUp: () =>
        Promise.resolve({ data: { user: null, session: null }, error: { message: "Supabase not configured" } }),
      signInWithPassword: () =>
        Promise.resolve({ data: { user: null, session: null }, error: { message: "Supabase not configured" } }),
      signInWithOAuth: () =>
        Promise.resolve({ data: { url: null, provider: null }, error: { message: "Supabase not configured" } }),
      signOut: () => Promise.resolve({ error: null }),
      resetPasswordForEmail: () => Promise.resolve({ data: {}, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      exchangeCodeForSession: () =>
        Promise.resolve({ data: { user: null, session: null }, error: { message: "Supabase not configured" } }),
    },
    from: () => noopQuery(),
    rpc: () => Promise.resolve({ data: null, error: null }),
    channel: () => ({
      on: () => ({ subscribe: () => {} }),
      subscribe: () => {},
      unsubscribe: () => {},
    }),
    removeChannel: () => {},
  };
}
