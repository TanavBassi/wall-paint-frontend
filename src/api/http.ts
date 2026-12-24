import axios, { isCancel, type AxiosRequestConfig } from 'axios';
import { API_URL } from '../config/env';
import { toApiError } from './error';
import { clearToken, getToken } from './token';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** True for calls that work without logging in. They are sent without the token. */
    isPublic?: boolean;
  }
}

/** The one Axios instance of the website. Its address comes from the .env files. */
export const http = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 20_000,
});

// Before every call: add the login token, unless the call is public.
http.interceptors.request.use((config) => {
  const token = getToken();
  if (token && !config.isPublic)
    config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

// After every call: turn a failure into a clear message, and log out when the token is no longer valid.
http.interceptors.response.use(undefined, async (error: unknown) => {
  if (isCancel(error)) throw error;
  const apiError = await toApiError(error);
  if (apiError.status === 401 && axios.isAxiosError(error)) {
    const sent = error.config?.headers.get('Authorization');
    // A late answer to an old token must not log out somebody who has just logged in.
    if (sent && sent === `Bearer ${getToken()}`) clearToken();
  }
  throw apiError;
});

/** Makes a call and gives back only the data. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  return (await http.request<T>(config)).data;
}
