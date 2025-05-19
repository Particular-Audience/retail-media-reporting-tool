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
import { getAdSetSummary, AdSetSummaryResponse, getAdSetDetail, AdSetDetailResponse } from './api/adsets';
import { config } from './config';
import { getDateRangeFromArgs } from './utils/dateRange';
import { suppliersToCSV, campaignsToCSV, adSetSummariesToCSV, adSetDetailsToCSV, writeCSVToFile, placementProductDetailsToCSV } from './utils/csv';
import { parseArgs } from './utils/cli';
import { Supplier, CampaignMetric, AdSetSummary, AdSetDetailProduct } from './types/types';

export async function runReportTool(argv: string[] = process.argv) {
  const args = parseArgs(argv) as any;
  const { fromDate, toDate } = getDateRangeFromArgs(args);
  const shouldExportAllCSVs = args['all-csv'];
  const shouldExportSuppliersCSV = shouldExportAllCSVs || args['export-suppliers-csv'];
  const shouldExportCampaignsCSV = shouldExportAllCSVs || args['export-campaign-metrics-csv'];
  const shouldExportAdSetSummaryCSV = shouldExportAllCSVs || args['export-adset-summary-metrics'];
  const shouldExportAdSetDetailCSV = shouldExportAllCSVs || args['export-adset-detail-metrics'];
  const shouldExportPlacementProductCSV = shouldExportAllCSVs || args['export-placement-product-csv'];

  try {
    // Always fetch suppliers and campaigns, and build the map
    const suppliersResponse: SupplierListResponse = await getSuppliers();
    // Extract suppliers from the API response
    const suppliers: Supplier[] = suppliersResponse.data;

    // Initialize array to store campaign metrics with additional supplier info
    const campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[] = [];

    // Map to store campaign IDs for each supplier, used later for ad set fetching
    const supplierCampaignMap: { [supplierId: string]: string[] } = {};

    // Iterate through each supplier to fetch their campaign metrics
    for (const supplier of suppliers) {
      try {
        // Log the date range being queried
        console.log(`From date: ${fromDate}, To date: ${toDate}`);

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
        // Log warning if fetching metrics fails for this supplier
        console.warn(
          `Skipping supplier ${supplier.name} (${supplier.id}): ${
            err?.response?.data?.message || err.message
          }`
        );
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
      const adSetSummaries: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string })[] = [];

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
                campaignName: campaign ? campaign.name : ''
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
    if (shouldExportAdSetDetailCSV) {
      // Create array to store ad set details with additional supplier, campaign and placement info
      const adSetDetails: ({
        supplierName: string;
        supplierId: string; 
        campaignId: string;
        campaignName: string;
        adSetName: string;
        adSetVersion: string;
        placementName: string;
      } & AdSetDetailProduct)[] = [];

      // Iterate through each supplier
      for (const supplier of suppliers) {
        // Get campaign IDs for this supplier from the map we built earlier
        const campaignIds = supplierCampaignMap[supplier.id] || [];

        // For each campaign ID, fetch its ad set details
        for (const campaignId of campaignIds) {
          // Look up the campaign details to get its name
          const campaign = campaigns.find(c => c.id === campaignId);

          try {
            // Fetch ad set detail metrics for this campaign
            const adSetDetailResponse: AdSetDetailResponse = await getAdSetDetail(
              supplier.id,
              config.RETAILER_ID, 
              campaignId,
              fromDate,
              toDate
            );

            // Extract ad sets from response
            const adSets = adSetDetailResponse.data.adSets;

            // For each ad set, iterate through its placements and products
            for (const adSet of adSets) {
              for (const placement of adSet.placements) {
                for (const product of placement.products) {
                  // Add each product-level detail to our array with supplier, campaign, ad set and placement info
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
          } catch (err: any) {
            // Log warning if fetching ad set details fails for this campaign
            console.warn(
              `Skipping ad set detail for supplier ${supplier.name} (${supplier.id}), campaign ${campaignId}: ${err?.response?.data?.message || err.message}`
            );
          }
        }
      }

      // If we got any ad set details, export them to CSV
      if (adSetDetails.length > 0) {
        const csv = adSetDetailsToCSV(adSetDetails);
        writeCSVToFile(csv, `adset-detail-metrics_${fromDate}_to_${toDate}.csv`);
      }
    }
    if (shouldExportPlacementProductCSV) {
      const placementProductRows: Array<any> = [];
      for (const supplier of suppliers) {
        const campaignIds = supplierCampaignMap[supplier.id] || [];
        for (const campaignId of campaignIds) {
          const campaign = campaigns.find(c => c.id === campaignId);
          // Fetch ad set details for this campaign
          try {
            const adSetDetailResponse: AdSetDetailResponse = await getAdSetDetail(
              supplier.id,
              config.RETAILER_ID,
              campaignId,
              fromDate,
              toDate
            );
            const adSets = adSetDetailResponse.data.adSets;
            for (const adSet of adSets) {
              for (const placement of adSet.placements) {
                for (const product of placement.products) {
                  placementProductRows.push({
                    supplierName: supplier.name,
                    supplierId: supplier.id,
                    campaignName: campaign ? campaign.name : '',
                    campaignId: campaign ? campaign.id : '',
                    adSetName: adSet.name,
                    adSetVersion: adSet.version,
                    adSetStrategy: (campaign as any)?.strategy || '', // fallback if not available
                    placementName: placement.name,
                    productName: product.name,
                    link: product.link,
                    amountSpent: product.amountSpent,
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
          } catch (err: any) {
            console.warn(
              `Skipping placement-product export for supplier ${supplier.name} (${supplier.id}), campaign ${campaignId}: ${err?.response?.data?.message || err.message}`
            );
          }
        }
      }
      if (placementProductRows.length > 0) {
        const csv = placementProductDetailsToCSV(placementProductRows);
        writeCSVToFile(csv, `placement-product-details_${fromDate}_to_${toDate}.csv`);
      }
    }
    // supplierCampaignMap is now available for future ad set fetching
  } catch (err) {
    process.exit(1);
  }
}

if (require.main === module) {
  runReportTool().catch(() => process.exit(1));
} 