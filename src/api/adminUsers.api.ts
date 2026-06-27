import apiClient from './client';
import { AdminUser, ApiResponse, CreateUserInput } from '../types';

export async function fetchAdminUsersApi(): Promise<AdminUser[]> {
  const response = await apiClient.get<ApiResponse<AdminUser[]>>('/admin/users');
  return response.data.data;
}

export async function createUserApi(input: CreateUserInput): Promise<AdminUser> {
  const response = await apiClient.post<ApiResponse<AdminUser>>('/admin/users', input);
  return response.data.data;
}

export async function setUserStatusApi(userId: string, isActive: boolean): Promise<AdminUser> {
  const response = await apiClient.put<ApiResponse<AdminUser>>(`/admin/users/${userId}`, {
    isActive,
  });
  return response.data.data;
}

export async function resetUserPasswordApi(userId: string, newPassword: string): Promise<void> {
  await apiClient.put(`/admin/users/${userId}/reset-password`, { newPassword });
}

export async function deactivateUserApi(userId: string): Promise<void> {
  await apiClient.delete(`/admin/users/${userId}`);
}
