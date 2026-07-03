import apiClient from './client';
import type { ApiResponse, Appointment } from '@/types/api';

export type DoctorProfile = {
  id: string;
  user_id: string;
  specialization: string;
  is_available: boolean;
  consultation_fee?: number;
  experience_years?: number;
  bio?: string;
  rating?: number;
  user?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  };
};

export type AvailabilitySlot = {
  id?: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
};

export type DoctorAppointment = Appointment & {
  patient?: {
    id: string;
    name?: string;
  };
  doctor?: {
    id: string;
    name?: string;
    specialization?: string;
  };
};

export const doctorsApi = {
  list: (params?: { isAvailable?: boolean }) =>
    apiClient.get('/doctors', {
      params: {
        isAvailable: params?.isAvailable,
        limit: 50,
      },
    }),
  byUserId: (userId: string) =>
    apiClient.get<ApiResponse<DoctorProfile>>(`/doctors/user/${userId}`),
  byId: (doctorId: string) => apiClient.get<ApiResponse<DoctorProfile>>(`/doctors/${doctorId}`),
  updateProfile: (doctorId: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<DoctorProfile>>(`/doctors/${doctorId}`, payload),
  updateAvailability: (doctorId: string, isAvailable: boolean) =>
    apiClient.put<ApiResponse<DoctorProfile>>(`/doctors/${doctorId}/availability`, { isAvailable }),
  getAvailabilitySlots: (doctorId: string) =>
    apiClient.get<ApiResponse<AvailabilitySlot[]>>(`/doctors/${doctorId}/availability-slots`),
  setAvailabilitySlots: (doctorId: string, slots: AvailabilitySlot[]) =>
    apiClient.post<ApiResponse<AvailabilitySlot[]>>(`/doctors/${doctorId}/availability-slots`, {
      slots,
    }),
  getAppointments: (doctorId: string, params?: Record<string, string | number>) =>
    apiClient.get<ApiResponse<DoctorAppointment[]>>(`/doctors/${doctorId}/appointments`, {
      params,
    }),
  getStatistics: (doctorId: string) =>
    apiClient.get<ApiResponse<Record<string, number>>>(`/doctors/${doctorId}/statistics`),
};
