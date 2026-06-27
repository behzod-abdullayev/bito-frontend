import apiClient from './client';
import { ApiResponse, CategoryWithCount } from '../types';

export async function fetchAdminCategoriesApi(): Promise<CategoryWithCount[]> {
  const response = await apiClient.get<ApiResponse<CategoryWithCount[]>>('/admin/categories');
  return response.data.data;
}

export async function createCategoryApi(name: string): Promise<CategoryWithCount> {
  const response = await apiClient.post<ApiResponse<CategoryWithCount>>('/admin/categories', {
    name,
  });
  return response.data.data;
}

export async function renameCategoryApi(id: string, name: string): Promise<CategoryWithCount> {
  const response = await apiClient.put<ApiResponse<CategoryWithCount>>(
    `/admin/categories/${id}`,
    { name }
  );
  return response.data.data;
}

export async function deleteCategoryApi(id: string): Promise<void> {
  await apiClient.delete(`/admin/categories/${id}`);
}
