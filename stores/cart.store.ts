import { create } from 'zustand';
import { cartService, CartItem } from '@/services/cart.service';

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  isLoading: boolean;
  loadCart: () => Promise<void>;
  addItem: (productoId: number, cantidad?: number) => Promise<void>;
  updateQuantity: (productoId: number, cantidad: number) => Promise<void>;
  removeItem: (productoId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  total: 0,
  itemCount: 0,
  isLoading: false,

  loadCart: async () => {
    set({ isLoading: true });
    try {
      const cart = await cartService.getCart();
      set({
        items: cart.items || [],
        total: cart.total || 0,
        itemCount: cart.cantidad_total || 0,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  addItem: async (productoId, cantidad = 1) => {
    await cartService.addToCart(productoId, cantidad);
    const cart = await cartService.getCart();
    set({ items: cart.items, total: cart.total, itemCount: cart.cantidad_total });
  },

  updateQuantity: async (productoId, cantidad) => {
    await cartService.updateQuantity(productoId, cantidad);
    const cart = await cartService.getCart();
    set({ items: cart.items, total: cart.total, itemCount: cart.cantidad_total });
  },

  removeItem: async (productoId) => {
    await cartService.removeFromCart(productoId);
    const cart = await cartService.getCart();
    set({ items: cart.items, total: cart.total, itemCount: cart.cantidad_total });
  },

  clearCart: async () => {
    await cartService.clearCart();
    set({ items: [], total: 0, itemCount: 0 });
  },
}));
