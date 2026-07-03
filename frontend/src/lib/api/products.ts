import apiClient from './client';
import type { ApiResponse, Product } from '@/types/api';

type PaginatedProducts = {
  data: Product[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ProductInput = {
  name: string;
  description: string;
  category: string;
  brand?: string;
  sku: string;
  price: number;
  stock: number;
  images: string[];
  prescription_required?: boolean;
  isActive?: boolean;
};

export const productsApi = {
  list: (params?: Record<string, string | number | boolean>) =>
    apiClient.get<ApiResponse<PaginatedProducts | Product[]>>('/products', { params }),
  byId: (productId: string) => apiClient.get<ApiResponse<Product>>(`/products/${productId}`),
  featured: () => apiClient.get<ApiResponse<Product[]>>('/products/featured'),
  categories: () => apiClient.get<ApiResponse<string[]>>('/products/categories'),
  create: (payload: ProductInput) => apiClient.post<ApiResponse<Product>>('/products', payload),
  update: (productId: string, payload: Partial<ProductInput>) =>
    apiClient.put<ApiResponse<Product>>(`/products/${productId}`, payload),
  remove: (productId: string) => apiClient.delete<ApiResponse<null>>(`/products/${productId}`),
};
