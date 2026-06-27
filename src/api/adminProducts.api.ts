import apiClient from './client';
import { AdminProduct, ApiResponse, PaginatedResponse, ProductFormInput } from '../types';

export async function fetchAdminProductsApi(params: {
  page: number;
  limit: number;
}): Promise<PaginatedResponse<AdminProduct>> {
  const response = await apiClient.get<PaginatedResponse<AdminProduct>>('/admin/products', {
    params,
  });
  return response.data;
}

export async function createAdminProductApi(input: ProductFormInput): Promise<AdminProduct> {
  const response = await apiClient.post<ApiResponse<AdminProduct>>('/admin/products', input);
  return response.data.data;
}

export async function updateAdminProductApi(
  id: string,
  input: Partial<Omit<ProductFormInput, 'category'>> & { category?: string | null }
): Promise<AdminProduct> {
  const response = await apiClient.put<ApiResponse<AdminProduct>>(`/admin/products/${id}`, input);
  return response.data.data;
}

export async function deactivateAdminProductApi(id: string): Promise<AdminProduct> {
  const response = await apiClient.delete<ApiResponse<AdminProduct>>(`/admin/products/${id}`);
  return response.data.data;
}
