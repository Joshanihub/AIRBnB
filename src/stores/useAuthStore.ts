import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: 'CLIENT' | 'HOST' | 'ADMIN' | 'SUPER_ADMIN' | 'GATEKEEPER';
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true, // Initially true while we verify session on mount
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));
