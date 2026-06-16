import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  user: { name: string; email: string; avatarUrl: string } | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,

  login: async (email: string, _password: string) => {
    // Simulate login - in production this would be a real API call
    await new Promise((r) => setTimeout(r, 800));
    if (email && _password.length >= 3) {
      set({
        isAuthenticated: true,
        user: {
          name: email.split('@')[0],
          email,
          avatarUrl: `https://i.pravatar.cc/150?u=${email}`,
        },
      });
      return true;
    }
    return false;
  },

  logout: () => {
    set({ isAuthenticated: false, user: null });
  },
}));
