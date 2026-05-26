import apiClient from './client';
import type { ApiResponse, User } from '@/types/api';

export const usersApi = {
  me: () => apiClient.get<ApiResponse<User>>('/auth/me'),
  updateProfile: (userId: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<User>>(`/users/${userId}`, payload),
};
