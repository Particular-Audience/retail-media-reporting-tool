# Particular Audience Retail Media Reporting Tool

A versatile TypeScript-based solution for extracting and analyzing advertising campaign data from Particular Audience's Retail Media platform. This tool can be used as a CLI for on-demand reports, an SDK for custom integrations, or deployed via Docker for scheduled data extraction.

## Table of Contents
- [Particular Audience Retail Media Reporting Tool](#particular-audience-retail-media-reporting-tool)
  - [Table of Contents](#table-of-contents)
  - [Key Features](#key-features)
    - [Multiple Use Cases](#multiple-use-cases)
    - [Comprehensive Data Extraction](#comprehensive-data-extraction)
    - [Technical Capabilities](#technical-capabilities)
  - [Quick Start](#quick-start)
  - [Installation \& Setup](#installation--setup)
  - [Usage Examples](#usage-examples)
    - [CLI Usage](#cli-usage)
    - [As an SDK](#as-an-sdk)
    - [Docker Deployment](#docker-deployment)
  - [CLI Options](#cli-options)
  - [CSV Output Files](#csv-output-files)
  - [Docker](#docker)
  - [Documentation](#documentation)
  - [Extensibility](#extensibility)
  - [Project Structure](#project-structure)
  - [License](#license)
  - [Debug Logging](#debug-logging)

## Key Features

### Multiple Use Cases

- **CLI Tool** – Run on-demand from command line with flexible date ranges and export options
- **SDK/Library** – Import modules directly into your TypeScript/JavaScript projects for custom integrations
- **Scheduled Reports** – Deploy via Docker with cron jobs or orchestration tools for automated reporting

### Comprehensive Data Extraction

- **Suppliers** – Fetch complete supplier listings
- **Campaign Metrics** – Performance data including impressions, clicks, spend, and conversions
- **Ad Set Analytics** – Summary and detailed metrics at ad set level
- **SKU-Level Metrics** – Granular product performance data
- **Placement & Product Details** – Combined reporting across all hierarchy levels

### Technical Capabilities

- **OAuth 2.0 Authentication** – Secure client credentials flow with automatic token refresh
- **Parallel Processing** – Configurable concurrency for efficient API calls
- **Retry Logic** – Built-in exponential backoff for resilient data fetching
- **Date Range Flexibility** – Custom ranges or presets (today, last-month, month-to-date, year-to-date)
- **Multiple Export Formats** – Individual or combined CSV reports with customizable output
- **TypeScript** – Full type safety and IntelliSense support
- **Docker Ready** – Production-grade containerization with distroless runtime

## Quick Start

```bash
# Clone repository
git clone <repository-url>
cd retail-media-reporting

# Install dependencies
npm install

# Configure credentials
cp .env.example .env
# Edit .env with your PA credentials

# Run your first report
npx ts-node report.ts --export-campaign-metrics-csv --last-month
```

## Installation & Setup
1. **Clone the repository**
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   CLIENT_ID=your_client_id
   CLIENT_SECRET=your_client_secret
   PA_RM_END_POINT=https://api.example.com
   RETAILER_ID=your_retailer_id
   OUTPUT_DIR=output
   CONCURRENCY=5
   ```

## Usage Examples

### CLI Usage

```bash
# Development mode
npx ts-node report.ts --all-csv --last-month

# Production mode (compiled)
npm run build
node dist/report.js --export-campaign-metrics-csv --fromDate 2025-01-01 --toDate 2025-01-31

# Export specific reports
npx ts-node report.ts --export-adset-sku-level-metrics-csv --month-to-date
```

### As an SDK

```typescript
import { fetchSuppliersAndCampaigns } from './services/dataLoader';
import { getAdSetDetail } from './api/adsets';
import { campaignsToCSV } from './utils/csv';

// Use individual functions for custom integrations
const { suppliers, campaigns } = await fetchSuppliersAndCampaigns('2025-01-01', '2025-01-31');
const csvContent = campaignsToCSV(campaigns, '2025-01-01', '2025-01-31');
```

### Docker Deployment

```bash
# One-time run
docker-compose run --rm retail-media-reporting --all-csv --last-month

# Scheduled via cron (example crontab entry)
0 6 * * * docker run --rm --env-file /path/to/.env -v /path/to/output:/app/output retail-media-reporting:latest --all-csv --yesterday
```

## CLI Options
See [CSV Outputs Documentation](./docs/csv-outputs.md) for details on each output.

| Flag | Description |
| ---- | ----------- |
| `--export-suppliers-csv` | Export basic supplier info |
| `--export-campaign-metrics-csv` | Export campaign performance metrics |
| `--export-adset-summary-metrics` | Export summary metrics for ad sets |
| `--export-adset-summary-daily` | Export daily ad set summary metrics |
| `--export-adset-detail-metrics` | Export detailed ad set metrics |
| `--export-adset-sku-level-metrics-csv` | Export SKU-level ad set metrics |
| `--export-placement-product-csv` | Export combined supplier, campaign, ad set, placement, and product details |
| `--all-csv` | Export all CSVs |
| `--fromDate YYYY-MM-DD` | Start date for metrics (default: yesterday) |
| `--toDate YYYY-MM-DD` | End date for metrics (default: yesterday) |
| `--today` | Use today for both fromDate and toDate |
| `--yesterday` | Use yesterday for both fromDate and toDate (default) |
| `--last-month` | Use last month as date range |
| `--month-to-date` | Use month-to-date as date range |
| `--year-to-date` | Use year-to-date as date range |

**Examples**
```bash
npx ts-node report.ts --all-csv --last-month
npx ts-node report.ts --export-campaign-metrics-csv --fromDate 2025-05-01 --toDate 2025-05-31
```

## CSV Output Files

| File pattern | Flag | Description |
| ------------ | ---- | ----------- |
| `suppliers_<fromDate>_to_<toDate>.csv` | `--export-suppliers-csv` | Basic supplier info |
| `campaign-metrics_<fromDate>_to_<toDate>.csv` | `--export-campaign-metrics-csv` | Campaign performance metrics |
| `adset-summary-metrics_<fromDate>_to_<toDate>.csv` | `--export-adset-summary-metrics` | Summary metrics for ad sets |
| `adset-summary-daily_<fromDate>_to_<toDate>.csv` | `--export-adset-summary-daily` | Daily ad set summary metrics |
| `adset-detail-metrics_<datetime>.csv` | `--export-adset-detail-metrics` | Detailed ad set metrics (all time) |
| `adset-sku-level-metrics_<fromDate>_to_<toDate>.csv` | `--export-adset-sku-level-metrics-csv` | SKU-level ad set metrics |
| `placement-product-details_<datetime>.csv` | `--export-placement-product-csv` | Combined supplier, campaign, ad set, placement, and product details |

See [CSV Outputs Documentation](./docs/csv-outputs.md) for column explanations and sample rows.

## Docker

Run in a containerised environment – see [Docker Documentation](./docs/docker.md) for full instructions.

## Documentation

- [API Documentation](./docs/api-documentation.md) - Detailed API endpoint reference
- [CSV Outputs](./docs/csv-outputs.md) - Complete field descriptions and examples
- [Docker Setup](./docs/docker.md) - Containerization instructions

## Extensibility

- **Add new API endpoints** – implement in `api/` and update `utils/endpoints.ts`
- **Add new data exports** – extend `services/dataLoader.ts` and `utils/csv.ts`
- **Centralised types** – in `types/types.ts`
- **Configuration** – update `config.ts` for new settings

## Project Structure

```text
retail-media-reporting/
  api/         # API request modules
  docs/        # Documentation files
  services/    # Data loading and orchestration
  tests/       # Test files
  types/       # Shared TypeScript types
  utils/       # CLI, CSV, date, and API utilities
  config.ts    # Central configuration
  report.ts    # CLI entry point
```

## License

MIT

## Debug Logging

To enable debug logging (for example, to see detailed processing steps and API calls), set the `DEBUG` environment variable to `true` when running the tool:

```bash
DEBUG=true npx ts-node report.ts [flags]
```

Or, after building:

```bash
DEBUG=true node dist/report.js [flags]
```

This will print additional debug information to the console during execution.
