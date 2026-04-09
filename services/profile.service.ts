import api from './api';

export interface Direccion {
  id: number;
  nombre: string;
  direccion: string;
  referencia?: string;
  departamento?: string;
  provincia?: string;
  distrito?: string;
  ubigeo_id?: string;
  es_predeterminada: boolean;
  telefono?: string;
}

export const profileService = {
  async updateProfile(data: FormData) {
    const response = await api.post('/user/update-profile', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async changePassword(data: { current_password: string; password: string; password_confirmation: string }) {
    const response = await api.post('/user/change-password', data);
    return response.data;
  },

  async getMisDirecciones(): Promise<Direccion[]> {
    const response = await api.get('/mis-direcciones');
    return response.data;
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

  async getDepartamentos() {
    const response = await api.get('/departamentos');
    return response.data;
  },

  async getProvincias(departamentoId: string) {
    const response = await api.get(`/provincias/${departamentoId}`);
    return response.data;
  },

  async getDistritos(departamentoId: string, provinciaId: string) {
    const response = await api.get(`/distritos/${departamentoId}/${provinciaId}`);
    return response.data;
  },
};
