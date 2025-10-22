import * as fs from 'fs';
import * as path from 'path';
import { Supplier, CampaignMetric, AdSetSummary, AdSetDetailProduct, AdSetSkuLevelMetric, InvoiceAmountRecord } from '../types/types';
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
 * @param adSets Array of AdSetSummary objects with supplierName, supplierId, campaignId, campaignName, campaignStartDate, campaignEndDate, campaignTotalBudget, campaignRemainingBudget
 * @returns CSV string
 */
export function adSetSummariesToCSV(adSets: (AdSetSummary & { supplierName: string; supplierId: string; campaignId: string; campaignName: string; campaignStartDate: string; campaignEndDate: string; campaignTotalBudget: number; campaignRemainingBudget: number })[]): string {
  if (adSets.length === 0) return '';
  const leading = ['supplierName', 'supplierId', 'campaignId', 'campaignName', 'campaignStartDate', 'campaignEndDate', 'campaignTotalBudget', 'campaignRemainingBudget'];
  const dataKeys = Object.keys(adSets[0]).filter(h => !leading.includes(h));
  // Ensure discount comes right after amountSpent/spend/spent if present
  const spendKeyPriority = ['amountSpent', 'spend', 'spent'];
  const foundSpendKey = spendKeyPriority.find(k => dataKeys.includes(k));
  if (foundSpendKey && dataKeys.includes('discount')) {
    // Remove discount from its current position
    const withoutDiscount = dataKeys.filter(k => k !== 'discount');
    const spendIndex = withoutDiscount.indexOf(foundSpendKey);
    withoutDiscount.splice(spendIndex + 1, 0, 'discount');
    const headers = [...leading, ...withoutDiscount];
    const records = adSets.map(m => headers.map(h => (m as any)[h]));
    return stringify(records, { header: true, columns: headers });
  }
  const headers = [...leading, ...dataKeys];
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
  const leading = ['date', 'supplierName', 'supplierId', 'campaignId', 'campaignName', 'campaignStartDate', 'campaignEndDate', 'campaignTotalBudget', 'campaignRemainingBudget'];
  const dataKeys = Object.keys(rows[0]).filter(h => ![...leading, ...exclude].includes(h));
  // Ensure discount comes right after amountSpent/spend/spent if present
  const spendKeyPriority = ['amountSpent', 'spend', 'spent'];
  const foundSpendKey = spendKeyPriority.find(k => dataKeys.includes(k));
  if (foundSpendKey && dataKeys.includes('discount')) {
    const withoutDiscount = dataKeys.filter(k => k !== 'discount');
    const spendIndex = withoutDiscount.indexOf(foundSpendKey);
    withoutDiscount.splice(spendIndex + 1, 0, 'discount');
    const headers = [...leading, ...withoutDiscount];
    const records = rows.map(r => headers.map(h => (r as any)[h]));
    return stringify(records, { header: true, columns: headers });
  }
  const headers = [...leading, ...dataKeys];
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
  campaignStartDate: string;
  campaignEndDate: string;
  campaignTotalBudget: number;
  campaignRemainingBudget: number;
  adSetName: string;
  adSetVersion: string;
  placementName: string;
} & AdSetDetailProduct)[]): string {
  if (details.length === 0) return '';
  const leading = ['supplierName', 'supplierId', 'campaignId', 'campaignName', 'campaignStartDate', 'campaignEndDate', 'campaignTotalBudget', 'campaignRemainingBudget', 'adSetName', 'adSetVersion', 'placementName'];
  const dataKeys = Object.keys(details[0]).filter(h => !leading.includes(h));
  // Ensure discount comes right after amountSpent if present
  const spendKeyPriority = ['amountSpent', 'spend', 'spent'];
  const foundSpendKey = spendKeyPriority.find(k => dataKeys.includes(k));
  if (foundSpendKey && dataKeys.includes('discount')) {
    const withoutDiscount = dataKeys.filter(k => k !== 'discount');
    const spendIndex = withoutDiscount.indexOf(foundSpendKey);
    withoutDiscount.splice(spendIndex + 1, 0, 'discount');
    const headers = [...leading, ...withoutDiscount];
    const records = details.map(m => headers.map(h => (m as any)[h]));
    return stringify(records, { header: true, columns: headers });
  }
  const headers = [...leading, ...dataKeys];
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
  campaignTotalBudget: number;
  campaignRemainingBudget: number;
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
  discount: string;
}>): string {
  if (details.length === 0) return '';
  const headers = [
    'supplierName', 'supplierId', 'campaignName', 'campaignId', 'campaignStartDate', 'campaignEndDate', 'campaignTotalBudget', 'campaignRemainingBudget', 'campaignStatus',
    'adSetName', 'adSetVersion',
    'placementName', 'productName', 'link', 'amountSpent', 'discount',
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
      row.campaignTotalBudget,
      row.campaignRemainingBudget,
      row.campaignStatus,
      row.adSetName,
      row.adSetVersion,
      row.placementName,
      row.productName,
      row.link,
      row.amountSpent,
      row.discount,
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
 * @param metrics Array of ad set SKU-level metrics with campaign information
 * @returns CSV string
 */
export function adSetSkuLevelMetricsToCSV(metrics: (AdSetSkuLevelMetric & { campaignStartDate?: string; campaignEndDate?: string; campaignTotalBudget?: number; campaignRemainingBudget?: number })[]): string {
  if (metrics.length === 0) return '';
  const headers = [
    'date',
    'supplierId',
    'supplierName',
    'campaignId',
    'campaignName',
    'campaignStartDate',
    'campaignEndDate',
    'campaignTotalBudget',
    'campaignRemainingBudget',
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
    'discount',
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
 * Converts an array of invoice amount records to a CSV string.
 * @param records Array of invoice amount records
 * @returns CSV string
 */
export function invoiceAmountToCSV(records: InvoiceAmountRecord[]): string {
  if (records.length === 0) return '';
  const headers = [
    'invoiceMonth',
    'invoiceYear',
    'supplierId',
    'supplierName',
    'campaignId',
    'campaignName',
    'campaignStartDate',
    'campaignEndDate',
    'adSetId',
    'adSetName',
    'placementId',
    'placementName',
    'costType',
    'bookingDate',
    'deliveredSpend',
    'deliveredDiscount',
    'invoiceAmount'
  ];
  const csvRecords = records.map(r => headers.map(h => (r as any)[h]));
  return stringify(csvRecords, { header: true, columns: headers });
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