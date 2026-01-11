import api from './axios';
import type { ApiResponse, PagedResponse } from '../types';

export interface Product {
  id: number;
  title: string;
  description?: string;
  price: number;
  originalPrice?: number;
  condition: string;
  images: string[];
  status: string;
  viewCount: number;
  likeCount: number;
  seller: {
    id: number;
    username: string;
    avatar?: string;
    nickname?: string;
  };
  category: {
    id: number;
    name: string;
    icon?: string;
  };
  createdAt: string;
}

export interface ProductQuery {
  page?: number;
  limit?: number;
  categoryId?: number;
  keyword?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  status?: string;
}

export const productApi = {
  getProducts: (params?: ProductQuery): Promise<PagedResponse<Product>> => api.get('/products', { params }),
  getProductById: (id: number): Promise<ApiResponse<Product>> => api.get(`/products/${id}`),
  createProduct: (data: any): Promise<ApiResponse<Product>> => api.post('/products', data),
  updateProduct: (id: number, data: any): Promise<ApiResponse<Product>> => api.put(`/products/${id}`, data),
  getCategories: (): Promise<ApiResponse<Array<{ id: number; name: string; icon?: string }>>> => api.get('/products/categories'),
};
