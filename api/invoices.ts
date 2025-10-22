import { apiCall } from '../utils/apiClient';
import { endpoints } from '../utils/endpoints';
import { AxiosResponse } from 'axios';
import { InvoiceAmountRecord } from '../types/types';

/**
 * Response type for the invoice amount API.
 */
export interface InvoiceAmountResponse {
  status: string;
  message: string;
  errorCode: string;
  data: InvoiceAmountRecord[];
}

/**
 * Fetches invoice amount data for a retailer within a month-year range.
 * @param retailerId The retailer ID
 * @param startMonthYear Start month and year in MM-YY format (e.g., "07-25")
 * @param endMonthYear End month and year in MM-YY format (e.g., "09-25")
 * @returns A promise resolving to the invoice amount response
 */
export async function getInvoiceAmount(
  retailerId: string,
  startMonthYear: string,
  endMonthYear: string
): Promise<InvoiceAmountResponse> {
  try {
    const response: AxiosResponse<InvoiceAmountResponse> = await apiCall<InvoiceAmountResponse>({
      method: 'get',
      url: endpoints.invoiceAmount(retailerId),
      headers: { 'Content-Type': 'application/json' },
      params: { startMonthYear, endMonthYear }
    });
    return response.data;
  } catch (err: any) {
    console.error('Failed to fetch invoice amounts:', err.response?.data || err.message);
    throw err;
  }
}
