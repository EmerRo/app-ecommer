import api from './api';

export interface Pedido {
  id: number;
  codigo: string;
  estado: string;
  total: number;
  subtotal: number;
  igv: number;
  fecha: string;
  metodo_pago?: string;
  forma_envio?: string;
  direccion_envio?: string;
  items: PedidoItem[];
  tracking?: TrackingStep[];
}

export interface PedidoItem {
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
  imagen_url?: string;
}

export interface TrackingStep {
  estado: string;
  fecha: string;
  descripcion?: string;
}

export interface CreatePedidoRequest {
  direccion_id?: number;
  forma_envio_id: number;
  tipo_pago_id: number;
  notas?: string;
  cupon_codigo?: string;
}

export const ordersService = {
  async getMisPedidos() {
    const response = await api.get('/pedidos/mis-pedidos');
    return response.data;
  },

  async getPedidoDetalle(id: number) {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
  },

  async getTracking(id: number) {
    const response = await api.get(`/pedidos/${id}/tracking`);
    return response.data;
  },

  async crearPedido(data: CreatePedidoRequest) {
    const response = await api.post('/pedidos/ecommerce', data);
    return response.data;
  },

  async getFormasEnvio() {
    const response = await api.get('/formas-envio/activas');
    return response.data;
  },

  async calcularCostoEnvio(data: { forma_envio_id: number; ubigeo_id?: string }) {
    const response = await api.post('/formas-envio/calcular-costo', data);
    return response.data;
  },

  async getTiposPago() {
    const response = await api.get('/tipos-pago/activos');
    return response.data;
  },

  async validarCupon(codigo: string) {
    const response = await api.post('/cupones/validar', { codigo });
    return response.data;
  },
};
