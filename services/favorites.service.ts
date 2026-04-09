import api from './api';

export const favoritesService = {
  async getFavoritos() {
    const response = await api.get('/favoritos');
    return response.data;
  },

  async addFavorito(productoId: number) {
    const response = await api.post('/favoritos', { producto_id: productoId });
    return response.data;
  },

  async removeFavorito(productoId: number) {
    const response = await api.delete(`/favoritos/${productoId}`);
    return response.data;
  },
};
