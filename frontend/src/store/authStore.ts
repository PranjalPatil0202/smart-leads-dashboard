import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  updateUser: (user: User) => void;
}

const getStoredAuth = (): { user: User | null; token: string | null } => {
  try {
    const token = localStorage.getItem('sld_token');
    const userStr = localStorage.getItem('sld_user');
    const user = userStr ? (JSON.parse(userStr) as User) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
};

const { token: initialToken, user: initialUser } = getStoredAuth();

export const useAuthStore = create<AuthState>((set) => ({
  user: initialUser,
  token: initialToken,
  isAuthenticated: !!(initialToken && initialUser),

  setAuth: (user: User, token: string) => {
    localStorage.setItem('sld_token', token);
    localStorage.setItem('sld_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem('sld_token');
    localStorage.removeItem('sld_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (user: User) => {
    localStorage.setItem('sld_user', JSON.stringify(user));
    set({ user });
  },
}));
