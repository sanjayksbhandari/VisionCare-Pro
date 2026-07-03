import apiClient from './client';

export type Patient = {
  id: string;
  user_id: string;
};

export const patientsApi = {
  byUserId: (userId: string) => apiClient.get(`/patients/user/${userId}`),
};
