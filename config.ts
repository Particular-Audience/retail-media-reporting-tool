/// <reference types="node" />

/**
 * Configuration interface for environment and runtime settings.
 */
export interface Config {
  CLIENT_ID: string;
  CLIENT_SECRET: string;
  PA_RM_END_POINT: string;
  RETAILER_ID: string;
  API_URL: string;
  OUTPUT_DIR: string;
  CONCURRENCY: number;
}

/**
 * Loaded configuration from environment variables and defaults.
 */
export const config: Config = {
  CLIENT_ID: process.env.CLIENT_ID || '',
  CLIENT_SECRET: process.env.CLIENT_SECRET || '',
  PA_RM_END_POINT: process.env.PA_RM_END_POINT || '',
  RETAILER_ID: process.env.RETAILER_ID || '',
  API_URL: process.env.PA_RM_END_POINT || '',
  OUTPUT_DIR: process.env.OUTPUT_DIR || 'output',
  CONCURRENCY: parseInt(process.env.CONCURRENCY || '5', 10),
}; 