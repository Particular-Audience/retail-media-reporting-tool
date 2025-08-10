import { apiCall } from '../utils/apiClient';
import { endpoints } from '../utils/endpoints';
import { AxiosResponse } from 'axios';
import { AdSetSummary, AdSetDetailProduct, AdSetDetailPlacement, AdSetDetailAdSet, AdSetSkuLevelMetric } from '../types/types';

/**
 * Response type for the ad set summary API.
 */
export interface AdSetSummaryResponse {
  status: string;
  message: string;
  data: AdSetSummary[];
  pagination: any;
  metadata: any;
  errorCode: string;
}



/**
 * Data structure for ad set detail API response.
 */
export interface AdSetDetailData {
  adSets: AdSetDetailAdSet[];
}

/**
 * Response type for the ad set detail API.
 */
export interface AdSetDetailResponse {
  status: string;
  message: string;
  errorCode: string;
  data: AdSetDetailData;
  metadata: any;
}

/**
 * Response type for the ad set SKU-level metrics API.
 */
export interface AdSetSkuLevelMetricsResponse {
  status: string;
  message: string;
  data: AdSetSkuLevelMetric[];
  pagination: any;
  metadata: any;
  errorCode: string;
}

/**
 * Fetches ad set summary metrics for a campaign, handling pagination.
 * @param supplierId The supplier ID
 * @param retailerId The retailer ID
 * @param campaignId The campaign ID
 * @param fromDate Start date (YYYY-MM-DD)
 * @param toDate End date (YYYY-MM-DD)
 * @returns A promise resolving to the ad set summary response with all data
 */
export async function getAdSetSummary(
  supplierId: string,
  retailerId: string,
  campaignId: string,
  fromDate: string,
  toDate: string
): Promise<AdSetSummaryResponse> {
  let allData: AdSetSummary[] = [];
  let page = 1;
  let totalPages = 1;
  let firstResponse: AdSetSummaryResponse | null = null;

  try {
    do {
      const response: AxiosResponse<AdSetSummaryResponse> = await apiCall<AdSetSummaryResponse>({
        method: 'get',
        url: endpoints.adSetSummary(supplierId, retailerId, campaignId),
        headers: { 'Content-Type': 'application/json' },
        params: { fromDate, toDate, page }
      });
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
    console.error('Failed to fetch ad set summary:', err.response?.data || err.message);
    throw err;
  }
}

/**
 * Fetches ad set detail metrics for a campaign.
 * Always returns all-time data; no date filtering is applied.
 * @param supplierId The supplier ID
 * @param retailerId The retailer ID
 * @param campaignId The campaign ID
 * @returns A promise resolving to the ad set detail response
 */
export async function getAdSetDetail(
  supplierId: string,
  retailerId: string,
  campaignId: string
): Promise<AdSetDetailResponse> {
  try {
    const response: AxiosResponse<AdSetDetailResponse> = await apiCall<AdSetDetailResponse>({
      method: 'get',
      url: endpoints.adSetDetail(supplierId, retailerId, campaignId),
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
  } catch (err: any) {
    console.error('Failed to fetch ad set detail:', err.response?.data || err.message);
    throw err;
  }
}

/**
 * Fetches ad set SKU-level metrics for a campaign, handling pagination.
 * @param supplierId The supplier ID
 * @param retailerId The retailer ID
 * @param campaignId The campaign ID
 * @param fromDate Start date (YYYY-MM-DD)
 * @param toDate End date (YYYY-MM-DD)
 * @returns A promise resolving to the ad set SKU-level metrics response with all data
 */
export async function getAdSetSkuLevelMetrics(
  supplierId: string,
  retailerId: string,
  campaignId: string,
  fromDate: string,
  toDate: string
): Promise<AdSetSkuLevelMetricsResponse> {
  let allData: AdSetSkuLevelMetric[] = [];
  let page = 1;
  let totalPages = 1;
  let firstResponse: AdSetSkuLevelMetricsResponse | null = null;

  try {
    do {
      const response: AxiosResponse<AdSetSkuLevelMetricsResponse> = await apiCall<AdSetSkuLevelMetricsResponse>({
        method: 'get',
        url: endpoints.adSetSkuLevelMetrics(supplierId, retailerId, campaignId),
        headers: { 'Content-Type': 'application/json' },
        params: { fromDate, toDate, page }
      });
      const respData = response.data;
      if (!firstResponse) firstResponse = respData;
      if (respData.data) {
        allData = allData.concat(respData.data);
      }
      totalPages = respData.pagination && respData.pagination.totalPages ? respData.pagination.totalPages : 1;
      page++;
    } while (page <= totalPages);

    return {
      ...firstResponse!,
      data: allData
    };
  } catch (err: any) {
    console.error(`Failed to fetch ad set SKU-level metrics for campaign ${campaignId}:`, err.response?.data || err.message);
    throw err;
  }
} 