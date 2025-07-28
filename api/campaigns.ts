import { apiCall } from '../utils/apiClient';
import { endpoints } from '../utils/endpoints';
import { AxiosResponse } from 'axios';
import { CampaignMetric } from '../types/types';

/**
 * Response type for the campaign metrics API.
 */
export interface CampaignMetricsResponse {
  status: string;
  message: string;
  data: CampaignMetric[];
  pagination: any;
  metadata: any;
  errorCode: string;
}

/**
 * Fetches campaign metrics for a supplier and retailer within a date range, handling pagination.
 * @param supplierId The supplier ID
 * @param retailerId The retailer ID
 * @param fromDate Start date (YYYY-MM-DD)
 * @param toDate End date (YYYY-MM-DD)
 * @returns A promise resolving to the campaign metrics response with all data
 */
export async function getCampaignMetrics(
  supplierId: string,
  retailerId: string,
  fromDate: string,
  toDate: string
): Promise<CampaignMetricsResponse> {
  let allData: CampaignMetric[] = [];
  let page = 1;
  let totalPages = 1;
  let firstResponse: CampaignMetricsResponse | null = null;

  try {
    do {
      const requestConfig = {
        method: 'get' as const,
        url: endpoints.campaignMetrics(supplierId, retailerId),
        headers: { 'Content-Type': 'application/json' },
        params: { fromDate, toDate, page }
      };

      // Debug logging for campaign metrics requests
      const DEBUG = process.env.DEBUG === 'true';
      if (DEBUG) {
        console.log(`[DEBUG] Campaign metrics API request:`, {
          url: requestConfig.url,
          params: requestConfig.params,
          supplierId,
          retailerId
        });
      }

      const response: AxiosResponse<CampaignMetricsResponse> = await apiCall<CampaignMetricsResponse>(requestConfig);
      const respData = response.data;
      if (!firstResponse) firstResponse = respData;
      allData = allData.concat(respData.data);
      // Defensive: check for pagination object and totalPages
      totalPages = respData.pagination && respData.pagination.totalPages ? respData.pagination.totalPages : 1;
      page++;
    } while (page <= totalPages);

    return {
      ...firstResponse!,
      data: allData
    };
  } catch (err: any) {
    console.error('Failed to fetch campaign metrics:', err.response?.data || err.message);
    throw err;
  }
} 