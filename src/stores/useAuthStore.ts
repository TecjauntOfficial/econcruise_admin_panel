import { create } from 'zustand';
import api from '../lib/axios';
import Cookies from 'js-cookie';

interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });

      // Store token in cookies
      Cookies.set('token', res.data.token);

      // Optionally fetch user profile
      const profileRes = await api.get('/auth/profile');
      set({ user: profileRes.data, loading: false });
    } catch (err: any) {
      set({ error: err?.response?.data?.message || err.message, loading: false });
    }
  },

  fetchProfile: async () => {
    try {
      const res = await api.get('/auth/profile');
      set({ user: res.data });
    } catch {
      set({ user: null });
    }
  },

  logout: () => {
    Cookies.remove('token');
    set({ user: null });
  }
}));

export default useAuthStore;
