import apiClient from './client';
import type { ApiResponse, Product } from '@/types/api';

export const productsApi = {
  list: (params?: Record<string, string | number | boolean>) =>
    apiClient.get<ApiResponse<{ data: Product[] } | Product[]>>('/products', { params }),
  byId: (productId: string) => apiClient.get<ApiResponse<Product>>(`/products/${productId}`),
  featured: () => apiClient.get<ApiResponse<Product[]>>('/products/featured'),
  categories: () => apiClient.get<ApiResponse<string[]>>('/products/categories'),
};
