/**
 * Retail Media Reporting CLI Tool
 *
 * Main entry point for fetching, processing, and exporting retail media data.
 * Handles authentication, API calls, concurrency, error handling, and CSV export.
 *
 * Workflow:
 * 1. Parse CLI arguments and date range.
 * 2. Fetch suppliers and campaign metrics.
 * 3. Build supplier-campaign map.
 * 4. Optionally fetch ad set summaries and details.
 * 5. Export data to CSV files as requested by CLI flags.
 */
import 'dotenv/config';
import { getSuppliers, SupplierListResponse } from './api/suppliers';
import { getCampaignMetrics, CampaignMetricsResponse } from './api/campaigns';
import { getAdSetSummary, AdSetSummaryResponse, getAdSetDetail, AdSetDetailResponse, getAdSetSkuLevelMetrics } from './api/adsets';
import { getInvoiceAmount, InvoiceAmountResponse } from './api/invoices';
import { config } from './config';
import { getDateRangeFromArgs, getDatesInRange, dateToMonthYear } from './utils/dateRange';
import { suppliersToCSV, campaignsToCSV, adSetSummariesToCSV, adSetSummariesByDateToCSV, adSetDetailsToCSV, writeCSVToFile, placementProductDetailsToCSV, adSetSkuLevelMetricsToCSV, invoiceAmountToCSV } from './utils/csv';
import { parseArgs } from './utils/cli';
import { Supplier, CampaignMetric, AdSetSummary, AdSetDetailProduct, AdSetSkuLevelMetric } from './types/types';

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const DEBUG = process.env.DEBUG === 'true';

