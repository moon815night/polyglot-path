/**
 * Auth state via Zustand.
 */
import { create } from 'zustand';
import { api, getToken, setToken } from '@/lib/api';
import type { User } from '../../api/types';

type AuthState = {
  user: User | null;
  loading: boolean;
  error: string | null;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; password: string; nickname: string; targetLang: 'en' | 'ja' | 'ko' }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  init: async () => {
    if (!getToken()) {
      set({ user: null });
      return;
    }
    set({ loading: true });
    try {
      const user = await api.get<User>('/api/auth/me');
      set({ user, loading: false });
    } catch {
      setToken(null);
      set({ user: null, loading: false });
    }
  },
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { user, token } = await api.post<{ user: User; token: string }>('/api/auth/login', { email, password });
      setToken(token);
      set({ user, loading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      set({ loading: false, error: message });
      throw err;
    }
  },
  register: async (payload) => {
    set({ loading: true, error: null });
    try {
      const { user, token } = await api.post<{ user: User; token: string }>('/api/auth/register', payload);
      setToken(token);
      set({ user, loading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Register failed';
      set({ loading: false, error: message });
      throw err;
    }
  },
  logout: async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // ignore
    }
    setToken(null);
    set({ user: null });
  },
  updateUser: (user) => set({ user }),
}));
