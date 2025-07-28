import * as fs from 'fs';
import * as path from 'path';
import { Supplier, CampaignMetric, AdSetSummary, AdSetDetailAdSet, AdSetDetailPlacement, AdSetDetailProduct, AdSetSkuLevelMetric } from '../types/types';
import { config } from '../config';
import { stringify } from 'csv-stringify/sync';

/**
 * Converts an array of Supplier objects to a CSV string.
 * @param suppliers Array of Supplier objects
 * @returns CSV string
 */
export function suppliersToCSV(suppliers: Supplier[]): string {
  const headers = ['id', 'name', 'organisationId', 'timeZoneUtcOffsetInMin', 'primaryCurrency'];
  const records = suppliers.map(s => [s.id, s.name, s.organisationId, s.timeZoneUtcOffsetInMin, s.primaryCurrency]);
  return stringify(records, { header: true, columns: headers });
}

/**
 * Converts an array of CampaignMetric objects (with supplier info) to a CSV string.
 * @param campaigns Array of CampaignMetric objects with supplierName and supplierId
 * @returns CSV string
 */
export function campaignsToCSV(campaigns: (CampaignMetric & { supplierName: string; supplierId: string })[]): string {
  if (campaigns.length === 0) return '';
  const headers = ['supplierName', 'supplierId', ...Object.keys(campaigns[0]).filter(h => h !== 'supplierName' && h !== 'supplierId')];
  const records = campaigns.map(m => headers.map(h => (m as any)[h]));
  return stringify(records, { header: true, columns: headers });
}

/**
 * Converts an array of AdSetSummary objects (with supplier and campaign info) to a CSV string.
 * @param adSets Array of AdSetSummary objects with supplierName, supplierId, campaignId, campaignName
 * @returns CSV string
 */
export function adSetSummariesToCSV(adSets: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string })[]): string {
  if (adSets.length === 0) return '';
  const headers = ['supplierName', 'supplierId', 'campaignId', 'campaignName', ...Object.keys(adSets[0]).filter(h => !['supplierName', 'supplierId', 'campaignId', 'campaignName'].includes(h))];
  const records = adSets.map(m => headers.map(h => (m as any)[h]));
  return stringify(records, { header: true, columns: headers });
}

/**
 * Converts an array of ad set summaries grouped by date to a CSV string.
 * Prepends a `date` column to the standard ad set summary fields.
 * @param rows Array of ad set summaries with date and context fields
 */
export function adSetSummariesByDateToCSV(rows: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string; campaignStartDate: string; campaignEndDate: string; campaignTotalBudget: number; campaignRemainingBudget: number; date: string })[]): string {
  if (rows.length === 0) return '';
  const exclude = ['roas','ctr', 'cos'];
  const headers = ['date', 'supplierName', 'supplierId', 'campaignId', 'campaignName', 'campaignStartDate', 'campaignEndDate', 'campaignTotalBudget', 'campaignRemainingBudget', ...Object.keys(rows[0]).filter(h => !['date', 'supplierName', 'supplierId', 'campaignId', 'campaignName', 'campaignStartDate', 'campaignEndDate', 'campaignTotalBudget', 'campaignRemainingBudget', ...exclude].includes(h))];
  const records = rows.map(r => headers.map(h => (r as any)[h]));
  return stringify(records, { header: true, columns: headers });
}

/**
 * Converts an array of ad set detail product objects (with supplier, campaign, ad set, and placement info) to a CSV string.
 * @param details Array of ad set detail product objects with context fields
 * @returns CSV string
 */
