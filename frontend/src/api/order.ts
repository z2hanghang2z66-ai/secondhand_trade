import api from './axios';
import type { ApiResponse } from '../types';

export interface Order {
  id: number;
  orderNo: string;
  totalAmount: number;
  status: string;
  shippingAddress: string;
  shippingName: string;
  shippingPhone: string;
  items: any[];
  buyer: any;
  seller: any;
  createdAt: string;
}

export const orderApi = {
  createOrder: (data: any): Promise<ApiResponse<Order>> => api.post('/orders', data),
  getOrders: (params?: { role?: string; status?: string }): Promise<ApiResponse<Order[]>> => api.get('/orders', { params }),
  getOrderById: (id: number): Promise<ApiResponse<Order>> => api.get(`/orders/${id}`),
  updateOrderStatus: (id: number, data: any): Promise<ApiResponse<Order>> => api.put(`/orders/${id}/status`, data),
};
