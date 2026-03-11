/**
 * BNB Mobile API Service
 * Production-ready API client for mobile app
 */

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API Configuration
const getApiBaseUrl = () => {
  // For development, use local backend
  if (__DEV__) {
    return 'http://localhost:5000/api/v1';
  }
  
  try {
    const Constants = require('expo-constants').default;
    return Constants.expoConfig?.extra?.apiBaseUrl || 'https://your-backend.railway.app/api/v1';
  } catch {
    return 'https://your-backend.railway.app/api/v1';
  }
};

// Create axios instance
const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor for auth
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      config.headers['X-Platform'] = Platform.OS;
      config.headers['X-App-Version'] = '1.0.0';
    } catch (error) {
      console.log('Error adding auth header:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(
            `${getApiBaseUrl()}/auth/refresh-token`,
            { refreshToken },
            { headers: { 'Content-Type': 'application/json' } }
          );

          const { accessToken } = response.data;
          await AsyncStorage.setItem('authToken', accessToken);
          
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
      }
    }

    return Promise.reject(error);
  }
);

// =============================================================================
// AUTH API
// =============================================================================
export const authAPI = {
  requestOTP: (phone) => api.post('/auth/phone/request-otp', { phone }),
  verifyOTP: (phone, otp) => api.post('/auth/phone/verify', { phone, otp }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  googleLogin: (idToken) => api.post('/auth/google/login', { id_token: idToken }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
};

// =============================================================================
// ROOMS API
// =============================================================================
export const roomsAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  search: (params) => api.get('/rooms/search', { params }),
  getFeatured: () => api.get('/rooms/featured'),
  getByHost: (hostId) => api.get(`/rooms/host/${hostId}`),
  checkAvailability: (roomId, checkIn, checkOut) =>
    api.get(`/rooms/${roomId}/availability`, { params: { checkIn, checkOut } }),
  getReviews: (roomId) => api.get(`/rooms/${roomId}/reviews`),
};

// =============================================================================
// BOOKINGS API
// =============================================================================
export const bookingsAPI = {
  getAll: () => api.get('/bookings'),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  getItinerary: (id) => api.get(`/bookings/${id}/itinerary`),
};

// =============================================================================
// PAYMENTS API
// =============================================================================
export const paymentsAPI = {
  initiateMpesa: (phone, amount, bookingId) =>
    api.post('/payments/mpesa/stk-push', { phone, amount, bookingId }),
  checkMpesaStatus: (checkoutRequestId) =>
    api.get(`/payments/mpesa/status/${checkoutRequestId}`),
  getPaymentMethods: () => api.get('/payments/methods'),
};

// =============================================================================
// FAVORITES API
// =============================================================================
export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  add: (roomId) => api.post('/favorites', { roomId }),
  remove: (roomId) => api.delete(`/favorites/${roomId}`),
  check: (roomId) => api.get(`/favorites/check/${roomId}`),
};

// =============================================================================
// REVIEWS API
// =============================================================================
export const reviewsAPI = {
  create: (data) => api.post('/reviews', data),
  getByRoom: (roomId) => api.get(`/reviews/room/${roomId}`),
  getByUser: () => api.get('/reviews/user'),
};

// =============================================================================
// NOTIFICATIONS API
// =============================================================================
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// =============================================================================
// HOST API
// =============================================================================
export const hostAPI = {
  getDashboardStats: () => api.get('/host/dashboard-stats'),
  getProperties: () => api.get('/host/properties'),
  createProperty: (data) => api.post('/host/properties', data),
  updateProperty: (id, data) => api.put(`/host/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/host/properties/${id}`),
  getPropertyBookings: (propertyId) => api.get(`/host/properties/${propertyId}/bookings`),
  getEarnings: () => api.get('/host/earnings'),
};

// =============================================================================
// SEARCH API
// =============================================================================
export const searchAPI = {
  search: (params) => api.get('/search', { params }),
  getFilters: () => api.get('/search/filters'),
  getSuggestions: (query) => api.get('/search/suggestions', { params: { query } }),
};

// =============================================================================
// EXPERIENCES API
// =============================================================================
export const experiencesAPI = {
  getAll: (params) => api.get('/experiences', { params }),
  getById: (id) => api.get(`/experiences/${id}`),
  getFeatured: () => api.get('/experiences/featured'),
};

// =============================================================================
// WEATHER API
// =============================================================================
export const weatherAPI = {
  getCurrent: (lat, lon) => api.get('/weather/current', { params: { lat, lon } }),
  getForecast: (lat, lon) => api.get('/weather/forecast', { params: { lat, lon } }),
};

// =============================================================================
// CURRENCY API
// =============================================================================
export const currencyAPI = {
  getRates: () => api.get('/currency/rates'),
  convert: (amount, from, to) => api.get('/currency/convert', { params: { amount, from, to } }),
};

// =============================================================================
// SUBSCRIPTION API
// =============================================================================
export const subscriptionAPI = {
  getPlans: () => api.get('/subscriptions/plans'),
  getCurrent: () => api.get('/subscriptions/current'),
  subscribe: (planId) => api.post('/subscriptions', { planId }),
  cancel: () => api.put('/subscriptions/cancel'),
};

// Helper function to set auth tokens
export const setAuthTokens = async (token, refreshToken, user) => {
  await AsyncStorage.multiSet([
    ['authToken', token],
    ['refreshToken', refreshToken],
    ['user', JSON.stringify(user)],
  ]);
};

// Helper function to clear auth tokens
export const clearAuthTokens = async () => {
  await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
};

// Helper function to get stored user
export const getStoredUser = async () => {
  try {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export default api;