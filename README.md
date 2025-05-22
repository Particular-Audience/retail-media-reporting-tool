# Retail Media Reporting CLI Tool

A robust, modular Node.js/TypeScript CLI tool for fetching, processing, and exporting retail media data from a Retail Media API. It supports authentication, concurrent data fetching, and flexible CSV exports.

---

## Features
- **Authentication**: Uses client credentials (from `.env`) to obtain and refresh access tokens.
- **API Data Fetching**: Fetches suppliers, campaign metrics, ad set summaries, and ad set details.
- **Concurrency**: Efficient parallel data fetching with configurable concurrency.
- **CSV Export**: Exports data to CSV files with date range in filenames.
- **Flexible Date Ranges**: Supports custom and preset date ranges via CLI.
- **Extensible & Modular**: Well-organized codebase for easy feature addition.

---

## CSV Outputs

| Output File Name Pattern                              | CLI Flag(s)                         | Description                                                                                                 |
|-------------------------------------------------------|-------------------------------------|-------------------------------------------------------------------------------------------------------------|
| `suppliers_<fromDate>_to_<toDate>.csv`                | `--export-suppliers-csv`            | Basic supplier info                                                                                         |
| `campaign-metrics_<fromDate>_to_<toDate>.csv`         | `--export-campaign-metrics-csv`     | Campaign performance metrics                                                                                |
| `adset-summary-metrics_<fromDate>_to_<toDate>.csv`    | `--export-adset-summary-metrics`    | Summary metrics for ad sets                                                                                 |
| `adset-detail-metrics_<datetime>.csv`                 | `--export-adset-detail-metrics`     | Detailed ad set metrics (all time, not filtered by date range)                                              |
| `placement-product-details_<datetime>.csv`            | `--export-placement-product-csv`    | Combined supplier, campaign, ad set, placement, and product details (all time, not filtered by date range)  |

See [csv_outputs.md](./csv_outputs.md) for full details on columns and sample data for each CSV output.

---

## Setup

1. **Clone the repository**
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure environment variables**
   - Copy `.env.example` to `.env` and fill in your credentials:
     ```env
     CLIENT_ID=your_client_id
     CLIENT_SECRET=your_client_secret
     PA_RM_END_POINT=https://api.example.com
     RETAILER_ID=your_retailer_id
     OUTPUT_DIR=output
     CONCURRENCY=5
     ```

---

## Usage

Run the CLI tool with Node.js:

```bash
npx ts-node report.ts [flags]
```

Or, after building:

```bash
npm run build
node dist/report.js [flags]
```

---

## CLI Flags

- See the CSV Outputs table above for which flag produces which file.
- See [csv_outputs.md](./csv_outputs.md) for details on each output.

| Flag                             | Description                                      |
|----------------------------------|-----------------------------------------------------------------------------------|
| `--export-suppliers-csv`         | Export basic supplier info to CSV                                                 |
| `--export-campaign-metrics-csv`  | Export campaign performance metrics to CSV                                        |
| `--export-adset-summary-metrics` | Export summary metrics for ad sets to CSV                                         |
| `--export-adset-detail-metrics`  | Export detailed ad set metrics to CSV                                             |
| `--export-placement-product-csv` | Export combined supplier, campaign, ad set, placement, and product details to CSV |
| `--all-csv`                      | Export all CSVs (suppliers, campaigns, ad sets)                                   |
| `--fromDate YYYY-MM-DD`          | Start date for metrics (default: yesterday)                                       |
| `--toDate YYYY-MM-DD`            | End date for metrics (default: yesterday)                                         |
| `--today`                        | Use today for both fromDate and toDate                                            |
| `--last-month`                   | Use last month as date range                                                      |
| `--month-to-date`                | Use month-to-date as date range                                                   |
| `--year-to-date`                 | Use year-to-date as date range                                                    |

**Examples:**

Export all data for last month:
```bash
npx ts-node report.ts --all-csv --last-month
```

Export campaign metrics for a custom date range:
```bash
npx ts-node report.ts --export-campaign-metrics-csv --fromDate 2025-05-01 --toDate 2025-05-31
```

---

## Output
- CSV files are saved in the directory specified by `OUTPUT_DIR` (default: `output/`).
- Filenames include the date range or datetime, as shown in the CSV Outputs table.
- Files are always overwritten if they exist.

---

## Docker Usage

You can run this tool in a containerized environment using Docker. See [DOCKER_README.md](./DOCKER_README.md) for full instructions, including how to set environment variables and run with docker-compose or a published image.

---

## Extensibility
- **Add new API endpoints**: Implement in `api/` and update `utils/endpoints.ts`.
- **Add new data exports**: Add logic in `services/dataLoader.ts` and `utils/csv.ts`.
- **Centralized types**: All shared types/interfaces are in `types/types.ts`.
- **Configuration**: Update `config.ts` for new settings.

---

## Project Structure

```
retail-media-reporting/
  api/         # API request modules
  services/    # Data loading and orchestration
  types/       # Shared TypeScript types
  utils/       # CLI, CSV, date, and API utilities
  config.ts    # Centralized configuration
  report.ts    # Main CLI entry point
```

---

## License
MIT 