import pMap from 'p-map';
import { getSuppliers } from '../api/suppliers';
import { getCampaignMetrics } from '../api/campaigns';
import { getAdSetSummary, getAdSetDetail } from '../api/adsets';
import { config } from '../config';
import { Supplier, CampaignMetric, SupplierCampaignMap, AdSetSummary, AdSetDetailProduct } from '../types/types';

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3, backoff = 500): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      if (++attempt > retries) throw err;
      await delay(backoff * attempt); // Exponential backoff
    }
  }
}

/**
 * Fetches suppliers and their campaign metrics, building a supplier-campaign map.
 * @param fromDate Start date (YYYY-MM-DD)
 * @param toDate End date (YYYY-MM-DD)
 * @returns An object containing suppliers, campaigns, and the supplier-campaign map
 */
export async function fetchSuppliersAndCampaigns(fromDate: string, toDate: string): Promise<{
  suppliers: Supplier[];
  campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[];
  supplierCampaignMap: SupplierCampaignMap;
}> {
  const suppliers: Supplier[] = (await getSuppliers()).data;
  const campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[] = [];
  const supplierCampaignMap: SupplierCampaignMap = {};

  await pMap(
    suppliers,
    async (supplier: Supplier) => {
      try {
        const metrics: CampaignMetric[] = (await withRetry(() => getCampaignMetrics(supplier.id, config.RETAILER_ID, fromDate, toDate))).data;
        supplierCampaignMap[supplier.id] = metrics.map(m => m.id);
        for (const metric of metrics) {
          campaigns.push({ ...metric, supplierName: supplier.name, supplierId: supplier.id });
        }
      } catch (err) {
        // log error
      }
    },
    { concurrency: config.CONCURRENCY }
  );

  return { suppliers, campaigns, supplierCampaignMap };
}

/**
 * Fetches ad set summary metrics for all suppliers and campaigns.
 * @param suppliers Array of suppliers
 * @param campaigns Array of campaign metrics with supplier info
 * @param supplierCampaignMap Map of supplier IDs to campaign IDs
 * @param fromDate Start date (YYYY-MM-DD)
 * @param toDate End date (YYYY-MM-DD)
 * @returns Array of ad set summaries with context fields
 */
export async function fetchAdSetSummaries(
  suppliers: Supplier[],
  campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[],
  supplierCampaignMap: SupplierCampaignMap,
  fromDate: string,
  toDate: string
): Promise<(AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string })[]> {
  const adSetSummaries: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string })[] = [];
  await pMap(
    suppliers,
    async (supplier: Supplier) => {
      const campaignIds = supplierCampaignMap[supplier.id] || [];
      await pMap(
        campaignIds,
        async (campaignId: string) => {
          const campaign = campaigns.find((c) => c.id === campaignId);
          try {
            const adSetSummaryResponse = await withRetry(() => getAdSetSummary(supplier.id, config.RETAILER_ID, campaignId, fromDate, toDate));
            const adSets = adSetSummaryResponse.data;
            for (const adSet of adSets) {
              adSetSummaries.push({
                ...adSet,
                supplierName: supplier.name,
                supplierId: supplier.id,
                campaignId,
                campaignName: campaign ? campaign.name : ''
              });
            }
          } catch (err) {
            // log error
          }
        },
        { concurrency: config.CONCURRENCY }
      );
    },
    { concurrency: config.CONCURRENCY }
  );
  return adSetSummaries;
}

/**
 * Fetches ad set detail metrics for all suppliers and campaigns.
 * @param suppliers Array of suppliers
 * @param campaigns Array of campaign metrics with supplier info
 * @param supplierCampaignMap Map of supplier IDs to campaign IDs
 * @param fromDate Start date (YYYY-MM-DD)
 * @param toDate End date (YYYY-MM-DD)
 * @returns Array of ad set detail product objects with context fields
 */
export async function fetchAdSetDetails(
  suppliers: Supplier[],
  campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[],
  supplierCampaignMap: SupplierCampaignMap,
  fromDate: string,
  toDate: string
): Promise<({
  supplierName: string;
  supplierId: string;
  campaignId: string;
  campaignName: string;
  adSetName: string;
  adSetVersion: string;
  placementName: string;
} & AdSetDetailProduct)[]> {
  const adSetDetails: ({
    supplierName: string;
    supplierId: string;
    campaignId: string;
    campaignName: string;
    adSetName: string;
    adSetVersion: string;
    placementName: string;
  } & AdSetDetailProduct)[] = [];
  await pMap(
    suppliers,
    async (supplier: Supplier) => {
      const campaignIds = supplierCampaignMap[supplier.id] || [];
      await pMap(
        campaignIds,
        async (campaignId: string) => {
          const campaign = campaigns.find((c) => c.id === campaignId);
          try {
            const adSetDetailResponse = await withRetry(() => getAdSetDetail(supplier.id, config.RETAILER_ID, campaignId, fromDate, toDate));
            const adSets = adSetDetailResponse.data.adSets;
            for (const adSet of adSets) {
              for (const placement of adSet.placements) {
                for (const product of placement.products) {
                  adSetDetails.push({
                    ...product,
                    supplierName: supplier.name,
                    supplierId: supplier.id,
                    campaignId,
                    campaignName: campaign ? campaign.name : '',
                    adSetName: adSet.name,
                    adSetVersion: adSet.version,
                    placementName: placement.name
                  });
                }
              }
            }
          } catch (err) {
            // log error
          }
        },
        { concurrency: config.CONCURRENCY }
      );
    },
    { concurrency: config.CONCURRENCY }
  );
  return adSetDetails;
} 