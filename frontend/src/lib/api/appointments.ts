import apiClient from './client';
import type { ApiResponse, Appointment } from '@/types/api';

export const appointmentsApi = {
  create: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Appointment>>('/appointments', payload),
  upcoming: () => apiClient.get<ApiResponse<{ data: Appointment[] } | Appointment[]>>('/appointments/upcoming'),
  byId: (id: string) => apiClient.get<ApiResponse<Appointment>>(`/appointments/${id}`),
  cancel: (id: string, cancellationReason: string) =>
    apiClient.post<ApiResponse<Appointment>>(`/appointments/${id}/cancel`, { cancellationReason }),
};
