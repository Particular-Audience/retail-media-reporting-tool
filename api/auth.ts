import axios, { AxiosResponse } from 'axios';
import { config } from '../config';
import { endpoints } from '../utils/endpoints';

let accessToken: string | null = null;
let tokenExpiresAt = 0;

/**
 * Authenticates using client credentials and retrieves a new access token.
 * @returns The access token as a string
 */
export async function authenticate(): Promise<string> {
  const params = new URLSearchParams();
  params.append('client_id', config.CLIENT_ID);
  params.append('client_secret', config.CLIENT_SECRET);
  params.append('grant_type', 'client_credentials');

  const response: AxiosResponse<any> = await axios.post(endpoints.token(), params, {
    headers: { 'content-type': 'application/x-www-form-urlencoded' }
  });
  accessToken = response.data.access_token;
  tokenExpiresAt = Date.now() + (response.data.expires_in - 60) * 1000;
  return accessToken!;
}

/**
 * Returns a valid access token, refreshing it if expired or missing.
 * @returns The access token as a string
 */
export async function getAccessToken(): Promise<string> {
  if (!accessToken || Date.now() > tokenExpiresAt) {
    await authenticate();
  }
  return accessToken || '';
} 