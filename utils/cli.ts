import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

/**
 * Parses CLI arguments using yargs and returns the parsed result.
 * @param argv The process arguments array (e.g., process.argv)
 * @returns Parsed CLI arguments object
 */
export function parseArgs(argv: string[]) {
  return yargs(hideBin(argv))
    .option('export-suppliers-csv', { type: 'boolean', describe: 'Export basic supplier info' })
    .option('export-campaign-metrics-csv', { type: 'boolean', describe: 'Export campaign performance metrics' })
    .option('export-adset-summary-metrics', { type: 'boolean', describe: 'Export summary metrics for ad sets' })
    .option('export-adset-summary-daily', { type: 'boolean', describe: 'Export daily ad set summary metrics' })
    .option('export-adset-detail-metrics', { type: 'boolean', describe: 'Export detailed metrics for ad sets' })
    .option('export-adset-sku-level-metrics-csv', { type: 'boolean', describe: 'Export SKU-level ad set metrics' })
    .option('fromDate', { type: 'string', describe: 'Start date for metrics (YYYY-MM-DD)' })
    .option('toDate', { type: 'string', describe: 'End date for metrics (YYYY-MM-DD)' })
    .option('today', { type: 'boolean', describe: 'Use today for both fromDate and toDate' })
    .option('yesterday', { type: 'boolean', describe: 'Use yesterday for both fromDate and toDate' })
    .option('last-month', { type: 'boolean', describe: 'Use last month as date range' })
    .option('month-to-date', { type: 'boolean', describe: 'Use month-to-date as date range' })
    .option('year-to-date', { type: 'boolean', describe: 'Use year-to-date as date range' })
    .option('all-csv', { type: 'boolean', describe: 'Export all CSV reports (suppliers, campaigns, ad sets, SKU-level, and placement details)' })
    .option('export-placement-product-csv', { type: 'boolean', describe: 'Export combined supplier, campaign, ad set, placement, and product details to CSV' })
    .help()
    .argv;
} 