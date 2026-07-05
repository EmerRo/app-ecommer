import api from './api';

export interface CartItem {
  id?: number;
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen_url?: string;
  imagen_principal?: string;
  stock: number;
  stock_disponible?: number;
  codigo_producto?: string;
  categoria?: string;
  marca?: string;
  descuento_porcentaje?: number | null;
  precio_con_descuento?: number | null;
}

export interface Cart {
  items: CartItem[];
  total: number;
  cantidad_total: number;
}

export const cartService = {
  async getCart(): Promise<Cart> {
    const response = await api.get('/cart');
    const data = response.data;

    // El backend devuelve un array de items directamente, no un objeto
    if (Array.isArray(data)) {
      const items = data;
      const total = items.reduce((sum: number, i: any) => {
        const precio = Number(i.precio_con_descuento || i.precio || 0);
        return sum + precio * (i.cantidad || 1);
      }, 0);
      const cantidad_total = items.reduce((sum: number, i: any) => sum + (i.cantidad || 1), 0);
      return { items, total, cantidad_total };
    }

    // Si es objeto, devolver tal cual
    return data;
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
