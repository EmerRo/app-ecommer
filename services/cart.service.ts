import api from './api';

export interface CartItem {
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen_url?: string;
  stock: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  cantidad_total: number;
}

export const cartService = {
  async getCart(): Promise<Cart> {
    const response = await api.get('/cart');
    return response.data;
  },

  async addToCart(producto_id: number, cantidad: number = 1) {
    const response = await api.post('/cart/add', { producto_id, cantidad });
    return response.data;
  },

  async updateQuantity(producto_id: number, cantidad: number) {
    const response = await api.put(`/cart/update/${producto_id}`, { cantidad });
    return response.data;
  },

  async removeFromCart(producto_id: number) {
    const response = await api.delete(`/cart/remove/${producto_id}`);
    return response.data;
  },

  async clearCart() {
    const response = await api.delete('/cart/clear');
    return response.data;
  },

  async syncCart(items: { producto_id: number; cantidad: number }[]) {
    const response = await api.post('/cart/sync', { items });
    return response.data;
  },
};
