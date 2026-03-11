'use client';

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { queryClient } from './query-client';
import { getEnvironmentConfig, logger } from './environment';
import { ApiResponse, ApiError } from '@/types/shared-types';

// Enhanced error class for better error handling
export class APIError extends Error {
  public status: number;
  public code: string;
  public details: any;

  constructor(message: string, status: number, code: string, details?: any) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Request/Response types for better type safety
export interface APIRequestConfig extends AxiosRequestConfig {
  skipAuth?: boolean;
  skipErrorHandler?: boolean;
  cacheKey?: string[];
  cacheTime?: number;
}

// Unified API Client class
class UnifiedAPIClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    const envConfig = getEnvironmentConfig();
    this.baseURL = envConfig.apiUrl;
    
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 15000, // Increased timeout for better reliability
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config: any) => {
        // Add auth token
        if (!config.skipAuth) {
          const token = this.getAuthToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }

        // Add request ID for tracking
        config.headers['X-Request-ID'] = this.generateRequestId();
        
        // Log request in development
        logger.debug('API Request', {
          method: config.method?.toUpperCase(),
          url: config.url,
          baseURL: config.baseURL,
        });

        return config;
      },
      (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        // Log response in development
        logger.debug('API Response', {
          status: response.status,
          url: response.config.url,
        });

        return response;
      },
      async (error) => {
        const originalRequest = error.config;

        // Skip error handling if explicitly requested
        if (originalRequest?.skipErrorHandler) {
          return Promise.reject(error);
        }

        // Handle different error types
        if (!error.response) {
          // Network error
          if (error.code === 'ERR_NETWORK') {
            console.warn('🌐 Network Error: Unable to connect to API server');
            throw new APIError(
              'Network connection failed. Please check your internet connection.',
              0,
              'NETWORK_ERROR'
            );
          }
          throw error;
        }

        const { status, data } = error.response;

        // Handle 401 Unauthorized - Token refresh logic
        if (status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshToken();
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, clear auth and redirect to login
            this.clearAuth();
            if (typeof window !== 'undefined') {
              window.location.href = '/login?reason=token_expired';
            }
            throw new APIError(
              'Session expired. Please log in again.',
              401,
              'SESSION_EXPIRED'
            );
          }
        }

        // Handle 403 Forbidden
        if (status === 403) {
          console.warn('🔒 Access Forbidden: Insufficient permissions');
          throw new APIError(
            data?.message || 'You do not have permission to access this resource.',
            403,
            'INSUFFICIENT_PERMISSIONS'
          );
        }

        // Handle 429 Rate Limit
        if (status === 429) {
          const retryAfter = error.response.headers['retry-after'];
          throw new APIError(
            `Too many requests. Please try again in ${retryAfter || 'a few'} seconds.`,
            429,
            'RATE_LIMIT_EXCEEDED'
          );
        }

        // Handle 5xx Server Errors
        if (status >= 500) {
          throw new APIError(
            'Server error. Please try again later.',
            status,
            'SERVER_ERROR'
          );
        }

        // Handle other errors
        throw new APIError(
          data?.message || 'An unexpected error occurred.',
          status,
          data?.code || 'UNKNOWN_ERROR',
          data?.details
        );
      }
    );
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    
    // Try admin token first for admin routes, then regular token
    const isAdminRoute = window.location.pathname.startsWith('/admin') || 
                        window.location.pathname.startsWith('/super-admin');
    
    if (isAdminRoute) {
      return localStorage.getItem('admin_token') || localStorage.getItem('bnb_token');
    }
    
    return localStorage.getItem('bnb_token');
  }

  private async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = localStorage.getItem('bnb_refresh_token');
      if (!refreshToken) return null;

      const response = await axios.post(
        `${this.baseURL}/auth/refresh-token`,
        { refreshToken },
        { withCredentials: true }
      );

      const { accessToken } = response.data;
      localStorage.setItem('bnb_token', accessToken);
      
      return accessToken;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return null;
    }
  }

  private clearAuth(): void {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_refresh_token');
    localStorage.removeItem('bnb_user');
    localStorage.removeItem('admin_token');
    
    // Clear related query cache
    queryClient.invalidateQueries({ queryKey: ['auth'] });
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // HTTP Methods with proper typing
  async get<T = any>(url: string, config?: APIRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.get<T>(url, config);
    return this.formatResponse(response);
  }

  async post<T = any>(url: string, data?: any, config?: APIRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.post<T>(url, data, config);
    return this.formatResponse(response);
  }

  async put<T = any>(url: string, data?: any, config?: APIRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<T>(url, data, config);
    return this.formatResponse(response);
  }

  async patch<T = any>(url: string, data?: any, config?: APIRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.patch<T>(url, data, config);
    return this.formatResponse(response);
  }

  async delete<T = any>(url: string, config?: APIRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<T>(url, config);
    return this.formatResponse(response);
  }

  private formatResponse<T>(response: AxiosResponse<T>): ApiResponse<T> {
    return {
      success: response.status >= 200 && response.status < 300,
      data: response.data,
      message: (response.data as any)?.message,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: response.headers['x-request-id'] || this.generateRequestId(),
      },
    };
  }

  // Utility methods
  setBaseURL(baseURL: string): void {
    this.baseURL = baseURL;
    this.client.defaults.baseURL = baseURL;
  }

  getBaseURL(): string {
    return this.baseURL;
  }

  // Cancel token for request cancellation
  createCancelToken() {
    return axios.CancelToken.source();
  }

  isCancel(error: any): boolean {
    return axios.isCancel(error);
  }
}

// Create and export singleton instance
export const apiClient = new UnifiedAPIClient();

// Export types and utilities
export type { ApiResponse, ApiError } from '@/types/shared-types';

export default apiClient;
