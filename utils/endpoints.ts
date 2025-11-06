import { config } from '../config';

export const endpoints = {
  token: (): string => `${config.PA_RM_END_POINT}/connect/token`,
  suppliers: (): string => `${config.PA_RM_END_POINT}/retail-media/retailer/${config.RETAILER_ID}/suppliers`,
  campaignMetrics: (supplierId: string, retailerId: string): string => `${config.PA_RM_END_POINT}/retail-media/supplier/${supplierId}/retailers/${retailerId}/campaign-metrics`,
  adSetSummary: (supplierId: string, retailerId: string, campaignId: string): string => `${config.PA_RM_END_POINT}/retail-media/supplier/${supplierId}/retailers/${retailerId}/campaign/${campaignId}/adset-summary-metrics`,
  adSetDetail: (supplierId: string, retailerId: string, campaignId: string): string => `${config.PA_RM_END_POINT}/retail-media/supplier/${supplierId}/retailers/${retailerId}/campaign/${campaignId}/adset-details-metrics`,
  adSetSkuLevelMetrics: (supplierId: string, retailerId: string, campaignId: string): string => `${config.PA_RM_END_POINT}/retail-media/supplier/${supplierId}/retailers/${retailerId}/campaign/${campaignId}/adset-sku-level-metrics`,
  invoiceAmount: (retailerId: string): string => `${config.PA_RM_END_POINT}/retail-media/retailers/${retailerId}/invoice-amount`,
  // Add more endpoints as needed
}; 