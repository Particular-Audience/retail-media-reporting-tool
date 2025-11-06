/**
 * Represents a supplier in the retail media system.
 */
export interface Supplier {
  id: string;
  name: string;
  organisationId: string;
  timeZoneUtcOffsetInMin: number;
  primaryCurrency: string;
}

/**
 * Represents a campaign's performance metrics.
 */
export interface CampaignMetric {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  dailyCap: number;
  spentCredits: number;
  sponsoredUnit: number;
  sponsoredRevenue: number;
  dailySpentCredits: number;
  hasActiveAdSet: boolean;
  statuses: number;
  campaignStatus: string;
  remainingBudget: number;
  accountCreditsSpent: number;
  attributedClicks: number;
  clicks: number;
  impressions: number;
  salesCount: number;
  salesValue: number;
  spent: number;
  roas: number;
  avgCTR: number;
  avgCPC: number;
  avgCOS: number;
  avgCPM: number;
  ctr: number;
  cos: number;
}

/**
 * Represents summary metrics for an ad set.
 */
export interface AdSetSummary {
  name: string;
  type: string;
  strategy: string;
  sponsoredRevenue: number;
  roas: number;
  impressions: number;
  clicks: number;
  sponsoredUnit: number;
  ctr: number;
  cos: number;
  spend: number;
  discount: number;
  salesCount: number;
  salesValue: number;
  accountCreditsSpent: number;
}

/**
 * Represents a product in ad set detail metrics.
 */
export interface AdSetDetailProduct {
  name: string;
  link: string;
  impressions: string;
  roas: string;
  clicks: string;
  amountSpent: string;
  discount: string;
  avgCPC: string;
  avgCPA: string;
  avgCPM: string;
  sponsoredUnitsSold: string;
  attributedRevenue: string;
  reach: string;
  frequency: string;
  bannerId: string;
}

/**
 * Represents a placement in ad set detail metrics.
 */
export interface AdSetDetailPlacement {
  name: string;
  products: AdSetDetailProduct[];
}

/**
 * Represents an ad set in ad set detail metrics.
 */
export interface AdSetDetailAdSet {
  name: string;
  version: string;
  placements: AdSetDetailPlacement[];
}

/**
 * Data structure for ad set detail API response.
 */
export interface AdSetDetailData {
  adSets: AdSetDetailAdSet[];
}

/**
 * Represents SKU-level metrics for an ad set.
 * The API returns these metrics per product SKU for a given ad set.
 */
export interface AdSetSkuLevelMetric {
  date: string;
  supplierId: string;
  supplierName: string;
  campaignId: string;
  campaignName: string;
  adSetId: string;
  adSetName: string;
  placementId: string;
  placementName: string;
  adSetType: string;
  adSetStrategy: string;
  costType: string;
  productId?: string;
  refId?: string;
  sku?: string;
  bannerId?: string;
  spend: number;
  discount: number;
  impression: number;
  clicks: number;
  sponsoredUnits: number;
  sponsoredRevenue: number;
  reach: number;
  frequency: number;
}

/**
 * Represents an invoice amount record for billing/invoicing data.
 * The API returns these records per placement per invoice month.
 */
export interface InvoiceAmountRecord {
  invoiceMonth: number;
  invoiceYear: number;
  supplierId: string;
  supplierName: string;
  campaignId: string;
  campaignName: string;
  campaignStartDate: string;
  campaignEndDate: string;
  adSetId: string;
  adSetName: string;
  placementId: string;
  placementName: string;
  costType: string;
  bookingDate: string;
  deliveredSpend: number;
  deliveredDiscount: number;
  invoiceAmount: number;
}

/**
 * Maps supplier IDs to arrays of campaign IDs.
 */
export type SupplierCampaignMap = { [supplierId: string]: string[] }; 