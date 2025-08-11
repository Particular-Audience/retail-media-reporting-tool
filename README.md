# Retail Media Reporting CLI Tool

Fetch, process, and export retail media metrics from the command line.

## Table of Contents
- [Retail Media Reporting CLI Tool](#retail-media-reporting-cli-tool)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
  - [Setup](#setup)
  - [Usage](#usage)
  - [CLI Flags](#cli-flags)
  - [CSV Outputs](#csv-outputs)
  - [Docker](#docker)
  - [Extensibility](#extensibility)
  - [Project Structure](#project-structure)
  - [License](#license)
  - [Debug Logging](#debug-logging)

## Features
- **Authentication** – uses client credentials from `.env` to obtain and refresh tokens
- **API Data Fetching** – suppliers, campaign metrics, ad set summaries, and ad set details
- **Concurrency** – efficient parallel data fetching with configurable concurrency
- **CSV Export** – saves metrics to CSV files with date ranges in the filename
- **Flexible Date Ranges** – custom and preset ranges via CLI
- **Extensible & Modular** – well organised TypeScript codebase

## Setup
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

## Usage
Run with Node.js:
```bash
npx ts-node report.ts [flags]
```
After building:
```bash
npm run build
node dist/report.js [flags]
```

## CLI Flags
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
| `--last-month` | Use last month as date range |
| `--month-to-date` | Use month-to-date as date range |
| `--year-to-date` | Use year-to-date as date range |

**Examples**
```bash
npx ts-node report.ts --all-csv --last-month
npx ts-node report.ts --export-campaign-metrics-csv --fromDate 2025-05-01 --toDate 2025-05-31
```

## CSV Outputs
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
