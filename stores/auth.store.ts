import { create } from 'zustand';
import { authService, User } from '@/services/auth.service';
import { useCartStore } from '@/stores/cart.store';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email, password) => {
    const { user } = await authService.login({ email, password });
    set({ user, isAuthenticated: true });
    // Sincronizar carrito local al servidor
    useCartStore.getState().syncLocalCartToServer();
  },

  register: async (data) => {
    await authService.register(data);
    // No auto-login: el usuario necesita verificar email primero
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const isAuth = await authService.isAuthenticated();
      if (isAuth) {
        // Primero intenta con datos locales (mas rapido)
        const storedUser = await authService.getStoredUser();
        if (storedUser) {
          set({ user: storedUser, isAuthenticated: true, isLoading: false });
        }
        // Luego refresca desde el servidor
        try {
          const user = await authService.getUser();
          set({ user, isAuthenticated: true, isLoading: false });
        } catch {
          // Si falla el refresh, mantiene los datos locales
          if (!storedUser) {
            set({ user: null, isAuthenticated: false, isLoading: false });
          }
        }
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user) => set({ user }),
}));
