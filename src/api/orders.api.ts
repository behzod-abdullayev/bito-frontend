import apiClient from './client';
import { Order, ApiResponse, PaginatedResponse } from '../types';

// CRITICAL: items must contain ONLY productId and quantity — NO price field
export async function placeOrderApi(
  items: Array<{ productId: string; quantity: number }>
): Promise<{ orderId: string }> {
  const response = await apiClient.post<ApiResponse<{ orderId: string }>>('/orders', { items });
  return response.data.data;
}

export async function fetchReceiptApi(orderId: string): Promise<Order> {
  const response = await apiClient.get<ApiResponse<Order>>(`/orders/${orderId}/receipt`);
  return response.data.data;
}

export async function fetchOrdersApi(params: {
  page: number;
  limit: number;
}): Promise<PaginatedResponse<Order>> {
  const response = await apiClient.get<PaginatedResponse<Order>>('/orders', { params });
  return response.data;
}

export async function cancelOrderApi(orderId: string): Promise<Order> {
  const response = await apiClient.delete<ApiResponse<Order>>(`/orders/${orderId}`);
  return response.data.data;
}

export async function simulatePaymentApi(
  orderId: string
): Promise<{ alreadyProcessed: boolean }> {
  const response = await apiClient.post<ApiResponse<{ alreadyProcessed: boolean }>>(
    `/orders/${orderId}/simulate-payment`
  );
  return response.data.data;
}
