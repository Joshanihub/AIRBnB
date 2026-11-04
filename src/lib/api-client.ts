import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { getEnvironmentConfig, logger } from '@/lib/environment';

export interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'CLIENT' | 'HOST' | 'ADMIN' | 'SUPER_ADMIN' | 'GATEKEEPER' | 'STAFF' | 'SUPPORT';
  profile_picture_url?: string;
  is_verified?: boolean;
  business_name?: string;
  business_phone?: string;
  bank_account_number?: string;
  payout_preference?: string;
  preferred_language?: string;
  preferred_currency?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
  refreshToken: string;
  accessToken: string;
}

class ApiClient {
  private client: AxiosInstance;
  private refreshToken: string | null = null;
  private isRefreshing: boolean = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  constructor() {
    const apiUrl = getEnvironmentConfig().apiUrl;
    
    this.client = axios.create({
      baseURL: apiUrl,
      withCredentials: true,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Monitor environment changes
    if (typeof window !== 'undefined') {
      let lastEnv = getEnvironmentConfig().mode;
      setInterval(() => {
        const currentEnv = getEnvironmentConfig().mode;
        if (currentEnv !== lastEnv) {
          logger.info(`Environment changed from ${lastEnv} to ${currentEnv}, updating API URL`);
          this.client.defaults.baseURL = getEnvironmentConfig().apiUrl;
          lastEnv = currentEnv;
        }
      }, 2000);

      // Load refresh token from localStorage on initialization
      this.refreshToken = localStorage.getItem('bnb_refresh_token');
    }

    // Request interceptor - inject JWT token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // Handle network errors
        if (!error.response && error.code === 'ERR_NETWORK') {
          logger.warn('API server at ' + this.client.defaults.baseURL + ' is currently unreachable.');
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('app-error', {
                detail: {
                  title: 'Connection Error',
                  message: 'Unable to reach the server. Please check your connection or try again later.',
                },
              })
            );
          }
        }

        // Handle 404 errors
        if (error.response?.status === 404 && typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('app-error', {
              detail: {
                title: 'Feature Unavailable',
                message: 'This feature is not yet available on the backend (Endpoint missing).',
              },
            })
          );
        }

        // Handle 403 errors - insufficient permissions
        if (error.response?.status === 403 && typeof window !== 'undefined') {
          const currentPath = window.location.pathname;
          if (currentPath.startsWith('/admin')) {
            this.clearAuth();
            window.location.href = '/login?redirect=' + encodeURIComponent(currentPath) + '&error=insufficient_permissions';
          }
        }

        // Handle 401 errors - try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry && this.refreshToken) {
          originalRequest._retry = true;

          if (this.isRefreshing) {
            // Wait for the refresh to complete
            return new Promise((resolve) => {
              this.refreshSubscribers.push((token: string) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                resolve(this.client(originalRequest));
              });
            });
          }

          this.isRefreshing = true;

          try {
            const { data } = await axios.post<AuthResponse>(
              `${this.client.defaults.baseURL}/api/v1/auth/refresh-token`,
              { refreshToken: this.refreshToken },
              { withCredentials: true }
            );

            const newAccessToken = data.accessToken || data.token;
            this.setAccessToken(newAccessToken);
            
            if (data.refreshToken) {
              this.setRefreshToken(data.refreshToken);
            }

            // Notify all subscribers
            this.refreshSubscribers.forEach((callback) => callback(newAccessToken));
            this.refreshSubscribers = [];

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }

            return this.client(originalRequest);
          } catch (refreshError) {
            logger.error('Token refresh failed:', refreshError);
            this.clearAuth();
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        // If 401 and no refresh token, clear auth and redirect
        if (error.response?.status === 401 && typeof window !== 'undefined') {
          this.clearAuth();
          window.location.href = '/login';
        }

        return Promise.reject(error);
      }
    );
  }

  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('bnb_token');
  }

  private setAccessToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('bnb_token', token);
    document.cookie = `bnb_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=lax`;
  }

  private setRefreshToken(token: string): void {
    if (typeof window === 'undefined') return;
    this.refreshToken = token;
    localStorage.setItem('bnb_refresh_token', token);
  }

  private clearAuth(): void {
    if (typeof window === 'undefined') return;
    
    this.refreshToken = null;
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_refresh_token');
    localStorage.removeItem('bnb_user');
    localStorage.removeItem('bnb_recognized_user');
    document.cookie = 'bnb_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }

  // Public auth methods
  public async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await this.client.post<AuthResponse>('/api/v1/auth/login', {
      email,
      password,
    });

    this.setAccessToken(data.accessToken || data.token);
    this.setRefreshToken(data.refreshToken);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('bnb_user', JSON.stringify(data.user));
    }

    return data;
  }

  public async signup(email: string, password: string, name?: string, role?: 'CLIENT' | 'HOST'): Promise<AuthResponse> {
    const { data } = await this.client.post<AuthResponse>('/api/v1/auth/signup', {
      email,
      password,
      name,
      role: role || 'CLIENT',
    });

    this.setAccessToken(data.accessToken || data.token);
    this.setRefreshToken(data.refreshToken);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('bnb_user', JSON.stringify(data.user));
    }

    return data;
  }

  public async logout(): Promise<void> {
    try {
      await this.client.post('/api/v1/auth/logout');
    } catch (error) {
      logger.error('Logout error:', error);
    } finally {
      this.clearAuth();
    }
  }

  public async getCurrentUser(): Promise<User> {
    const { data } = await this.client.get<User>('/api/v1/auth/me');
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('bnb_user', JSON.stringify(data));
    }
    
    return data;
  }

  public async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/api/v1/auth/forgot-password', {
      email,
    });
    return data;
  }

  public async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/api/v1/auth/reset-password', {
      token,
      newPassword,
    });
    return data;
  }

  public async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/api/v1/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return data;
  }

  public clearAllAuthStorage(): void {
    if (typeof window === 'undefined') return;
    
    this.clearAuth();
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
  }

  // Generic HTTP methods
  public get<T = any>(url: string, config?: AxiosRequestConfig): Promise<{ data: T }> {
    return this.client.get<T>(url, config);
  }

  public post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<{ data: T }> {
    return this.client.post<T>(url, data, config);
  }

  public put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<{ data: T }> {
    return this.client.put<T>(url, data, config);
  }

  public patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<{ data: T }> {
    return this.client.patch<T>(url, data, config);
  }

  public delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<{ data: T }> {
    return this.client.delete<T>(url, config);
  }

  public get defaults() {
    return this.client.defaults;
  }

  public get interceptors() {
    return this.client.interceptors;
  }
}

// Export singleton instance
const apiClient = new ApiClient();
export default apiClient;
