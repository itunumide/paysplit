import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/lib/constants";

export interface AuthUser {
  id?: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  role: Role | null;
  onboarding: unknown;
  setAuth: (p: {
    token: string;
    user: AuthUser | null;
    role: Role;
    onboarding?: unknown;
  }) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      role: null,
      onboarding: null,
      setAuth: ({ token, user, role, onboarding }) =>
        set({ token, user, role, onboarding: onboarding ?? null }),
      setToken: (token) => set({ token }),
      logout: () =>
        set({ token: null, user: null, role: null, onboarding: null }),
    }),
    { name: "paysplit-auth" },
  ),
);
