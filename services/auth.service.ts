import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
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
  email: string;
  telefono?: string;
  foto_url?: string;
  permissions?: string[];
}

export const authService = {
  async login(data: LoginRequest) {
    const response = await api.post('/login', data);
    const { token, user } = response.data;
    await AsyncStorage.setItem('auth_token', token);
    await AsyncStorage.setItem('user_data', JSON.stringify(user));
    return { token, user };
  },

  async register(data: RegisterRequest) {
    const response = await api.post('/register', data);
    const { token, user } = response.data;
    if (token) {
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));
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
    return response.data;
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
};
