import { create } from 'zustand';
import type { UserSummary } from '@/types/api';

interface AuthState {
  accessToken: string | null;
  user: UserSummary | null;
  isInitialized: boolean;
  setAuth: (accessToken: string, user: UserSummary) => void;
  setUser: (user: UserSummary) => void;
  clearAuth: () => void;
  setInitialized: (initialized: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isInitialized: false,
  setAuth: (accessToken, user) => set({ accessToken, user, isInitialized: true }),
  setUser: (user) => set({ user }),
  clearAuth: () => set({ accessToken: null, user: null, isInitialized: true }),
  setInitialized: (isInitialized) => set({ isInitialized }),
}));
