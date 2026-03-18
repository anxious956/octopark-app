import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile, UserRole } from "@/types";

interface AuthState {
  user: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

/** Sync auth state to a cookie so Next.js middleware can read it */
function syncAuthCookie(user: Profile | null, isAuthenticated: boolean) {
  if (typeof document === "undefined") return;
  if (isAuthenticated && user) {
    const value = JSON.stringify({ state: { isAuthenticated: true, user: { role: user.role } } });
    document.cookie = `octopark-auth=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
  } else {
    document.cookie = "octopark-auth=; path=/; max-age=0; SameSite=Lax";
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,

      setUser: (user) => {
        syncAuthCookie(user, !!user);
        set({
          user,
          isAuthenticated: !!user,
          isLoading: false,
        });
      },

      setLoading: (isLoading) => set({ isLoading }),

      logout: () => {
        syncAuthCookie(null, false);
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
    }),
    {
      name: "octopark-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// Sync cookie on rehydration — subscribe to state changes
if (typeof window !== "undefined") {
  useAuthStore.subscribe((state) => {
    syncAuthCookie(state.user, state.isAuthenticated);
  });
}

// Selector helpers
export const selectUser = (state: AuthState) => state.user;
export const selectRole = (state: AuthState): UserRole | null => state.user?.role ?? null;
export const selectIsDriver = (state: AuthState) => state.user?.role === "driver";
export const selectIsOperator = (state: AuthState) => state.user?.role === "operator";
