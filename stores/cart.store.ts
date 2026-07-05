import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cartService, CartItem } from '@/services/cart.service';

const LOCAL_CART_KEY = 'local_cart';

interface LocalCartItem {
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen_url?: string;
  stock: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  isLoading: boolean;
  loadCart: (isAuthenticated: boolean) => Promise<void>;
  addItem: (productoId: number, cantidad?: number, productInfo?: Partial<LocalCartItem>) => Promise<void>;
  updateQuantity: (productoId: number, cantidad: number) => Promise<void>;
  removeItem: (productoId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  syncLocalCartToServer: () => Promise<void>;
}

// Helpers para carrito local
async function getLocalCart(): Promise<LocalCartItem[]> {
  try {
    const stored = await AsyncStorage.getItem(LOCAL_CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

async function saveLocalCart(items: LocalCartItem[]) {
  await AsyncStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
}

async function clearLocalCart() {
  await AsyncStorage.removeItem(LOCAL_CART_KEY);
}

function calcTotal(items: LocalCartItem[]) {
  return items.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
}

function calcCount(items: LocalCartItem[]) {
  return items.reduce((sum, i) => sum + i.cantidad, 0);
}

// Verificar si hay token (usuario logueado)
async function isLoggedIn(): Promise<boolean> {
  const token = await AsyncStorage.getItem('auth_token');
  return !!token;
}

// Parsear respuesta del carrito del servidor (maneja distintas estructuras)
function parseServerCart(cart: any) {
  const data = cart?.data || cart;
  const items = data?.items || data?.productos || [];
  const total = Number(data?.total || 0);
  const itemCount = data?.cantidad_total || data?.item_count || items.reduce((s: number, i: any) => s + (i.cantidad || 1), 0);
  return { items, total, itemCount };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  itemCount: 0,
  isLoading: false,

  loadCart: async (isAuthenticated: boolean) => {
    set({ isLoading: true });
    try {
      if (isAuthenticated) {
        try {
          const cart = await cartService.getCart();
          set({ ...parseServerCart(cart), isLoading: false });
        } catch {
          // Si falla el servidor, cargar carrito local como fallback
          const localItems = await getLocalCart();
          set({
            items: localItems as CartItem[],
            total: calcTotal(localItems),
            itemCount: calcCount(localItems),
            isLoading: false,
          });
        }
      } else {
        // Cargar carrito local
        const localItems = await getLocalCart();
        set({
          items: localItems as CartItem[],
          total: calcTotal(localItems),
          itemCount: calcCount(localItems),
          isLoading: false,
        });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  addItem: async (productoId, cantidad = 1, productInfo) => {
    const authenticated = await isLoggedIn();

    if (authenticated) {
      await cartService.addToCart(productoId, cantidad);
      const cart = await cartService.getCart();
      set(parseServerCart(cart));
    } else {
      // Guardar localmente
      const localItems = await getLocalCart();
      const existingIndex = localItems.findIndex((i) => i.producto_id === productoId);

      if (existingIndex >= 0) {
        localItems[existingIndex].cantidad += cantidad;
      } else {
        localItems.push({
          producto_id: productoId,
          nombre: productInfo?.nombre || 'Producto',
          precio: productInfo?.precio || 0,
          cantidad,
          imagen_url: productInfo?.imagen_url,
          stock: productInfo?.stock || 99,
        });
      }

      await saveLocalCart(localItems);
      set({
        items: localItems as CartItem[],
        total: calcTotal(localItems),
        itemCount: calcCount(localItems),
      });
    }
  },

  updateQuantity: async (productoId, cantidad) => {
    const authenticated = await isLoggedIn();

    if (authenticated) {
      await cartService.updateQuantity(productoId, cantidad);
      const cart = await cartService.getCart();
      set(parseServerCart(cart));
    } else {
      const localItems = await getLocalCart();
      const item = localItems.find((i) => i.producto_id === productoId);
      if (item) {
        item.cantidad = cantidad;
        await saveLocalCart(localItems);
        set({
          items: localItems as CartItem[],
          total: calcTotal(localItems),
          itemCount: calcCount(localItems),
        });
      }
    }
  },

  removeItem: async (productoId) => {
    const authenticated = await isLoggedIn();

    if (authenticated) {
      await cartService.removeFromCart(productoId);
      const cart = await cartService.getCart();
      set(parseServerCart(cart));
    } else {
      let localItems = await getLocalCart();
      localItems = localItems.filter((i) => i.producto_id !== productoId);
      await saveLocalCart(localItems);
      set({
        items: localItems as CartItem[],
        total: calcTotal(localItems),
        itemCount: calcCount(localItems),
      });
    }
  },

  clearCart: async () => {
    const authenticated = await isLoggedIn();

    if (authenticated) {
      await cartService.clearCart();
    }
    await clearLocalCart();
    set({ items: [], total: 0, itemCount: 0 });
  },

  // Sincronizar carrito local al servidor cuando el usuario inicia sesion
  syncLocalCartToServer: async () => {
    try {
      const localItems = await getLocalCart();
      if (localItems.length === 0) return;

      // Agregar cada item local al carrito del servidor
      for (const item of localItems) {
        try {
          await cartService.addToCart(item.producto_id, item.cantidad);
        } catch {
          // Si falla un item, continuar con los demas
        }
      }

      // Limpiar carrito local
      await clearLocalCart();

      // Recargar carrito del servidor
      const cart = await cartService.getCart();
      set(parseServerCart(cart));
    } catch {}
  },
}));
