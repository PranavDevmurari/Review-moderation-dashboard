import axios, { AxiosError } from 'axios';
import type { ApiError, ApiErrorDetail } from '../types/apiTypes';

// Lets the request interceptor store when a request started
declare module 'axios' {
  interface InternalAxiosRequestConfig {
    metadata?: { startTime: number };
  }
}

interface ServerErrorBody {
  message?: string;
  statusCode?: number;
  details?: ApiErrorDetail[];
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api';

export const axiosClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const toApiError = (error: AxiosError<ServerErrorBody>): ApiError => {
  // The server answered with an error status (4xx / 5xx)
  if (error.response) {
    const { status, data } = error.response;
    return {
      statusCode: status,
      message: data?.message ?? `Request failed with status ${status}`,
      details: data?.details,
    };
  }

  if (error.code === AxiosError.ECONNABORTED || error.code === AxiosError.ETIMEDOUT) {
    return { message: 'The server took too long to respond. Please try again.' };
  }

  // The request was sent but no response came back (server down, CORS, no internet)
  if (error.request) {
    return { message: 'Cannot reach the server. Make sure the backend is running.' };
  }

  return { message: error.message || 'Something went wrong. Please try again.' };
};

// ---------- Request interceptor ----------
axiosClient.interceptors.request.use((config) => {
  config.metadata = { startTime: Date.now() };

  if (import.meta.env.DEV) {
    console.info(`[API] -> ${config.method?.toUpperCase()} ${config.url}`, config.params ?? '');
  }

  return config;
});

// ---------- Response interceptor ----------
axiosClient.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      const startTime = response.config.metadata?.startTime ?? Date.now();
      console.info(
        `[API] <- ${response.status} ${response.config.url} (${Date.now() - startTime} ms)`,
      );
    }
    return response;
  },
  (error: unknown) => {
    // Every failed request is rejected with the same simple ApiError shape
    const apiError: ApiError = axios.isAxiosError<ServerErrorBody>(error)
      ? toApiError(error)
      : { message: 'Something went wrong. Please try again.' };

    if (import.meta.env.DEV) {
      console.warn('[API] request failed:', apiError);
    }

    return Promise.reject(apiError);
  },
);
