import { apiCall } from '../utils/apiClient';
import { endpoints } from '../utils/endpoints';
import { AxiosResponse } from 'axios';
import { Supplier } from '../types/types';

/**
 * Response type for the supplier list API.
 */
export interface SupplierListResponse {
  status: string;
  message: string;
  errorCode: string;
  data: Supplier[];
  metadata: any;
}

/**
 * Fetches the list of suppliers for the configured retailer.
 * @returns A promise resolving to the supplier list response
 */
export async function getSuppliers(): Promise<SupplierListResponse> {
  try {
    const response: AxiosResponse<SupplierListResponse> = await apiCall<SupplierListResponse>({ method: 'get', url: endpoints.suppliers() });
    return response.data;
  } catch (err: any) {
    console.error('Failed to fetch suppliers:', err.response?.data || err.message);
    throw err;
  }
} 