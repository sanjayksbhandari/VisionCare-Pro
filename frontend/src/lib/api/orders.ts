import apiClient from './client';
import type { ApiResponse, Order } from '@/types/api';

type PaginatedOrders = {
  data: Order[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export const ordersApi = {
  create: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Order>>('/orders', payload),
  byId: (id: string) => apiClient.get<ApiResponse<Order>>(`/orders/${id}`),
  myOrders: (params?: Record<string, string | number>) =>
    apiClient.get<ApiResponse<PaginatedOrders | Order[]>>('/orders/me', { params }),
  byPatient: (patientId: string) =>
    apiClient.get<ApiResponse<PaginatedOrders | Order[]>>(`/orders/patient/${patientId}`),
};
