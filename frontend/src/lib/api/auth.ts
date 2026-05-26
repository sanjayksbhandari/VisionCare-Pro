import apiClient from './client';

type LoginPayload = {
  email: string;
  password: string;
};

export const authApi = {
  login: (payload: LoginPayload) => apiClient.post('/auth/login', payload),
  register: (payload: Record<string, unknown>) => apiClient.post('/auth/register', payload),
  me: () => apiClient.get('/auth/me'),
};
