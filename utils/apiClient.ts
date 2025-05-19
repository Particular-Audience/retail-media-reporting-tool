import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { getAccessToken, authenticate } from '../api/auth';

/**
 * Makes an authenticated API call, automatically handling token refresh on 401 errors.
 * @param config Axios request configuration
 * @param retry Whether to retry once on 401 (default: true)
 * @returns Axios response promise
 */
export async function apiCall<T = any>(config: AxiosRequestConfig, retry = true): Promise<AxiosResponse<T>> {
  try {
    const token = await getAccessToken();
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
    return await axios(config);
  } catch (err: any) {
    if (err.response && err.response.status === 401 && retry) {
      await authenticate();
      return apiCall<T>(config, false);
    }
    throw err;
  }
} 