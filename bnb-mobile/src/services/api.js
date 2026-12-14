/**
 * BNB Mobile API Service
 * Complete rewrite to use backend API instead of Supabase
 * All 30+ API endpoints now call the Express backend
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../lib/api-client';
import { authService, tokenStorage } from '../lib/auth';

// =============================================================================
// RESPONSE HELPERS
// =============================================================================
const toResponse = (data) => ({ data });

const handleApiCall = async (apiPromise) => {
  try {
    const response = await apiPromise;
    if (response.data?.success !== false) {
      return toResponse(response.data?.data || response.data);
    }
    throw new Error(response.data?.error || 'API call failed');
  } catch (error) {
    if (error.response?.data) {
      throw new Error(error.response.data.error || error.response.data.message || 'API error');
    }
    throw error;
  }
};

// =============================================================================
// AUTH API
// =============================================================================
export const authAPI = {
  requestOTP: (phone) => authService.requestPhoneOtp(phone),
  verifyOTP: (phone, token) => authService.verifyPhoneOtp(phone, token),
  login: (email, password) => authService.login({ email, password }),
  register: (data) => authService.signup(data),
  googleLogin: (idToken) => authService.googleAuth({ idToken }),
  forgotPassword: (email) => authService.forgotPassword(email),
  resetPassword: (token, password, confirmPassword) => authService.resetPassword(token, password, confirmPassword),
  logout: () => authService.logout(),
  getProfile: () => authService.getProfile(),
  updateProfile: (profileData) => authService.updateProfile(profileData),
};

// =============================================================================
// ROOMS API
// =============================================================================
export const roomsAPI = {
  getAll: async (params = {}) => {
    return handleApiCall(apiClient.get('/rooms/search', { params }));
  },
  
  getById: async (id) => {
    return handleApiCall(apiClient.get(`/rooms/${id}`));
  },
  
  search: async (params) => {
    return roomsAPI.getAll(params);
  },
  
  getFeatured: async () => {
    return handleApiCall(apiClient.get('/rooms/featured'));
  },
  
  getByHost: async (hostId) => {
    return handleApiCall(apiClient.get('/rooms/host/my-rooms'));
  },
  
  checkAvailability: async (roomId, checkIn, checkOut) => {
    return handleApiCall(
      apiClient.get('/bookings/check-availability', {
        params: { roomId, checkIn, checkOut }
      })
    );
  },
  
  getReviews: (roomId) => reviewsAPI.getByRoom(roomId),
};

// =============================================================================
// BOOKINGS API
// =============================================================================
export const bookingsAPI = {
  getAll: async () => {
    return handleApiCall(apiClient.get('/bookings/my'));
  },
  
  getById: async (id) => {
    return handleApiCall(apiClient.get(`/bookings/${id}`));
  },
  
  create: async (bookingData) => {
    return handleApiCall(apiClient.post('/bookings', bookingData));
  },
  
  cancel: async (id) => {
    return handleApiCall(apiClient.delete(`/bookings/${id}`));
  },
  
  update: async (id, bookingData) => {
    return handleApiCall(
      apiClient.patch(`/bookings/${id}/status`, bookingData)
    );
  },
  
  getItinerary: (id) => bookingsAPI.getById(id),
};

// =============================================================================
// PAYMENTS API
// =============================================================================
export const paymentsAPI = {
  initiateMpesa: async (phone, amount, bookingId) => {
    return handleApiCall(
      apiClient.post('/payments/mpesa/stk-push', { phone, amount, bookingId })
    );
  },
  
  checkMpesaStatus: async (checkoutRequestId) => {
    return handleApiCall(
      apiClient.get(`/payments/mpesa/status/${checkoutRequestId}`)
    );
  },
  
  getPaymentMethods: async () => {
    return handleApiCall(apiClient.get('/payments/methods'));
  },
};

// =============================================================================
// FAVORITES API
// =============================================================================
export const favoritesAPI = {
  getAll: async () => {
    return handleApiCall(apiClient.get('/favorites'));
  },
  
  add: async (roomId) => {
    return handleApiCall(
      apiClient.post('/favorites', { type: 'room', itemId: roomId })
    );
  },
  
  remove: async (roomId) => {
    return handleApiCall(apiClient.delete(`/favorites/room/${roomId}`));
  },
  
  check: async (roomId) => {
    try {
      const result = await favoritesAPI.getAll();
      const favorites = result.data || [];
      const saved = favorites.some(
        fav => fav.item_id === roomId && fav.type === 'room'
      );
      return toResponse({ saved });
    } catch (error) {
      return toResponse({ saved: false });
    }
  },
};

// =============================================================================
// REVIEWS API
// =============================================================================
export const reviewsAPI = {
  create: async (reviewData) => {
    return handleApiCall(apiClient.post('/reviews', reviewData));
  },
  
  getByRoom: async (roomId) => {
    return handleApiCall(apiClient.get(`/reviews/rooms/${roomId}`));
  },
  
  getByUser: async () => {
    const profile = await authService.getProfile();
    if (!profile.success || !profile.data) {
      throw new Error('User not authenticated');
    }
    return handleApiCall(apiClient.get(`/reviews/users/${profile.data.id}`));
  },
};

// =============================================================================
// NOTIFICATIONS API
// =============================================================================
export const notificationsAPI = {
  getAll: async () => {
    return handleApiCall(apiClient.get('/notifications'));
  },
  
  markAsRead: async (id) => {
    return handleApiCall(apiClient.patch(`/notifications/${id}/read`));
  },
  
  markAllAsRead: async () => {
    return handleApiCall(apiClient.patch('/notifications/read-all'));
  },
};

// =============================================================================
// HOST API
// =============================================================================
export const hostAPI = {
  getDashboardStats: async () => {
    return handleApiCall(apiClient.get('/host/earnings'));
  },
  
  getProperties: async () => {
    return handleApiCall(apiClient.get('/rooms/host/my-rooms'));
  },
  
  createProperty: async (propertyData) => {
    return handleApiCall(apiClient.post('/rooms', propertyData));
  },
  
  updateProperty: async (id, propertyData) => {
    return handleApiCall(apiClient.patch(`/rooms/${id}`, propertyData));
  },
  
  deleteProperty: async (id) => {
    return handleApiCall(apiClient.delete(`/rooms/${id}`));
  },
  
  publishProperty: async (id) => {
    return handleApiCall(apiClient.post(`/rooms/${id}/publish`));
  },
  
  unpublishProperty: async (id) => {
    return handleApiCall(apiClient.post(`/rooms/${id}/unpublish`));
  },
  
  getPropertyBookings: async (propertyId) => {
    return handleApiCall(apiClient.get('/bookings/host'));
  },
  
  getEarnings: async () => {
    return handleApiCall(apiClient.get('/host/earnings'));
  },
};

// =============================================================================
// SEARCH API
// =============================================================================
export const searchAPI = {
  search: (params) => roomsAPI.getAll(params),
  
  getFilters: async () => toResponse({}),
  
  getSuggestions: async (query) => {
    return handleApiCall(
      apiClient.get('/rooms/search', {
        params: { q: query, limit: 8 }
      })
    );
  },
};

// =============================================================================
// EXPERIENCES API  
// =============================================================================
export const experiencesAPI = {
  getAll: async () => {
    return handleApiCall(apiClient.get('/experiences'));
  },
  
  getById: async (id) => {
    return handleApiCall(apiClient.get(`/experiences/${id}`));
  },
  
  getFeatured: async () => {
    return handleApiCall(apiClient.get('/experiences/featured'));
  },
};

// =============================================================================
// WEATHER API
// =============================================================================
export const weatherAPI = {
  getCurrent: async (lat, lon) => {
    return handleApiCall(
      apiClient.get('/weather/current', { params: { lat, lon } })
    );
  },
  
  getForecast: async (lat, lon) => {
    return handleApiCall(
      apiClient.get('/weather/forecast', { params: { lat, lon } })
    );
  },
};

// =============================================================================
// CURRENCY API
// =============================================================================
export const currencyAPI = {
  getRates: async () => {
    return handleApiCall(apiClient.get('/currency/rates'));
  },
  
  convert: async (amount, from, to) => {
    return handleApiCall(
      apiClient.get('/currency/convert', { params: { amount, from, to } })
    );
  },
};

// =============================================================================
// SUBSCRIPTION API
// =============================================================================
export const subscriptionAPI = {
  getPlans: async () => {
    return handleApiCall(apiClient.get('/subscriptions/plans'));
  },
  
  getCurrent: async () => {
    return handleApiCall(apiClient.get('/subscriptions/current'));
  },
  
  subscribe: async (planId) => {
    return handleApiCall(
      apiClient.post('/subscriptions/subscribe', { planId })
    );
  },
  
  cancel: async () => {
    return handleApiCall(apiClient.post('/subscriptions/cancel'));
  },
};

export const subscriptionsAPI = {
  ...subscriptionAPI,
  getCurrentPlan: () => subscriptionAPI.getCurrent(),
  getUsage: () => subscriptionAPI.getCurrent(),
  upgrade: (planId) => subscriptionAPI.subscribe(planId),
  downgrade: (planId) => subscriptionAPI.subscribe(planId),
  getUpgrades: async () => toResponse([]),
  getDowngrades: async () => toResponse([]),
};

// =============================================================================
// ADMIN API
// =============================================================================
export const adminAPI = {
  getDashboard: () => hostAPI.getDashboardStats(),
  
  getProperties: () => hostAPI.getProperties(),
  
  getBookings: async () => {
    return handleApiCall(apiClient.get('/bookings/host'));
  },
  
  getUsers: async () => {
    return handleApiCall(apiClient.get('/admin/users'));
  },
};

// =============================================================================
// LEGACY HELPER FUNCTIONS (for compatibility)
// =============================================================================
export const setAuthUser = async (user) => {
  await AsyncStorage.setItem('user', JSON.stringify(user));
};

export const clearAuthTokens = async () => {
  await tokenStorage.clearTokens();
  await AsyncStorage.removeItem('user');
};

export const getStoredUser = async () => {
  try {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export default apiClient;
