import api from './api';

export interface Direccion {
  id: number;
  nombre_destinatario: string;
  direccion_completa: string;
  id_ubigeo: string;
  telefono?: string;
  predeterminada: boolean;
  activa: boolean;
  ubigeo?: {
    id_ubigeo: string;
    departamento: string;
    provincia: string;
    distrito: string;
    departamento_nombre: string;
    provincia_nombre: string;
    distrito_nombre: string;
  };
}

export interface Departamento {
  id: string;
  nombre: string;
  id_ubigeo: string;
}

export interface Provincia {
  id: string;
  nombre: string;
  id_ubigeo: string;
}

export interface Distrito {
  id: string;
  nombre: string;
  id_ubigeo: string;
}

export const addressService = {
  async getDirecciones(): Promise<Direccion[]> {
    const response = await api.get('/mis-direcciones');
    return response.data?.direcciones || response.data || [];
  },

  async crearDireccion(data: Partial<Direccion>) {
    const response = await api.post('/mis-direcciones', data);
    return response.data;
  },

  async actualizarDireccion(id: number, data: Partial<Direccion>) {
    const response = await api.put(`/mis-direcciones/${id}`, data);
    return response.data;
  },

  async eliminarDireccion(id: number) {
    const response = await api.delete(`/mis-direcciones/${id}`);
    return response.data;
  },

  async establecerPredeterminada(id: number) {
    const response = await api.patch(`/mis-direcciones/${id}/predeterminada`);
    return response.data;
  },

  // Ubigeo
  async getDepartamentos(): Promise<Departamento[]> {
    const response = await api.get('/departamentos');
    return response.data;
  },

  async getProvincias(departamentoId: string): Promise<Provincia[]> {
    const response = await api.get(`/provincias/${departamentoId}`);
    return response.data;
  },

  async getDistritos(departamentoId: string, provinciaId: string): Promise<Distrito[]> {
    const response = await api.get(`/distritos/${departamentoId}/${provinciaId}`);
    return response.data;
  },
};
