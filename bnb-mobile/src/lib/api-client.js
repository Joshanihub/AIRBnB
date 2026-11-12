/**
 * Mobile Backend API Client
 * Replaces Supabase SDK with direct backend API calls
 * Handles JWT authentication, token refresh, and secure storage
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API Configuration - Platform-aware URLs
const getApiBaseUrl = () => {
  if (__DEV__) {
    // Development mode
    if (Platform.OS === 'android') {
      // Android emulator needs special host
      return 'http://10.0.2.2:5000/api/v1';
    } else if (Platform.OS === 'ios') {
      // iOS simulator can use localhost
      return 'http://localhost:5000/api/v1';
    } else {
      // Web
      return 'http://localhost:5000/api/v1';
    }
  }
  
  // Production - use environment variable or default
  return process.env.EXPO_PUBLIC_API_URL || process.env.EXPO_PUBLIC_API_BASE_URL || 'https://hearth-api.onrender.com/api/v1';
};

const API_BASE_URL = getApiBaseUrl();

// Storage keys
const TOKEN_KEY = 'hearth_access_token';
const REFRESH_TOKEN_KEY = 'hearth_refresh_token';
const USER_KEY = 'hearth_user';

/**
 * Secure Token Storage
 */
class TokenStorage {
  static async setAccessToken(token) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }

  static async getAccessToken() {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  }

  static async setRefreshToken(token) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  }

  static async getRefreshToken() {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  }

  static async setUser(user) {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  static async getUser() {
    const userJson = await AsyncStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  }

  static async clearAll() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  }
}

/**
 * Backend API Client
 */
class BackendAPIClient {
  constructor() {
    this.refreshPromise = null;
    
    // Create axios instance
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        const token = await TokenStorage.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // If 401 and haven't retried, refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshAccessToken();
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, clear auth
            await this.clearAuth();
            throw refreshError;
          }
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken() {
    // Prevent multiple simultaneous refresh requests
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshToken = await TokenStorage.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${API_BASE_URL}/auth/mobile/refresh-token`, {
          refreshToken,
          mobile_client: true,
        });

        const { accessToken, token, refreshToken: newRefreshToken } = response.data;
        // Backend may return accessToken or token field
        const actualAccessToken = accessToken || token;
        
        await TokenStorage.setAccessToken(actualAccessToken);
        if (newRefreshToken) {
          await TokenStorage.setRefreshToken(newRefreshToken);
        }
        
        return actualAccessToken;
      } catch (error) {
        await this.clearAuth();
        throw error;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  /**
   * Error handling
   */
  handleError(error) {
    if (error.response) {
      return {
        message: error.response.data?.message || error.message,
        status: error.response.status,
        code: error.response.data?.code || 'SERVER_ERROR',
      };
    } else if (error.request) {
      return {
        message: 'No response from server',
        status: 0,
        code: 'NETWORK_ERROR',
      };
    } else {
      return {
        message: error.message,
        status: 0,
        code: 'REQUEST_ERROR',
      };
    }
  }

  /**
   * Clear authentication
   */
  async clearAuth() {
    await TokenStorage.clearAll();
  }

  /**
   * Authentication Methods
   */
  async login(email, password) {
    const response = await this.client.post('/auth/mobile/login', {
      email,
      password,
      mobile_client: true, // Flag to receive refresh token in JSON response
    });

    const { accessToken, refreshToken, token, user } = response.data;
    // Backend may return accessToken or token field
    const actualAccessToken = accessToken || token;
    
    await TokenStorage.setAccessToken(actualAccessToken);
    await TokenStorage.setRefreshToken(refreshToken);
    await TokenStorage.setUser(user);

    return response.data;
  }

  async signup(email, password, username) {
    const response = await this.client.post('/auth/mobile/signup', {
      email,
      password,
      name: username, // Backend expects 'name', not 'username'
      mobile_client: true, // Flag to receive refresh token in JSON response
    });

    const { accessToken, refreshToken, token, user } = response.data;
    // Backend may return accessToken or token field
    const actualAccessToken = accessToken || token;
    
    await TokenStorage.setAccessToken(actualAccessToken);
    await TokenStorage.setRefreshToken(refreshToken);
    await TokenStorage.setUser(user);

    return response.data;
  }

  async logout() {
    try {
      await this.client.post('/auth/mobile/logout');
    } finally {
      await this.clearAuth();
    }
  }

  async forgotPassword(email) {
    await this.client.post('/auth/forgot-password', { email });
  }

  async resetPassword(token, newPassword) {
    await this.client.post('/auth/reset-password', { token, newPassword });
  }

  /**
   * User Methods
   */
  async getCurrentUser() {
    const token = await TokenStorage.getAccessToken();
    if (!token) {
      return null;
    }

    try {
      const response = await this.client.get('/api/users/me');
      await TokenStorage.setUser(response.data);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  async getCachedUser() {
    return await TokenStorage.getUser();
  }

  async updateProfile(updates) {
    const response = await this.client.patch('/api/users/me', updates);
    await TokenStorage.setUser(response.data);
    return response.data;
  }

  /**
   * Session Management
   */
  async isAuthenticated() {
    const token = await TokenStorage.getAccessToken();
    return !!token;
  }

  async getSession() {
    const user = await TokenStorage.getUser();
    const accessToken = await TokenStorage.getAccessToken();
    return { user, accessToken };
  }

  /**
   * Generic API Methods
   */
  async get(url, config) {
    const response = await this.client.get(url, config);
    return response.data;
  }

  async post(url, data, config) {
    const response = await this.client.post(url, data, config);
    return response.data;
  }

  async patch(url, data, config) {
    const response = await this.client.patch(url, data, config);
    return response.data;
  }

  async put(url, data, config) {
    const response = await this.client.put(url, data, config);
    return response.data;
  }

  async delete(url, config) {
    const response = await this.client.delete(url, config);
    return response.data;
  }
}

// Export singleton instance
export const apiClient = new BackendAPIClient();
export default apiClient;
