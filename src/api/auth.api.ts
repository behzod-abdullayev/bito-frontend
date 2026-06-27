import apiClient from './client';
import { AuthUser, ApiResponse } from '../types';

export async function loginApi(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const response = await apiClient.post<ApiResponse<{ token: string; user: AuthUser }>>(
    '/auth/login',
    { email, password }
  );
  return response.data.data;
}

export async function changePasswordApi(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await apiClient.put('/auth/change-password', { currentPassword, newPassword });
}

export async function forgotPasswordApi(email: string): Promise<void> {
  await apiClient.post('/auth/forgot-password', { email });
}

export async function resetPasswordApi(token: string, newPassword: string): Promise<void> {
  await apiClient.post('/auth/reset-password', { token, newPassword });
}
