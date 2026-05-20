import { apiClient } from './axios';
import { ApiResponse, AuthResponse } from '../types';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'sales';
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authApi = {
  register: async (input: RegisterInput): Promise<ApiResponse<AuthResponse>> => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', input);
    return res.data;
  },

  login: async (input: LoginInput): Promise<ApiResponse<AuthResponse>> => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', input);
    return res.data;
  },

  getMe: async (): Promise<ApiResponse<{ user: AuthResponse['user'] }>> => {
    const res = await apiClient.get<ApiResponse<{ user: AuthResponse['user'] }>>('/auth/me');
    return res.data;
  },
};