export async function runReportTool(argv: string[] = process.argv) {
  const args = parseArgs(argv) as any;
  const { fromDate, toDate } = getDateRangeFromArgs(args);
  if (DEBUG) console.log('[DEBUG] Parsed fromDate:', fromDate, 'toDate:', toDate);
  const shouldExportAllCSVs = args['all-csv'];
  const shouldExportSuppliersCSV = shouldExportAllCSVs || args['export-suppliers-csv'];
  const shouldExportCampaignsCSV = shouldExportAllCSVs || args['export-campaign-metrics-csv'];
  const shouldExportAdSetSummaryCSV = shouldExportAllCSVs || args['export-adset-summary-metrics'];
  const shouldExportAdSetSummaryDailyCSV = shouldExportAllCSVs || args['export-adset-summary-daily'];
  const shouldExportAdSetDetailCSV = shouldExportAllCSVs || args['export-adset-detail-metrics'];
  const shouldExportPlacementProductCSV = shouldExportAllCSVs || args['export-placement-product-csv'];
  const shouldExportAdSetSkuLevelMetricsCSV = shouldExportAllCSVs || args['export-adset-sku-level-metrics-csv'];
  const shouldExportInvoiceAmountCSV = shouldExportAllCSVs || args['export-invoice-amount-csv'];

  try {
    // Determine what data needs to be fetched
    const needsCampaigns = shouldExportCampaignsCSV
      || shouldExportAdSetSummaryCSV
      || shouldExportAdSetSummaryDailyCSV
      || shouldExportAdSetDetailCSV
      || shouldExportPlacementProductCSV
      || shouldExportAdSetSkuLevelMetricsCSV;

    const needsSuppliers = needsCampaigns || shouldExportSuppliersCSV;

    // Initialize variables
    let suppliers: Supplier[] = [];
    const campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[] = [];
    const supplierCampaignMap: { [supplierId: string]: string[] } = {};
    const adSetDetailCache = new Map<string, AdSetDetailResponse>();

    // Only fetch suppliers if needed
    if (needsSuppliers) {
      const suppliersResponse: SupplierListResponse = await getSuppliers();
      suppliers = suppliersResponse.data;
    }

    // Only fetch campaign metrics if needed
    if (needsCampaigns) {
      // Iterate through each supplier to fetch their campaign metrics
      for (const supplier of suppliers) {
        try {
          // Log the date range being queried
          console.log(`From date: ${fromDate}, To date: ${toDate}`);

          // Log detailed parameters for nullable error debugging
          if (DEBUG) {
            console.log(`[DEBUG] Fetching campaign metrics for:`, {
              supplierName: supplier.name,
              supplierId: supplier.id,
              retailerId: config.RETAILER_ID,
              fromDate,
              toDate
            });
          }

          // Fetch campaign metrics for this supplier within the date range
          const metricsResponse: CampaignMetricsResponse = await getCampaignMetrics(
            supplier.id,
            config.RETAILER_ID,
            fromDate,
            toDate
          );
          const metrics = metricsResponse.data;

          // Store campaign IDs for this supplier to use later for ad set fetching
          supplierCampaignMap[supplier.id] = metrics.map(m => m.id);

          // Add each campaign metric to the campaigns array with supplier info
          for (const metric of metrics) {
            campaigns.push({
              ...metric,
              supplierName: supplier.name,
              supplierId: supplier.id
            });
          }
        } catch (err: any) {
          // Enhanced error logging for nullable error debugging
          const errorMessage = err?.response?.data?.message || err.message;
          const isNullableError = errorMessage?.includes('Nullable object must have a value');
          
          if (isNullableError) {
            console.error(`[NULLABLE ERROR] Campaign metrics failed for supplier ${supplier.name} (${supplier.id}):`, {
              supplierId: supplier.id,
              retailerId: config.RETAILER_ID,
              fromDate,
              toDate,
              endpoint: `/retail-media/supplier/${supplier.id}/retailers/${config.RETAILER_ID}/campaign-metrics`,
              errorMessage,
              fullErrorResponse: err?.response?.data
            });
          } else {
            console.warn(
              `Skipping supplier ${supplier.name} (${supplier.id}): ${errorMessage}`
            );
          }
        }
      }
    }

    // Pre-fetch ad set details for all needed supplier-campaign pairs
    if (shouldExportAdSetDetailCSV || shouldExportPlacementProductCSV) {
      for (const supplier of suppliers) {
        const campaignIds = supplierCampaignMap[supplier.id] || [];
        for (const campaignId of campaignIds) {
          const cacheKey = `${supplier.id}__${campaignId}`;
          if (!adSetDetailCache.has(cacheKey)) {
            try {
              const adSetDetailResponse: AdSetDetailResponse = await getAdSetDetail(
                supplier.id,
                config.RETAILER_ID,
                campaignId
              );
              adSetDetailCache.set(cacheKey, adSetDetailResponse);
            } catch (err: any) {
              console.warn(
                `Skipping ad set detail fetch for supplier ${supplier.name} (${supplier.id}), campaign ${campaignId}: ${err?.response?.data?.message || err.message}`
              );
            }
          }
        }
      }
    }

    // CSV exports based on arguments
    if (shouldExportSuppliersCSV) {
      const csv = suppliersToCSV(suppliers);
      writeCSVToFile(csv, `suppliers_${fromDate}_to_${toDate}.csv`);
    }
    
    if (shouldExportCampaignsCSV) {
      if (campaigns.length > 0) {
        const csv = campaignsToCSV(campaigns);
        writeCSVToFile(csv, `campaign-metrics_${fromDate}_to_${toDate}.csv`);
      }
    }

    if (shouldExportAdSetSummaryCSV) {
      // Create array to store ad set summaries with additional supplier and campaign info
      const adSetSummaries: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string; campaignStartDate: string; campaignEndDate: string; campaignTotalBudget: number; campaignRemainingBudget: number })[] = [];

      // Iterate through each supplier
      for (const supplier of suppliers) {
        // Get campaign IDs for this supplier from the map we built earlier
        const campaignIds = supplierCampaignMap[supplier.id] || [];

        // For each campaign ID, fetch its ad set summaries
        for (const campaignId of campaignIds) {
          // Look up the campaign details to get its name
          const campaign = campaigns.find(c => c.id === campaignId);

          try {
            // Fetch ad set summary metrics for this campaign
            const adSetSummaryResponse: AdSetSummaryResponse = await getAdSetSummary(
              supplier.id, 
              config.RETAILER_ID,
              campaignId,
              fromDate,
              toDate
            );
            const adSets = adSetSummaryResponse.data;

            // Add each ad set to our array with supplier and campaign info
            for (const adSet of adSets) {
              adSetSummaries.push({
                ...adSet,
                supplierName: supplier.name,
                supplierId: supplier.id, 
                campaignId,
                campaignName: campaign?.name ?? '',
                campaignStartDate: campaign?.startDate ?? '',
                campaignEndDate: campaign?.endDate ?? '',
                campaignTotalBudget: campaign?.totalBudget ?? 0,
                campaignRemainingBudget: campaign?.remainingBudget ?? 0
              });
            }
          } catch (err: any) {
            // Log warning if fetching ad sets fails for this campaign
            console.warn(
              `Skipping ad set summary for supplier ${supplier.name} (${supplier.id}), campaign ${campaignId}: ${err?.response?.data?.message || err.message}`
            );
          }
        }
      }

      // If we got any ad sets, export them to CSV
      if (adSetSummaries.length > 0) {
        const csv = adSetSummariesToCSV(adSetSummaries);
        writeCSVToFile(csv, `adset-summary-metrics_${fromDate}_to_${toDate}.csv`);
      }
    }

    if (shouldExportAdSetSummaryDailyCSV) {
      const dailyRows: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string; campaignStartDate: string; campaignEndDate: string; campaignTotalBudget: number; campaignRemainingBudget: number; date: string })[] = [];
      const dates = getDatesInRange(fromDate, toDate);
      if (DEBUG) console.log('[DEBUG] Dates to process:', dates);
      for (const date of dates) {
        if (DEBUG) console.log(`[DEBUG] Processing ad set summary for date: ${date}`);
        for (const supplier of suppliers) {
          const campaignIds = supplierCampaignMap[supplier.id] || [];
          for (const campaignId of campaignIds) {
            const campaign = campaigns.find(c => c.id === campaignId);
            try {
              if (DEBUG) console.log(`[DEBUG] Fetching ad set summary for supplier: ${supplier.name} (${supplier.id}), campaign: ${campaign?.name ?? ''} (${campaignId}), date: ${date}`);
              const resp: AdSetSummaryResponse = await getAdSetSummary(
                supplier.id,
                config.RETAILER_ID,
                campaignId,
                date,
                date
              );
              if (DEBUG) console.log(`[DEBUG] Received ${resp.data.length} ad set(s) for supplier: ${supplier.name} (${supplier.id}), campaign: ${campaign?.name ?? ''} (${campaignId}), date: ${date}`);
              for (const adSet of resp.data) {
                dailyRows.push({
                  ...adSet,
                  supplierName: supplier.name,
                  supplierId: supplier.id,
                  campaignId,
                  campaignName: campaign?.name ?? '',
                  campaignStartDate: campaign?.startDate ? campaign.startDate.split('T')[0] : '',
                  campaignEndDate: campaign?.endDate ? campaign.endDate.split('T')[0] : '',
                  campaignTotalBudget: campaign?.totalBudget ?? 0,
                  campaignRemainingBudget: campaign?.remainingBudget ?? 0,
                  date
                });
              }
            } catch (err: any) {
              console.warn(
                `Skipping ad set summary for supplier ${supplier.name} (${supplier.id}), campaign ${campaignId}, date ${date}: ${err?.response?.data?.message || err.message}`
              );
            }
          }
        }
      }
      if (DEBUG) console.log(`[DEBUG] Total dailyRows to write: ${dailyRows.length}`);
      if (dailyRows.length > 0) {
        const csv = adSetSummariesByDateToCSV(dailyRows);
        writeCSVToFile(csv, `adset-summary-daily_${fromDate}_to_${toDate}.csv`);
      }
    }

    if (shouldExportAdSetDetailCSV) {
      const adSetDetails: ({
        supplierName: string;
        supplierId: string;
        campaignId: string;
        campaignName: string;
        campaignStartDate: string;
        campaignEndDate: string;
        campaignTotalBudget: number;
        campaignRemainingBudget: number;
        adSetName: string;
        adSetVersion: string;
        placementName: string;
      } & AdSetDetailProduct)[] = [];
      for (const supplier of suppliers) {
        const campaignIds = supplierCampaignMap[supplier.id] || [];
        for (const campaignId of campaignIds) {
          const campaign = campaigns.find(c => c.id === campaignId);
          const cacheKey = `${supplier.id}__${campaignId}`;
          const adSetDetailResponse = adSetDetailCache.get(cacheKey);
          if (!adSetDetailResponse) continue;
          const adSets = adSetDetailResponse.data.adSets;
          if (!Array.isArray(adSets)) {
            if (DEBUG) console.warn(`[DEBUG] adSets is not iterable for supplier ${supplier.name} (${supplier.id}), campaign ${campaign ? campaign.name : ''} (${campaignId})`);
            continue;
          }
          for (const adSet of adSets) {
            for (const placement of adSet.placements) {
              for (const product of placement.products) {
                adSetDetails.push({
                  ...product,
                  supplierName: supplier.name,
                  supplierId: supplier.id,
                  campaignId,
                  campaignName: campaign?.name ?? '',
                  campaignStartDate: campaign?.startDate ?? '',
                  campaignEndDate: campaign?.endDate ?? '',
                  campaignTotalBudget: campaign?.totalBudget ?? 0,
                  campaignRemainingBudget: campaign?.remainingBudget ?? 0,
                  adSetName: adSet.name,
                  adSetVersion: adSet.version,
                  placementName: placement.name
                });
              }
            }
          }
        }
      }
      if (adSetDetails.length > 0) {
        const now = new Date();
        const datetimeSuffix = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const csv = adSetDetailsToCSV(adSetDetails);
        writeCSVToFile(csv, `adset-detail-metrics_${datetimeSuffix}.csv`);
      }
    }

    if (shouldExportPlacementProductCSV) {
      const placementProductRows: Array<any> = [];
      for (const supplier of suppliers) {
        const campaignIds = supplierCampaignMap[supplier.id] || [];
        for (const campaignId of campaignIds) {
          const campaign = campaigns.find(c => c.id === campaignId);
          const cacheKey = `${supplier.id}__${campaignId}`;
          const adSetDetailResponse = adSetDetailCache.get(cacheKey);
          if (DEBUG) console.log(`[DEBUG] Supplier: ${supplier.name} (${supplier.id}), Campaign: ${campaign ? campaign.name : ''} (${campaignId}) - adSetDetailResponse:`, !!adSetDetailResponse);
          if (!adSetDetailResponse) continue;
          const adSets = adSetDetailResponse.data.adSets;
          if (!Array.isArray(adSets)) {
            if (DEBUG) console.warn(`[DEBUG] adSets is not iterable for supplier ${supplier.name} (${supplier.id}), campaign ${campaign ? campaign.name : ''} (${campaignId})`);
            continue;
          }
          for (const adSet of adSets) {
            for (const placement of adSet.placements) {
              for (const product of placement.products) {
                placementProductRows.push({
                  supplierName: supplier.name,
                  supplierId: supplier.id,
                  campaignName: campaign?.name ?? '',
                  campaignId: campaign ? campaign.id : '',
                  campaignStartDate: campaign ? campaign.startDate : '',
                  campaignEndDate: campaign ? campaign.endDate : '',
                  campaignTotalBudget: campaign?.totalBudget ?? 0,
                  campaignRemainingBudget: campaign?.remainingBudget ?? 0,
                  campaignStatus: campaign ? campaign.campaignStatus : '',
                  adSetName: adSet.name,
                  adSetVersion: adSet.version,
                  placementName: placement.name,
                  productName: product.name,
                  link: product.link,
                  amountSpent: product.amountSpent,
                  discount: product.discount,
                  impressions: product.impressions,
                  clicks: product.clicks,
                  avgCPC: product.avgCPC,
                  avgCPA: product.avgCPA,
                  avgCPM: product.avgCPM,
                  sponsoredUnitsSold: product.sponsoredUnitsSold,
                  attributedRevenue: product.attributedRevenue,
                  bannerId: product.bannerId,
                  reach: product.reach,
                  frequency: product.frequency
                });
              }
            }
          }
        }
      }
      if (DEBUG) console.log('[DEBUG] placementProductRows count:', placementProductRows.length);
      if (placementProductRows.length > 0) {
        const now = new Date();
        const datetimeSuffix = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const csv = placementProductDetailsToCSV(placementProductRows);
        writeCSVToFile(csv, `placement-product-details_${datetimeSuffix}.csv`);
      } else {
        if (placementProductRows.length === 0 && DEBUG) {
          console.log('[DEBUG] Skipping placement-product CSV export: no rows to write.');
        }
      }
    }

    if (shouldExportAdSetSkuLevelMetricsCSV) {
      const adSetSkuLevelMetrics: (AdSetSkuLevelMetric & { campaignStartDate?: string; campaignEndDate?: string; campaignTotalBudget?: number; campaignRemainingBudget?: number })[] = [];
      const dates = getDatesInRange(fromDate, toDate);
      if (DEBUG) console.log('[DEBUG] Dates to process for SKU-level metrics:', dates);

      for (const date of dates) {
        if (DEBUG) console.log(`[DEBUG] Processing SKU-level metrics for date: ${date}`);
        for (const supplier of suppliers) {
          const campaignIds = supplierCampaignMap[supplier.id] || [];
          for (const campaignId of campaignIds) {
            const campaign = campaigns.find(c => c.id === campaignId);
            try {
              if (DEBUG) console.log(`[DEBUG] Fetching SKU-level metrics for supplier: ${supplier.name} (${supplier.id}), campaign: ${campaign?.name ?? ''} (${campaignId}), date: ${date}`);
              const skuMetricsResponse = await getAdSetSkuLevelMetrics(
                supplier.id,
                config.RETAILER_ID,
                campaignId,
                date,  // ← Now uses single date
                date   // ← Now uses single date
              );
              if (DEBUG) console.log(`[DEBUG] Received ${skuMetricsResponse.data.length} SKU metric(s) for supplier: ${supplier.name} (${supplier.id}), campaign: ${campaign?.name ?? ''} (${campaignId}), date: ${date}`);
              for (const metric of skuMetricsResponse.data) {
                adSetSkuLevelMetrics.push({
                  ...metric,
                  campaignStartDate: campaign?.startDate,
                  campaignEndDate: campaign?.endDate,
                  campaignTotalBudget: campaign?.totalBudget,
                  campaignRemainingBudget: campaign?.remainingBudget
                });
              }
            } catch (err: any) {
              console.warn(
                `Skipping SKU-level metrics for supplier ${supplier.name} (${supplier.id}), campaign ${campaignId}, date ${date}: ${err?.response?.data?.message || err.message}`
              );
            }
          }
        }
      }
      if (DEBUG) console.log(`[DEBUG] Total SKU-level metrics to write: ${adSetSkuLevelMetrics.length}`);
      if (adSetSkuLevelMetrics.length > 0) {
        const csv = adSetSkuLevelMetricsToCSV(adSetSkuLevelMetrics);
        writeCSVToFile(csv, `adset-sku-level-metrics_${fromDate}_to_${toDate}.csv`);
      }
    }

    if (shouldExportInvoiceAmountCSV) {
      try {
        // Use dedicated month-year parameters if provided, otherwise convert from dates
        const startMonthYear = args.startMonthYear || dateToMonthYear(fromDate);
        const endMonthYear = args.endMonthYear || dateToMonthYear(toDate);
        if (DEBUG) console.log(`[DEBUG] Fetching invoice amounts from ${startMonthYear} to ${endMonthYear}`);

        const invoiceResponse: InvoiceAmountResponse = await getInvoiceAmount(
          config.RETAILER_ID,
          startMonthYear,
          endMonthYear
        );

        if (DEBUG) console.log(`[DEBUG] Received ${invoiceResponse.data.length} invoice record(s)`);

        if (invoiceResponse.data.length > 0) {
          const csv = invoiceAmountToCSV(invoiceResponse.data);
          writeCSVToFile(csv, `invoice-amount_${startMonthYear}_to_${endMonthYear}.csv`);
        }
      } catch (err: any) {
        console.error(
          `Failed to fetch invoice amounts: ${err?.response?.data?.message || err.message}`
        );
      }
    }
    // supplierCampaignMap is now available for future ad set fetching

    process.exit(0); // Exit with success code
  } catch (err) {
    console.error('An error occurred during report execution:');
    if (err instanceof Error) {
      console.error('Error message:', err.message);
      console.error('Stack:', err.stack);
    } else {
      console.error('Error object:', JSON.stringify(err, null, 2));
    }
    process.exit(1);
  }
}

if (require.main === module) {
  runReportTool().catch((err) => {
    console.error('Error running report tool:');
    if (err instanceof Error) {
      console.error('Error message:', err.message);
      console.error('Stack:', err.stack);
    } else {
      console.error('Error object:', JSON.stringify(err, null, 2));
    }
    process.exit(1);
  });
} 
