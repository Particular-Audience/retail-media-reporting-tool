import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { getAccessToken, authenticate } from '../api/auth';

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Makes an authenticated API call with retry logic for timeouts and 5xx errors.
 * @param config Axios request configuration
 * @param retry Whether to retry once on 401 (default: true)
 * @param maxRetries Maximum number of retries for timeout/5xx errors (default: 3)
 * @returns Axios response promise
 */
export async function apiCall<T = any>(
  config: AxiosRequestConfig, 
  retry = true, 
  maxRetries = 3
): Promise<AxiosResponse<T>> {
  // Set default timeout if not specified
  if (!config.timeout) {
    config.timeout = 30000; // 30 seconds
  }

  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const token = await getAccessToken();
      config.headers = config.headers || {};
      config.headers['Authorization'] = `Bearer ${token}`;
      
      return await axios(config);
    } catch (err: any) {
      lastError = err;
      
      // Handle 401 errors (auth refresh)
      if (err.response && err.response.status === 401 && retry) {
        await authenticate();
        return apiCall<T>(config, false, maxRetries);
      }
      
      // Handle retryable errors (timeouts and 5xx server errors)
      const isTimeout = err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT' || err.message?.includes('timeout');
      const is5xxError = err.response && err.response.status >= 500;
      const isRetryable = isTimeout || is5xxError;
      
      if (isRetryable && attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt), 10000); // Exponential backoff, max 10s
        console.warn(`API call failed (attempt ${attempt + 1}/${maxRetries + 1}), retrying in ${delay}ms: ${err.message}`);
        await sleep(delay);
        continue;
      }
      
      // If not retryable or max retries reached, throw the error
      throw err;
    }
  }
  
  throw lastError;
} 