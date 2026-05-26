import apiClient from './client';
import type { ApiResponse, Order } from '@/types/api';

export const ordersApi = {
  create: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Order>>('/orders', payload),
  byId: (id: string) => apiClient.get<ApiResponse<Order>>(`/orders/${id}`),
  byPatient: (patientId: string) =>
    apiClient.get<ApiResponse<{ data: Order[] } | Order[]>>(`/orders/patient/${patientId}`),
};
