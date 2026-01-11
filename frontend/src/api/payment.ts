import api from './axios';
import type { ApiResponse } from '../types';

export const paymentApi = {
  createPayment: (data: { orderId: number; paymentMethod: string }): Promise<ApiResponse<{ paymentUrl: string }>> => api.post('/payments', data),
};
