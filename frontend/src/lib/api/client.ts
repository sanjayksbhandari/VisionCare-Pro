import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((requestConfig) => {
  if (typeof window !== 'undefined') {
    const accessToken = window.localStorage.getItem('visioncare_access_token');
    if (accessToken) {
      requestConfig.headers.Authorization = `Bearer ${accessToken}`;
    }
  }

  return requestConfig;
});

export default apiClient;
