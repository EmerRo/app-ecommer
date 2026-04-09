import api from './api';

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio_venta: number;
  precio_anterior?: number;
  stock: number;
  imagen_url?: string;
  imagenes?: string[];
  categoria_id?: number;
  categoria_nombre?: string;
  marca_nombre?: string;
  rating?: number;
  en_oferta?: boolean;
  porcentaje_descuento?: number;
  slug?: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  imagen_url?: string;
  icono?: string;
  productos_count?: number;
  subcategorias?: Categoria[];
}

export interface Marca {
  id: number;
  nombre: string;
  logo_url?: string;
}

export interface ProductosParams {
  page?: number;
  per_page?: number;
  categoria_id?: number;
  marca_id?: number;
  precio_min?: number;
  precio_max?: number;
  orden?: string;
  buscar?: string;
}

export const productsService = {
  async getProductosPublicos(params?: ProductosParams) {
    const response = await api.get('/productos-publicos', { params });
    return response.data;
  },

  async getProductosDestacados() {
    const response = await api.get('/productos-destacados');
    return response.data;
  },

  async getProductoDetalle(id: number) {
    const response = await api.get(`/productos-publicos/${id}`);
    return response.data;
  },

  async buscarProductos(query: string) {
    const response = await api.get('/productos/buscar', { params: { q: query } });
    return response.data;
  },

  async getCategorias() {
    const response = await api.get('/categorias/publicas');
    return response.data;
  },

  async getCategoriasSidebar() {
    const response = await api.get('/categorias-sidebar');
    return response.data;
  },

  async getMarcas() {
    const response = await api.get('/marcas/publicas');
    return response.data;
  },

  async getMarcasPorCategoria(categoriaId?: number) {
    const response = await api.get('/marcas/por-categoria', { params: { categoria_id: categoriaId } });
    return response.data;
  },
};
