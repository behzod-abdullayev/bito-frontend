import apiClient from './client';
import { SalesReport, ApiResponse } from '../types';

export async function fetchSalesReportApi(from: string, to: string): Promise<SalesReport> {
  const response = await apiClient.get<ApiResponse<SalesReport>>('/reports/sales', {
    params: { from, to },
  });
  return response.data.data;
}