export function adSetDetailsToCSV(details: ({
  supplierName: string;
  supplierId: string;
  campaignId: string;
  campaignName: string;
  adSetName: string;
  adSetVersion: string;
  placementName: string;
} & AdSetDetailProduct)[]): string {
  if (details.length === 0) return '';
  const headers = [
    'supplierName', 'supplierId', 'campaignId', 'campaignName',
    'adSetName', 'adSetVersion', 'placementName',
    ...Object.keys(details[0]).filter(h => !['supplierName', 'supplierId', 'campaignId', 'campaignName', 'adSetName', 'adSetVersion', 'placementName'].includes(h))
  ];
  const records = details.map(m => headers.map(h => (m as any)[h]));
  return stringify(records, { header: true, columns: headers });
}

/**
 * Converts an array of placement product details to a CSV string.
 * @param details Array of placement product details
 * @returns CSV string
 */
export function placementProductDetailsToCSV(details: Array<{
  supplierName: string;
  supplierId: string;
  campaignName: string;
  campaignId: string;
  campaignStartDate: string;
  campaignEndDate: string;
  campaignStatus: string;
  adSetName: string;
  adSetVersion: string;
  placementName: string;
  productName: string;
  link: string;
  amountSpent: string;
  impressions: string;
  clicks: string;
  avgCPC: string;
  avgCPA: string;
  avgCPM: string;
  sponsoredUnitsSold: string;
  attributedRevenue: string;
  bannerId: string;
  reach: string;
  frequency: string;
}>): string {
  if (details.length === 0) return '';
  const headers = [
    'supplierName', 'supplierId', 'campaignName', 'campaignId', 'campaignStartDate', 'campaignEndDate', 'campaignStatus',
    'adSetName', 'adSetVersion',
    'placementName', 'productName', 'link', 'amountSpent',
    'impressions', 'clicks', 'CTR', 'avgCPC', 'avgCPA', 'avgCPM',
    'sponsoredUnitsSold', 'attributedRevenue', 'bannerId', 'reach', 'frequency'
  ];
  const records = details.map(row => {
    const impressions = Number(row.impressions);
    const clicks = Number(row.clicks);
    const ctr = impressions > 0 ? (clicks / impressions).toFixed(4) : '';
    return [
      row.supplierName,
      row.supplierId,
      row.campaignName,
      row.campaignId,
      row.campaignStartDate,
      row.campaignEndDate,
      row.campaignStatus,
      row.adSetName,
      row.adSetVersion,
      row.placementName,
      row.productName,
      row.link,
      row.amountSpent,
      row.impressions,
      row.clicks,
      ctr,
      row.avgCPC,
      row.avgCPA,
      row.avgCPM,
      row.sponsoredUnitsSold,
      row.attributedRevenue,
      row.bannerId,
      row.reach,
      row.frequency
    ];
  });
  return stringify(records, { header: true, columns: headers });
}

/**
 * Converts an array of ad set SKU-level metrics to a CSV string.
 * @param metrics Array of ad set SKU-level metrics
 * @returns CSV string
 */
export function adSetSkuLevelMetricsToCSV(metrics: AdSetSkuLevelMetric[]): string {
  if (metrics.length === 0) return '';
  const headers = [
    'date',
    'supplierId',
    'supplierName',
    'campaignId',
    'campaignName',
    'adSetId',
    'adSetName',
    'placementId',
    'placementName',
    'adSetType',
    'adSetStrategy',
    'costType',
    'productId',
    'refId',
    'sku',
    'bannerId',
    'spend',
    'impression',
    'clicks',
    'sponsoredUnits',
    'sponsoredRevenue',
    'reach',
    'frequency'
  ];
  const records = metrics.map(m => headers.map(h => (m as any)[h]));
  return stringify(records, { header: true, columns: headers });
}

/**
 * Writes a CSV string to a file in the output directory, always overwriting.
 * @param csv The CSV string to write
 * @param filename The filename to use (will be placed in OUTPUT_DIR)
 */
export function writeCSVToFile(csv: string, filename: string) {
  const outputDir = config.OUTPUT_DIR;
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  const filePath = path.join(outputDir, filename);
  fs.writeFileSync(filePath, csv, 'utf8'); // always overwrites
  console.log(`CSV exported to: ${filePath}`);
} 