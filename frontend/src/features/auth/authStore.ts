import { create } from 'zustand';
import { apiFetch } from '../../lib/apiClient';

export interface User {
  id: number;
  email: string;
  full_name: string;
  is_admin: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  fetchMe: () => Promise<void>;
  logout: () => void;
}

const TOKEN_KEY = 'retrovital_token';

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem(TOKEN_KEY),
  user: null,

  login: async (email, password) => {
    const res = await apiFetch<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem(TOKEN_KEY, res.access_token);
    set({ token: res.access_token });
    await get().fetchMe();
  },

  register: async (email, password, fullName) => {
    await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName }),
    });
    await get().login(email, password);
  },

  fetchMe: async () => {
    const token = get().token;
    if (!token) return;
    try {
      const user = await apiFetch<User>('/auth/me', {}, token);
      set({ user });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      set({ token: null, user: null });
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({ token: null, user: null });
  },
}));
