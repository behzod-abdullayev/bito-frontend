import apiClient from './client';
import { Product, PaginatedResponse, ApiResponse, Category } from '../types';

export type ProductSortField = 'name' | 'price' | 'stock' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export async function fetchProducts(params: {
  search?: string;
  category?: string;
  page: number;
  limit: number;
  sortBy?: ProductSortField;
  sortDir?: SortDirection;
}): Promise<PaginatedResponse<Product>> {
  const response = await apiClient.get<PaginatedResponse<Product>>('/products', { params });
  return response.data;
}

// Cashier-facing categories list (id + name), used for catalog filter chips —
// always consistent with the actual Category collection, not derived from
// free-text strings on products.
export async function fetchCategoriesApi(): Promise<Category[]> {
  const response = await apiClient.get<ApiResponse<Category[]>>('/products/categories');
  return response.data.data;
}
