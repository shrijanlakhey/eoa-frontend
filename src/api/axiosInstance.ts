import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_ROUTES, BASE_URL } from "./endpoints";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "../auth/tokenStorage";
import type { AuthResponse } from "../types/api";
import { authEvents } from "../auth/authEvents";

declare module "axios" {
  interface AxiosRequestConfig {
    _retry?: boolean;
    skipAuthRefresh?: boolean;
  }
}

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 20_000, // 20 seconds
});

let refreshPromise: Promise<AuthResponse> | null = null;

export function refreshSession(): Promise<AuthResponse> {
  refreshPromise ??= axiosInstance
    .post<AuthResponse>(API_ROUTES.auth.refresh, null, {
      skipAuthRefresh: true,
    })
    .then(({ data }) => {
      setAccessToken(data.token);
      return data;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

function isAuthEndpoint(url?: string): boolean {
  return (
    !!url &&
    (url.includes(API_ROUTES.auth.login) ||
      url.includes(API_ROUTES.auth.register) ||
      url.includes(API_ROUTES.auth.refresh))
  );
}
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.skipAuthRefresh ||
      isAuthEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const { token } = await refreshSession();
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      authEvents.emitExpired();
      return Promise.reject(refreshError);
    }
  },
);

export default axiosInstance;
