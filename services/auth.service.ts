import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombres: string;
  apellidos: string;
  email: string;
  password: string;
  password_confirmation: string;
  tipo_documento_id?: number;
  numero_documento?: string;
  telefono?: string;
}

export interface User {
  id: number;
  name: string;
  nombre_completo?: string;
  nombres?: string;
  apellidos?: string;
  email: string;
  telefono?: string;
  foto_url?: string;
  foto?: string;
  avatar?: string;
  profile_photo?: string;
  tipo_usuario?: string;
  numero_documento?: string;
  permissions?: string[];
}

export const authService = {
  async login(data: LoginRequest) {
    const response = await api.post('/login', data);
    const { token, user, tipo_usuario } = response.data;

    // Normalizar el nombre (admin usa "name", cliente usa "nombre_completo")
    const normalizedUser: User = {
      ...user,
      name: user.name || user.nombre_completo || `${user.nombres || ''} ${user.apellidos || ''}`.trim(),
      tipo_usuario,
    };

    await AsyncStorage.setItem('auth_token', token);
    await AsyncStorage.setItem('user_data', JSON.stringify(normalizedUser));
    return { token, user: normalizedUser };
  },

  async register(data: RegisterRequest) {
    const response = await api.post('/register', data);
    const { token, user } = response.data;
    if (token) {
      const normalizedUser: User = {
        ...user,
        name: user.name || user.nombre_completo || `${user.nombres || ''} ${user.apellidos || ''}`.trim(),
      };
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(normalizedUser));
    }
    return response.data;
  },

  async logout() {
    try {
      await api.post('/logout');
    } finally {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user_data');
    }
  },

  async getUser(): Promise<User> {
    const response = await api.get('/user');
    const data = response.data;
    // El endpoint /user devuelve { status, tipo_usuario, user }
    const user = data.user || data;
    const normalized: User = {
      ...user,
      name: user.name || user.nombre_completo || `${user.nombres || ''} ${user.apellidos || ''}`.trim(),
      tipo_usuario: data.tipo_usuario,
    };
    // Actualizar datos locales
    await AsyncStorage.setItem('user_data', JSON.stringify(normalized));
    return normalized;
  },

  async checkEmail(email: string) {
    const response = await api.post('/check-email', { email });
    return response.data;
  },

  async forgotPassword(email: string) {
    const response = await api.post('/forgot-password', { email });
    return response.data;
  },

  async resetPassword(data: { email: string; token: string; password: string; password_confirmation: string }) {
    const response = await api.post('/reset-password', data);
    return response.data;
  },

  async getStoredUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem('user_data');
    return data ? JSON.parse(data) : null;
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem('auth_token');
    return !!token;
  },

  async uploadPhoto(uri: string) {
    const formData = new FormData();
    const filename = uri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    formData.append('foto', { uri, name: filename, type } as any);
    const response = await api.post('/cliente/upload-foto', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async deletePhoto() {
    const response = await api.delete('/cliente/delete-foto');
    return response.data;
  },
};
