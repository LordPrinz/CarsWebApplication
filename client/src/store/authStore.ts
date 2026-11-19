import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '../models/auth';

interface AuthState {
  user: AuthUser | null;
  // Ustawiane, gdy backend odrzucił token (401), żeby ekran logowania mógł to wyjaśnić.
  sessionExpired: boolean;
  login: (user: AuthUser) => void;
  logout: (expired?: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      sessionExpired: false,
      login: (user) => set({ user, sessionExpired: false }),
      logout: (expired = false) => set({ user: null, sessionExpired: expired }),
    }),
    {
      name: 'cars-auth',
      partialize: (state) => ({ user: state.user }),
    },
  ),
);

export const selectIsAdmin = (state: AuthState) => state.user?.roles.includes('Admin') ?? false;
