/**
 * Backend API Client
 * Replaces Supabase SDK with direct backend API calls
 * Handles JWT authentication, token refresh, and error handling
 */

'use client';

import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Token storage keys
const TOKEN_KEY = 'hearth_access_token';
const REFRESH_TOKEN_KEY = 'hearth_refresh_token';
const USER_KEY = 'hearth_user';

// Types
export interface User {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  name?: string; // Computed full name
  phone?: string;
  phone_number?: string; // Alternative field name
  business_phone?: string;
  profile_picture_url?: string;
  avatar_url?: string; // Alternative field name
  is_verified?: boolean;
  preferred_language?: string;
  preferred_currency?: string;
  business_name?: string;
  bank_account_number?: string;
  payout_preference?: string;
  role: 'CLIENT' | 'HOST' | 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

/**
 * API Client Class
 */
class BackendAPIClient {
  private axiosInstance: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor - add JWT token
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // If 401 and we haven't retried yet, try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshAccessToken();
            if (newToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.axiosInstance(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, clear auth and redirect to login
            this.clearAuth();
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * Token Management
   */
  public getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  private getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  private setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  private clearAuth(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  /**
   * Refresh access token using refresh token
   */
  private async refreshAccessToken(): Promise<string | null> {
    // Prevent multiple simultaneous refresh requests
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post<AuthResponse>(
          `${API_BASE_URL}/auth/refresh`,
          { refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data;
        this.setTokens(accessToken, newRefreshToken);
        return accessToken;
      } catch (error) {
        this.clearAuth();
        throw error;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  /**
   * Error Handling
   */
  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      // Server responded with error
      const data = error.response.data as any;
      return {
        message: data.message || error.message,
        status: error.response.status,
        code: data.code || 'SERVER_ERROR',
      };
    } else if (error.request) {
      // Request made but no response
      return {
        message: 'No response from server',
        status: 0,
        code: 'NETWORK_ERROR',
      };
    } else {
      // Error setting up request
      return {
        message: error.message,
        status: 0,
        code: 'REQUEST_ERROR',
      };
    }
  }

  /**
   * Authentication Methods
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.axiosInstance.post<AuthResponse>('/auth/login', {
      email,
      password,
    });

    const { accessToken, refreshToken, user } = response.data;
    this.setTokens(accessToken, refreshToken);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    return response.data;
  }

  async signup(email: string, password: string, username?: string): Promise<AuthResponse> {
    const response = await this.axiosInstance.post<AuthResponse>('/auth/signup', {
      email,
      password,
      username,
    });

    const { accessToken, refreshToken, user } = response.data;
    this.setTokens(accessToken, refreshToken);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.axiosInstance.post('/auth/logout');
    } finally {
      this.clearAuth();
    }
  }

  async forgotPassword(email: string): Promise<void> {
    await this.axiosInstance.post('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, newPassword: string, confirmPassword: string): Promise<void> {
    await this.axiosInstance.post('/auth/reset-password', { token, newPassword, confirmPassword });
  }

  async googleLogin(idToken: string, accessToken?: string): Promise<AuthResponse> {
    const response = await this.axiosInstance.post<AuthResponse>('/api/v1/oauth/google', {
      idToken,
      accessToken,
    });

    const { accessToken: jwtToken, refreshToken, user } = response.data;
    this.setTokens(jwtToken, refreshToken);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    return response.data;
  }

  /**
   * User Methods
   */
  async getCurrentUser(): Promise<User | null> {
    if (!this.getAccessToken()) {
      return null;
    }

    try {
      const response = await this.axiosInstance.get<User>('/api/users/me');

      if (typeof window !== 'undefined') {
        localStorage.setItem(USER_KEY, JSON.stringify(response.data));
      }

      return response.data;
    } catch (error) {
      return null;
    }
  }

  getCachedUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userJson = localStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  }

  async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await this.axiosInstance.patch<User>('/api/users/me', updates);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(response.data));
    }

    return response.data;
  }

  /**
   * Session Management
   */
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  getSession(): { user: User | null; accessToken: string | null } {
    return {
      user: this.getCachedUser(),
      accessToken: this.getAccessToken(),
    };
  }

  /**
   * Generic API Methods
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.post<T>(url, data, config);
    return response.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.patch<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.delete<T>(url, config);
    return response.data;
  }
}

// Export singleton instance
export const apiClient = new BackendAPIClient();

// Export class for testing
export default BackendAPIClient;
