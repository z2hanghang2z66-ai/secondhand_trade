import api from './axios';
import type { ApiResponse } from '../types';

export interface User {
  id: number;
  username: string;
  email?: string;
  phone?: string;
  nickname?: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
}

export interface LoginData {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email?: string;
  phone?: string;
  password: string;
}

export interface UpdateProfileData {
  nickname?: string;
  bio?: string;
  avatar?: string;
}

export const authApi = {
  login: (data: LoginData): Promise<ApiResponse<{ token: string; user: User }>> => api.post('/auth/login', data),
  register: (data: RegisterData): Promise<ApiResponse<{ token: string; user: User }>> => api.post('/auth/register', data),
  getProfile: (): Promise<ApiResponse<User>> => api.get('/auth/profile'),
  updateProfile: (data: UpdateProfileData): Promise<ApiResponse<User>> => api.put('/auth/profile', data),
  getUserDetail: (userId: number): Promise<ApiResponse<User>> => api.get(`/auth/users/${userId}`),
};
