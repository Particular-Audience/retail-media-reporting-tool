# Retail Media Reporting API Documentation

This document provides detailed information about the source APIs used in the Retail Media Reporting system.

## Table of Contents
- [Overview](#overview)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
  - [1. Suppliers API](#1-suppliers-api)
  - [2. Campaign Metrics API](#2-campaign-metrics-api)
  - [3. Ad Set Summary Metrics API](#3-ad-set-summary-metrics-api)
  - [4. Ad Set Detail Metrics API](#4-ad-set-detail-metrics-api)
  - [5. Ad Set SKU-Level Metrics API](#5-ad-set-sku-level-metrics-api)
  - [6. Invoice Amount API](#6-invoice-amount-api)

---

## Overview

The Retail Media Reporting system integrates with a REST API that provides access to retail media campaign data, including suppliers, campaigns, ad sets, and performance metrics. The API uses OAuth 2.0 client credentials flow for authentication and returns JSON responses.

---

## Authentication

### OAuth 2.0 Client Credentials Flow

#### Token Endpoint
```
POST {BASE_URL}/connect/token
```

#### Request Headers
```
Content-Type: application/x-www-form-urlencoded
```

#### Request Body (Form Data)
```
client_id={CLIENT_ID}
client_secret={CLIENT_SECRET}
grant_type=client_credentials
```

#### Response
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

#### API Request Headers
All API requests require the following header:
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

---

## API Endpoints

### 1. Suppliers API

#### Endpoint
```
GET {BASE_URL}/retail-media/retailer/{retailerId}/suppliers
```

#### Description
Retrieves a list of all suppliers associated with the specified retailer.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `retailerId` | string | The retailer identifier |

#### Response
```json
{
  "status": "Success",
  "message": "Suppliers retrieved successfully",
  "errorCode": "",
  "data": [
    {
      "id": "supplier_123",
      "name": "Acme Corporation",
      "organisationId": "org_456",
      "timeZoneUtcOffsetInMin": 600,
      "primaryCurrency": "USD"
    }
  ],
  "metadata": {}
}
```

#### Data Model
```typescript
interface Supplier {
  id: string;                    // Unique supplier identifier
  name: string;                  // Supplier name
  organisationId: string;        // Organization identifier
  timeZoneUtcOffsetInMin: number; // Timezone offset in minutes
  primaryCurrency: string;       // Primary currency code
}

interface SupplierListResponse {
  status: string;
  message: string;
  errorCode: string;
  data: Supplier[];
  metadata: any;
}
```

---

### 2. Campaign Metrics API

#### Endpoint
```
GET {BASE_URL}/retail-media/supplier/{supplierId}/retailers/{retailerId}/campaign-metrics
```

#### Description
Retrieves campaign performance metrics for a specific supplier and retailer within a date range.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `supplierId` | string | The supplier identifier |
| `retailerId` | string | The retailer identifier |

#### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fromDate` | string | Yes | Start date in YYYY-MM-DD format |
| `toDate` | string | Yes | End date in YYYY-MM-DD format |
| `page` | number | No | Page number for pagination |

#### Response
```json
{
  "status": "Success",
  "message": "Campaign metrics retrieved successfully",
  "errorCode": "",
  "data": [
    {
      "id": "campaign_789",
      "name": "Spring Sale Campaign",
      "startDate": "2024-03-01",
      "endDate": "2024-03-31",
      "totalBudget": 10000.00,
      "dailyCap": 500.00,
      "spentCredits": 8500.00,
      "sponsoredUnit": 150,
      "sponsoredRevenue": 25000.00,
      "dailySpentCredits": 300.00,
      "hasActiveAdSet": true,
      "statuses": 10,
      "campaignStatus": "active",
      "remainingBudget": 1500.00,
      "accountCreditsSpent": 8500.00,
      "attributedClicks": 1200,
      "clicks": 1500,
      "impressions": 50000,
      "salesCount": 75,
      "salesValue": 25000.00,
      "spent": 8500.00,
      "roas": 2.94,
      "avgCTR": 3.0,
      "avgCPC": 5.67,
      "avgCOS": 113.33,
      "avgCPM": 170.00,
      "ctr": 3.0,
      "cos": 113.33
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalRecords": 1,
    "pageSize": 100
  },
  "metadata": {}
}
```

#### Data Model
```typescript
interface CampaignMetric {
  id: string;                    // Campaign identifier
  name: string;                  // Campaign name
  startDate: string;             // Start date (YYYY-MM-DD)
  endDate: string;               // End date (YYYY-MM-DD)
  totalBudget: number;           // Total campaign budget
  dailyCap: number;              // Daily budget cap
  spentCredits: number;          // Total credits spent (all time)
  sponsoredUnit: number;         // Sponsored units
  sponsoredRevenue: number;      // Revenue from sponsored units
  dailySpentCredits: number;     // Credits spent per day
  hasActiveAdSet: boolean;       // Whether campaign has active ad sets
  statuses: number;              // Status code (10: active, -10: inactive)
  campaignStatus: string;        // Human-readable campaign status
  remainingBudget: number;       // Remaining campaign budget
  accountCreditsSpent: number;   // Account credits spent
  attributedClicks: number;      // Attributed clicks (legacy)
  clicks: number;                // Total clicks
  impressions: number;           // Total impressions
  salesCount: number;            // Number of sales
  salesValue: number;            // Value of sales
  spent: number;                 // Total spend
  roas: number;                  // Return on ad spend
  avgCTR: number;                // Average click-through rate
  avgCPC: number;                // Average cost per click
  avgCOS: number;                // Average cost of sale
  avgCPM: number;                // Average cost per thousand impressions
  ctr: number;                   // Click-through rate (legacy)
  cos: number;                   // Cost of sale (legacy)
}

interface CampaignMetricsResponse {
  status: string;
  message: string;
  data: CampaignMetric[];
  pagination: any;
  metadata: any;
  errorCode: string;
}
```

---

### 3. Ad Set Summary Metrics API

#### Endpoint
```
GET {BASE_URL}/retail-media/supplier/{supplierId}/retailers/{retailerId}/campaign/{campaignId}/adset-summary-metrics
```

#### Description
Retrieves summary metrics for ad sets within a specific campaign.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `supplierId` | string | The supplier identifier |
| `retailerId` | string | The retailer identifier |
| `campaignId` | string | The campaign identifier |

#### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fromDate` | string | Yes | Start date in YYYY-MM-DD format |
| `toDate` | string | Yes | End date in YYYY-MM-DD format |
| `page` | number | No | Page number for pagination |

#### Response
```json
{
  "status": "Success",
  "message": "Ad set summary metrics retrieved successfully",
  "errorCode": "",
  "data": [
    {
      "name": "Ad Set 1",
      "type": "Display",
      "strategy": "MaxClicks",
      "sponsoredRevenue": 15000.00,
      "roas": 3.0,
      "impressions": 30000,
      "clicks": 900,
      "sponsoredUnit": 90,
      "ctr": 3.0,
      "cos": 100.00,
      "spend": 5000.00,
      "discount": 250.00,
      "salesCount": 45,
      "salesValue": 15000.00,
      "accountCreditsSpent": 5000.00
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalRecords": 1,
    "pageSize": 100
  },
  "metadata": {}
}
```

#### Data Model
```typescript
interface AdSetSummary {
  name: string;                  // Ad set name
  type: string;                  // Ad set type
  strategy: string;              // Ad set strategy
  sponsoredRevenue: number;      // Revenue from sponsored units
  roas: number;                  // Return on ad spend
  impressions: number;           // Total impressions
  clicks: number;                // Total clicks
  sponsoredUnit: number;         // Sponsored units
  ctr: number;                   // Click-through rate
  cos: number;                   // Cost of sale
  spend: number;                 // Total spend
  discount: number;              // Discount amount
  salesCount: number;            // Number of sales
  salesValue: number;            // Value of sales
  accountCreditsSpent: number;   // Account credits spent
}

interface AdSetSummaryResponse {
  status: string;
  message: string;
  data: AdSetSummary[];
  pagination: any;
  metadata: any;
  errorCode: string;
}
```

---

### 4. Ad Set Detail Metrics API

#### Endpoint
```
GET {BASE_URL}/retail-media/supplier/{supplierId}/retailers/{retailerId}/campaign/{campaignId}/adset-details-metrics
```

#### Description
Retrieves detailed metrics for ad sets including placement and product-level data. Returns all-time data (no date filtering).

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `supplierId` | string | The supplier identifier |
| `retailerId` | string | The retailer identifier |
| `campaignId` | string | The campaign identifier |

#### Response
```json
{
  "status": "Success",
  "message": "Ad set detail metrics retrieved successfully",
  "errorCode": "",
  "data": {
    "adSets": [
      {
        "name": "Ad Set 1",
        "version": "v1",
        "placements": [
          {
            "name": "Homepage Banner",
            "products": [
              {
                "name": "Product A",
                "link": "https://example.com/product-a",
                "impressions": "15000",
                "roas": "2.5",
                "clicks": "450",
                "amountSpent": "2500.00",
                "discount": "125.00",
                "avgCPC": "5.56",
                "avgCPA": "25.00",
                "avgCPM": "166.67",
                "sponsoredUnitsSold": "25",
                "attributedRevenue": "6250.00",
                "reach": "12000",
                "frequency": "1.25",
                "bannerId": "banner_123"
              }
            ]
          }
        ]
      }
    ]
  },
  "metadata": {}
}
```

#### Data Model
```typescript
interface AdSetDetailProduct {
  name: string;                  // Product name
  link: string;                  // Product link
  impressions: string;           // Total impressions (string format)
  roas: string;                  // Return on ad spend (string format)
  clicks: string;                // Total clicks (string format)
  amountSpent: string;           // Amount spent (string format)
  discount: string;              // Discount amount (string format)
  avgCPC: string;                // Average cost per click (string format)
  avgCPA: string;                // Average cost per acquisition (string format)
  avgCPM: string;                // Average cost per thousand impressions (string format)
  sponsoredUnitsSold: string;    // Sponsored units sold (string format)
  attributedRevenue: string;     // Attributed revenue (string format)
  reach: string;                 // Banner reach (string format)
  frequency: string;             // Banner frequency (string format)
  bannerId: string;              // Banner identifier
}

interface AdSetDetailPlacement {
  name: string;
  products: AdSetDetailProduct[];
}

interface AdSetDetailAdSet {
  name: string;
  version: string;
  placements: AdSetDetailPlacement[];
}

interface AdSetDetailData {
  adSets: AdSetDetailAdSet[];
}

interface AdSetDetailResponse {
  status: string;
  message: string;
  errorCode: string;
  data: AdSetDetailData;
  metadata: any;
}
```

---

### 5. Ad Set SKU-Level Metrics API

#### Endpoint
```
GET {BASE_URL}/retail-media/supplier/{supplierId}/retailers/{retailerId}/campaign/{campaignId}/adset-sku-level-metrics
```

#### Description
Retrieves SKU-level metrics for ad sets, providing granular performance data per product SKU.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `supplierId` | string | The supplier identifier |
| `retailerId` | string | The retailer identifier |
| `campaignId` | string | The campaign identifier |

#### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fromDate` | string | Yes | Start date in YYYY-MM-DD format |
| `toDate` | string | Yes | End date in YYYY-MM-DD format |
| `page` | number | No | Page number for pagination |

#### Response
```json
{
  "status": "Success",
  "message": "SKU-level metrics retrieved successfully",
  "errorCode": "",
  "data": [
    {
      "date": "2024-03-15",
      "supplierId": "supplier_123",
      "supplierName": "Acme Corporation",
      "campaignId": "campaign_789",
      "campaignName": "Spring Sale Campaign",
      "adSetId": "adset_456",
      "adSetName": "Ad Set 1",
      "placementId": "placement_789",
      "placementName": "Homepage Banner",
      "adSetType": "Sponsored",
      "adSetStrategy": "Auto",
      "costType": "CPC",
      "productId": "product_123",
      "refId": "ref_456",
      "sku": "SKU-XYZ-1",
      "bannerId": "banner_123",
      "spend": 500.25,
      "discount": 25.00,
      "impression": 5000,
      "clicks": 150,
      "sponsoredUnits": 10,
      "sponsoredRevenue": 750.00,
      "reach": 4500,
      "frequency": 1.11
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalRecords": 1,
    "pageSize": 100
  },
  "metadata": {}
}
```

#### Data Model
```typescript
interface AdSetSkuLevelMetric {
  date: string;                  // Date for metrics (YYYY-MM-DD)
  supplierId: string;            // Supplier identifier
  supplierName: string;          // Supplier name
  campaignId: string;            // Campaign identifier
  campaignName: string;          // Campaign name
  adSetId: string;               // Ad set identifier
  adSetName: string;             // Ad set name
  placementId: string;           // Placement identifier
  placementName: string;         // Placement name
  adSetType: string;             // Type of the ad set
  adSetStrategy: string;         // Strategy of the ad set
  costType: string;              // Cost type
  productId?: string;            // Product identifier (optional)
  refId?: string;                // Reference ID (optional)
  sku?: string;                  // Product SKU (optional)
  bannerId?: string;             // Banner identifier (optional)
  spend: number;                 // Total spend
  discount: number;              // Discount amount
  impression: number;            // Total impressions
  clicks: number;                // Total clicks
  sponsoredUnits: number;        // Number of sponsored units
  sponsoredRevenue: number;      // Revenue from sponsored units
  reach: number;                 // Reach metric
  frequency: number;             // Frequency metric
}

interface AdSetSkuLevelMetricsResponse {
  status: string;
  message: string;
  data: AdSetSkuLevelMetric[];
  pagination: any;
  metadata: any;
  errorCode: string;
}
```

---

### 6. Invoice Amount API

#### Endpoint
```
GET {BASE_URL}/retail-media/retailers/{retailerId}/invoice-amount
```

#### Description
Retrieves monthly invoice amounts broken down by supplier, campaign, ad set, and placement. This API provides billing and invoicing data for a specified date range.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `retailerId` | string | The retailer identifier |

#### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `startMonthYear` | string | Yes | Start month and year in MM-YY format (e.g., "07-25" for July 2025) |
| `endMonthYear` | string | Yes | End month and year in MM-YY format (e.g., "09-25" for September 2025) |

#### Response
```json
{
  "status": "Success",
  "message": "Data retrieved successfully.",
  "errorCode": "",
  "data": [
    {
      "invoiceMonth": 7,
      "invoiceYear": 2025,
      "supplierId": "8eb2e005-4608-f011-abf3-02bf4bf6447c",
      "supplierName": "Wellpet",
      "campaignId": "d96e793c-0915-f011-abf3-02bf4bf6447c",
      "campaignName": "PetAds_XXXXXX_Wellpet_Wellness-Dog-Boosters_April-FY25",
      "campaignStartDate": "2025-04-11",
      "campaignEndDate": "2025-05-30",
      "adSetId": "96111054-0915-f011-abf3-02bf4bf6447c",
      "adSetName": "PetAds_XXXXXX_Wellpet_Wellness-Dog-Boosters_April-FY25",
      "placementId": "5c162805-d614-f011-abf3-02bf4bf6447c",
      "placementName": "Dog category PDP recommendations | sponsored products",
      "costType": "CPC",
      "bookingDate": "2025-06-02",
      "deliveredSpend": 129.50,
      "deliveredDiscount": 5.00,
      "invoiceAmount": 124.50
    }
  ]
}
```

#### Data Model
```typescript
interface InvoiceAmountRecord {
  invoiceMonth: number;          // Invoice month (1-12)
  invoiceYear: number;           // Invoice year
  supplierId: string;            // Supplier identifier
  supplierName: string;          // Supplier name
  campaignId: string;            // Campaign identifier
  campaignName: string;          // Campaign name
  campaignStartDate: string;     // Campaign start date (YYYY-MM-DD)
  campaignEndDate: string;       // Campaign end date (YYYY-MM-DD)
  adSetId: string;               // Ad set identifier
  adSetName: string;             // Ad set name
  placementId: string;           // Placement identifier
  placementName: string;         // Placement name
  costType: string;              // Cost model type (e.g., "CPC", "FIXED", "CPM", etc.)
  bookingDate: string;           // Booking date (YYYY-MM-DD) - populated for FIXED cost types
  deliveredSpend: number;        // Spend delivered in this invoice month (before discount)
  deliveredDiscount: number;     // Discount applied to the delivered spend for this month
  invoiceAmount: number;         // Amount invoiced for this month (see notes below for calculation)
}

interface InvoiceAmountResponse {
  status: string;                // "Success" or error status
  message: string;               // Human-readable message
  errorCode: string;             // Error code if applicable
  data: InvoiceAmountRecord[];   // Array of invoice records
}
```

#### Notes
- This API returns data at the placement level, grouped by invoice month
- One row is returned per placement per invoice month
- The `costType` field indicates the billing model (common values include "CPC", "FIXED", "CPM", but can be other string values)
- `bookingDate` is populated for FIXED cost types (indicating when the fixed placement was booked), empty for performance-based cost types

**Understanding the financial fields:**
- **`deliveredSpend`**: The spend delivered in this invoice month before any discount is applied
- **`deliveredDiscount`**: The discount amount applied to the delivered spend for this month
- **Actual spend in month**: `deliveredSpend - deliveredDiscount`

**`invoiceAmount` calculation varies by cost type:**
- **For non-FIXED (CPC, CPM, etc.)**: `invoiceAmount` = `deliveredSpend - deliveredDiscount` (the actual spend after discount for that month)
- **For FIXED cost types**:
  - `invoiceAmount` appears **only in the booking month** (matching `bookingDate`) and represents the full fixed booking amount after any applicable discount
  - In the booking month: `invoiceAmount` = full fixed booking amount (after discount)
  - In delivery months (if different from booking month): `invoiceAmount` = 0, even though `deliveredSpend` and `deliveredDiscount` will show the delivered portion for that month
  - This is because the entire amount is invoiced upfront in the booking month, regardless of when delivery actually occurs across subsequent months

**Example for FIXED cost type:**
A fixed placement is booked on June 15, 2025 for $10,000 (after discount), scheduled to run from July 1 - August 31, 2025.
- June 2025 record: `bookingDate`=2025-06-15, `deliveredSpend`=0, `deliveredDiscount`=0, `invoiceAmount`=10000
- July 2025 record: `bookingDate`=2025-06-15, `deliveredSpend`=5000, `deliveredDiscount`=0, `invoiceAmount`=0
- August 2025 record: `bookingDate`=2025-06-15, `deliveredSpend`=5000, `deliveredDiscount`=0, `invoiceAmount`=0

- No pagination is used for this endpoint

---

## Common Response Structure

All API responses follow this common structure:

```typescript
interface ApiResponse<T> {
  status: string;                // "Success" for successful responses, error status otherwise
  message: string;               // Human-readable message
  errorCode: string;             // Error code if applicable (empty string for successful responses)
  data: T;                       // Response data
  metadata?: any;                // Additional metadata
  pagination?: {                 // Pagination info (if applicable)
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}
```
