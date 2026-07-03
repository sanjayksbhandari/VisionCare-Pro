import apiClient from './client';
import type { ApiResponse, Order, User } from '@/types/api';

type PaginatedResult<T> = {
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type UserStatistics = {
  total_users?: number;
  active_users?: number;
  inactive_users?: number;
  patients?: number;
  doctors?: number;
  admins?: number;
  staff?: number;
};

type OrderStatistics = {
  total_orders?: number;
  pending?: number;
  confirmed?: number;
  processing?: number;
  shipped?: number;
  delivered?: number;
  cancelled?: number;
  total_revenue?: number;
};

type AppointmentStatistics = {
  total?: number;
  pending?: number;
  confirmed?: number;
  completed?: number;
  cancelled?: number;
};

export const adminApi = {
  userStatistics: () => apiClient.get<ApiResponse<UserStatistics>>('/users/statistics'),
  orderStatistics: () => apiClient.get<ApiResponse<OrderStatistics>>('/orders/statistics'),
  appointmentStatistics: () =>
    apiClient.get<ApiResponse<AppointmentStatistics>>('/appointments/statistics'),
  listUsers: (params?: Record<string, string | number | boolean>) =>
    apiClient.get<ApiResponse<PaginatedResult<User>>>('/users', { params }),
  deactivateUser: (userId: string) => apiClient.post<ApiResponse<User>>(`/users/${userId}/deactivate`),
  reactivateUser: (userId: string) => apiClient.post<ApiResponse<User>>(`/users/${userId}/reactivate`),
  recentOrders: (limit = 20) =>
    apiClient.get<ApiResponse<Order[]>>('/orders/recent', { params: { limit } }),
  ordersByStatus: (status: string, params?: Record<string, string | number>) =>
    apiClient.get<ApiResponse<PaginatedResult<Order>>>(`/orders/status/${status}`, { params }),
  updateOrderStatus: (orderId: string, status: string) =>
    apiClient.put<ApiResponse<Order>>(`/orders/${orderId}/status`, { status }),
};
