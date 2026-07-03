import apiClient from './client';
import type { ApiResponse, Appointment } from '@/types/api';

export const appointmentsApi = {
  create: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Appointment>>('/appointments', payload),
  upcoming: (params?: Record<string, string | number>) =>
    apiClient.get<ApiResponse<{ data: Appointment[] } | Appointment[]>>('/appointments/upcoming', {
      params,
    }),
  byId: (id: string) => apiClient.get<ApiResponse<Appointment>>(`/appointments/${id}`),
  updateStatus: (id: string, status: string, notes?: string) =>
    apiClient.put<ApiResponse<Appointment>>(`/appointments/${id}/status`, { status, notes }),
  cancel: (id: string, cancellationReason: string) =>
    apiClient.post<ApiResponse<Appointment>>(`/appointments/${id}/cancel`, { cancellationReason }),
  statistics: () => apiClient.get<ApiResponse<Record<string, number>>>('/appointments/statistics'),
};
