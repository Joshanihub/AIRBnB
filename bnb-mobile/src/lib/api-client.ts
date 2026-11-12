/**
 * Hearth Mobile API Client
 * Central HTTP client for all backend API calls with JWT authentication
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// API Configuration
const getApiBaseUrl = (): string => {
  const configuredUrl =
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_API_BASE_URL;

  if (configuredUrl) {
    // Android emulator localhost redirect
    return Platform.OS === 'android' && configuredUrl.includes('://localhost')
      ? configuredUrl.replace('://localhost', '://10.0.2.2')
      : configuredUrl;
  }

  // Development fallback
  if (__DEV__) {
    return Platform.OS === 'android'
      ? 'http://10.0.2.2:5000/api/v1'
      : 'http://localhost:5000/api/v1';
  }

  // Production fallback
  return 'https://api.hearth.app/api/v1';
};

// Token storage keys
const TOKEN_KEY = 'hearth_jwt_token';
const REFRESH_TOKEN_KEY = 'hearth_refresh_token';

/**
 * Token Management
 */
export const tokenStorage = {
  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to get token from SecureStore:', error);
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to save token to SecureStore:', error);
      throw error;
    }
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to get refresh token from SecureStore:', error);
      return null;
    }
  },

  async setRefreshToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to save refresh token to SecureStore:', error);
      throw error;
    }
  },

  async clearTokens(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to clear tokens from SecureStore:', error);
    }
  },
};

/**
 * API Response Types
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
}

/**
 * Create and configure axios instance
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

/**
 * Request interceptor to inject JWT token
 */
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await tokenStorage.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      // Identify this as a mobile client for proper token delivery
      config.headers['X-Platform'] = Platform.OS;
      config.headers['X-App-Version'] = '1.0.0';
      config.headers['User-Agent'] = `Hearth-Mobile/${Platform.OS}`;
    } catch (error) {
      console.warn('Error adding auth header:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor for token refresh and error handling
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized - attempt token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await tokenStorage.getRefreshToken();
        if (refreshToken) {
          const response = await axios.post(
            `${getApiBaseUrl()}/auth/refresh-token`,
            { refreshToken }
          );

          if (response.data.success && response.data.data?.accessToken) {
            const newToken = response.data.data.accessToken;
            await tokenStorage.setToken(newToken);

            if (response.data.data.refreshToken) {
              await tokenStorage.setRefreshToken(response.data.data.refreshToken);
            }

            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        console.warn('Token refresh failed:', refreshError);
        await tokenStorage.clearTokens();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Generic API request wrapper with error handling
 */
export async function apiRequest<T = any>(
  config: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  try {
    const response: AxiosResponse<ApiResponse<T>> = await apiClient.request(config);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error) && error.response) {
      return error.response.data as ApiResponse<T>;
    }
    return {
      success: false,
      error: error.message || 'An unexpected error occurred',
      code: 'NETWORK_ERROR',
    };
  }
}

export default apiClient;
