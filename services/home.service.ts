import api from './api';

export interface Banner {
  id: number;
  titulo?: string;
  imagen_url: string;
  link?: string;
  tipo?: string;
  orden?: number;
}

export interface Oferta {
  id: number;
  nombre: string;
  descripcion?: string;
  porcentaje_descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
  imagen_url?: string;
  productos?: any[];
}

export const homeService = {
  async getBanners() {
    const response = await api.get('/banners/publicos');
    return response.data;
  },

  async getBannersHorizontales() {
    const response = await api.get('/banners-horizontales/publicos');
    return response.data;
  },

  async getBannersPromocionales() {
    const response = await api.get('/banners-promocionales/publicos');
    return response.data;
  },

  async getFlashSales() {
    const response = await api.get('/banners-flash-sales/activos');
    return response.data;
  },

  async getOfertas() {
    const response = await api.get('/ofertas/publicas');
    return response.data;
  },

  async getOfertasFlashSales() {
    const response = await api.get('/ofertas/flash-sales');
    return response.data;
  },

  async getProductosEnOferta() {
    const response = await api.get('/ofertas/productos');
    return response.data;
  },

  async getOfertaPrincipalDelDia() {
    const response = await api.get('/ofertas/principal-del-dia');
    return response.data;
  },

  async getBannerOfertaActivo() {
    const response = await api.get('/banners-ofertas/activo');
    return response.data;
  },

  async getEmpresaInfo() {
    const response = await api.get('/empresa-info/publica');
    return response.data;
  },

  async getCuponesActivos() {
    const response = await api.get('/cupones/activos');
    return response.data;
  },
};
