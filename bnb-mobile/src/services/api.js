/**
 * BNB Mobile API Service
 * Production-ready API client for mobile app
 */

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase } from '../lib/supabase';

// API Configuration
const getApiBaseUrl = () => {
  const configuredUrl =
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_API_BASE_URL;

  if (configuredUrl) {
    return Platform.OS === 'android' && configuredUrl.includes('://localhost')
      ? configuredUrl.replace('://localhost', '://10.0.2.2')
      : configuredUrl;
  }

  // For development, use local backend
  if (__DEV__) {
    return Platform.OS === 'android'
      ? 'http://10.0.2.2:5000/api/v1'
      : 'http://localhost:5000/api/v1';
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
      const { data } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
      const token = data.session?.access_token;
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

// Supabase owns token refresh and persists sessions through SecureStore.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await clearAuthTokens();
    }

    return Promise.reject(error);
  }
);

// =============================================================================
// AUTH API
// =============================================================================
export const authAPI = {
  requestOTP: async (phone) => supabase.auth.signInWithOtp({ phone }),
  verifyOTP: async (phone, token) => supabase.auth.verifyOtp({ phone, token, type: 'sms' }),
  login: async (email, password) => supabase.auth.signInWithPassword({ email, password }),
  register: async ({ email, password, name, role, ...metadata }) =>
    supabase.auth.signUp({
      email,
      password,
      options: { data: { name, requested_role: role, ...metadata } },
    }),
  googleLogin: () => supabase.auth.signInWithOAuth({ provider: 'google' }),
  forgotPassword: (email) => supabase.auth.resetPasswordForEmail(email),
  resetPassword: (_token, password) => supabase.auth.updateUser({ password }),
  logout: () => supabase.auth.signOut(),
  getProfile: async () => {
    const profile = await getCurrentProfile();
    return toResponse({ user: profile });
  },
  updateProfile: async (profileData) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from('users')
      .update({ ...profileData, updated_at: new Date().toISOString() })
      .eq('id', profile.id)
      .select('*')
      .single();
    if (error) throw error;
    return toResponse(data);
  },
};

const toResponse = (data) => ({ data });

const getCurrentProfile = async () => {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) throw new Error(authError?.message || 'You must be signed in.');

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('supabase_auth_id', authData.user.id)
    .single();

  if (error) throw error;
  return data;
};

const applyRoomFilters = (query, params = {}) => {
  if (params.capacity || params.guests) query = query.gte('capacity', Number(params.capacity || params.guests));
  if (params.price_min) query = query.gte('price_per_night', Number(params.price_min));
  if (params.price_max) query = query.lte('price_per_night', Number(params.price_max));
  if (params.location) query = query.ilike('address', `%${params.location}%`);
  if (params.query || params.q) {
    const search = params.query || params.q;
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%`);
  }
  return query;
};

// =============================================================================
// ROOMS API
// =============================================================================
export const roomsAPI = {
  getAll: async (params) => {
    let query = supabase
      .from('Room')
      .select('*, owner:users!Room_owner_id_fkey(id, name, profile_picture_url, is_verified)')
      .eq('is_active', true)
      .eq('is_published', true)
      .order('created_at', { ascending: false });
    query = applyRoomFilters(query, params);
    const { data, error } = await query;
    if (error) throw error;
    return toResponse(data || []);
  },
  getById: async (id) => {
    const { data, error } = await supabase
      .from('Room')
      .select('*, owner:users!Room_owner_id_fkey(id, name, profile_picture_url, is_verified)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return toResponse(data);
  },
  search: (params) => roomsAPI.getAll(params),
  getFeatured: async () => {
    const { data, error } = await supabase
      .from('Room')
      .select('*')
      .eq('is_active', true)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(12);
    if (error) throw error;
    return toResponse(data || []);
  },
  getByHost: async (hostId) => {
    const { data, error } = await supabase.from('Room').select('*').eq('owner_id', hostId).order('created_at', { ascending: false });
    if (error) throw error;
    return toResponse(data || []);
  },
  checkAvailability: async (roomId, checkIn, checkOut) => {
    const { data, error } = await supabase
      .from('Booking')
      .select('id')
      .eq('room_id', roomId)
      .in('status', ['pending', 'paid', 'confirmed'])
      .lte('check_in', checkOut)
      .gte('check_out', checkIn);
    if (error) throw error;
    return toResponse({ available: (data || []).length === 0 });
  },
  getReviews: (roomId) => reviewsAPI.getByRoom(roomId),
};

// =============================================================================
// BOOKINGS API
// =============================================================================
export const bookingsAPI = {
  getAll: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from('Booking')
      .select('*, Room(*)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return toResponse(data || []);
  },
  getById: async (id) => {
    const { data, error } = await supabase.from('Booking').select('*, Room(*)').eq('id', id).single();
    if (error) throw error;
    return toResponse(data);
  },
  create: async (bookingData) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from('Booking')
      .insert({ ...bookingData, user_id: profile.id, status: bookingData.status || 'pending' })
      .select('*')
      .single();
    if (error) throw error;
    return toResponse(data);
  },
  cancel: async (id) => {
    const { data, error } = await supabase.from('Booking').update({ status: 'cancelled' }).eq('id', id).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  update: async (id, bookingData) => {
    const { data, error } = await supabase.from('Booking').update(bookingData).eq('id', id).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  getItinerary: (id) => bookingsAPI.getById(id),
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
  getAll: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('SavedRoom').select('*, Room(*)').eq('user_id', profile.id);
    if (error) throw error;
    return toResponse(data || []);
  },
  add: async (roomId) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from('SavedRoom')
      .upsert({ room_id: roomId, user_id: profile.id }, { onConflict: 'user_id,room_id' })
      .select('*')
      .single();
    if (error) throw error;
    return toResponse(data);
  },
  remove: async (roomId) => {
    const profile = await getCurrentProfile();
    const { error } = await supabase.from('SavedRoom').delete().eq('room_id', roomId).eq('user_id', profile.id);
    if (error) throw error;
    return toResponse({ success: true });
  },
  check: async (roomId) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('SavedRoom').select('id').eq('room_id', roomId).eq('user_id', profile.id).maybeSingle();
    if (error) throw error;
    return toResponse({ saved: Boolean(data) });
  },
};

// =============================================================================
// REVIEWS API
// =============================================================================
export const reviewsAPI = {
  create: async (reviewData) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from('Review')
      .insert({ ...reviewData, user_id: profile.id, is_visible: true })
      .select('*')
      .single();
    if (error) throw error;
    return toResponse(data);
  },
  getByRoom: async (roomId) => {
    const { data, error } = await supabase.from('Review').select('*, users(id, name, profile_picture_url)').eq('room_id', roomId).eq('is_visible', true);
    if (error) throw error;
    return toResponse(data || []);
  },
  getByUser: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('Review').select('*').eq('user_id', profile.id);
    if (error) throw error;
    return toResponse(data || []);
  },
};

// =============================================================================
// NOTIFICATIONS API
// =============================================================================
export const notificationsAPI = {
  getAll: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('Notification').select('*').eq('user_id', profile.id).order('created_at', { ascending: false });
    if (error) throw error;
    return toResponse(data || []);
  },
  markAsRead: async (id) => {
    const { data, error } = await supabase.from('Notification').update({ is_read: true }).eq('id', id).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  markAllAsRead: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('Notification').update({ is_read: true }).eq('user_id', profile.id).select('*');
    if (error) throw error;
    return toResponse(data || []);
  },
};

// =============================================================================
// HOST API
// =============================================================================
export const hostAPI = {
  getDashboardStats: async () => {
    const profile = await getCurrentProfile();
    const [rooms, bookings] = await Promise.all([
      supabase.from('Room').select('id', { count: 'exact', head: true }).eq('owner_id', profile.id),
      supabase.from('Booking').select('id,total_amount', { count: 'exact' }).eq('Room.owner_id', profile.id),
    ]);
    if (rooms.error) throw rooms.error;
    if (bookings.error) throw bookings.error;
    return toResponse({
      total_properties: rooms.count || 0,
      total_bookings: bookings.count || 0,
      total_revenue: (bookings.data || []).reduce((sum, booking) => sum + Number(booking.total_amount || 0), 0),
    });
  },
  getProperties: async () => {
    const profile = await getCurrentProfile();
    return roomsAPI.getByHost(profile.id);
  },
  createProperty: async (propertyData) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('Room').insert({ ...propertyData, owner_id: profile.id }).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  updateProperty: async (id, propertyData) => {
    const { data, error } = await supabase.from('Room').update(propertyData).eq('id', id).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  deleteProperty: async (id) => {
    const { error } = await supabase.from('Room').delete().eq('id', id);
    if (error) throw error;
    return toResponse({ success: true });
  },
  publishProperty: async (id) => {
    const { data, error } = await supabase.from('Room').update({ is_published: true, is_active: true }).eq('id', id).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  unpublishProperty: async (id) => {
    const { data, error } = await supabase.from('Room').update({ is_published: false }).eq('id', id).select('*').single();
    if (error) throw error;
    return toResponse(data);
  },
  getPropertyBookings: async (propertyId) => {
    const { data, error } = await supabase.from('Booking').select('*, users(id, name, email)').eq('room_id', propertyId);
    if (error) throw error;
    return toResponse(data || []);
  },
  getEarnings: async () => {
    const properties = await hostAPI.getProperties();
    const roomIds = (properties.data || []).map((room) => room.id);
    if (!roomIds.length) return toResponse([]);
    const { data, error } = await supabase.from('Booking').select('id,total_amount,currency,status,created_at').in('room_id', roomIds);
    if (error) throw error;
    return toResponse(data || []);
  },
};

// =============================================================================
// SEARCH API
// =============================================================================
export const searchAPI = {
  search: (params) => roomsAPI.getAll(params),
  getFilters: async () => toResponse({}),
  getSuggestions: async (query) => {
    const { data, error } = await supabase
      .from('Room')
      .select('address,name')
      .or(`name.ilike.%${query}%,address.ilike.%${query}%`)
      .eq('is_active', true)
      .eq('is_published', true)
      .limit(8);
    if (error) throw error;
    return toResponse(data || []);
  },
};

// =============================================================================
// EXPERIENCES API
// =============================================================================
export const experiencesAPI = {
  getAll: async () => {
    const { data, error } = await supabase.from('Experience').select('*').eq('is_active', true).order('created_at', { ascending: false });
    if (error) throw error;
    return toResponse(data || []);
  },
  getById: async (id) => {
    const { data, error } = await supabase.from('Experience').select('*').eq('id', id).single();
    if (error) throw error;
    return toResponse(data);
  },
  getFeatured: async () => {
    const { data, error } = await supabase.from('Experience').select('*').eq('is_active', true).limit(8);
    if (error) throw error;
    return toResponse(data || []);
  },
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
  getPlans: async () => {
    const { data, error } = await supabase.from('Plan').select('*').order('price', { ascending: true });
    if (error) throw error;
    return toResponse(data || []);
  },
  getCurrent: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('Subscription').select('*, Plan(*)').eq('user_id', profile.id).maybeSingle();
    if (error) throw error;
    return toResponse(data);
  },
  subscribe: async (planId) => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase
      .from('Subscription')
      .upsert({ user_id: profile.id, plan_id: planId, status: 'active' }, { onConflict: 'user_id' })
      .select('*')
      .single();
    if (error) throw error;
    return toResponse(data);
  },
  cancel: async () => {
    const profile = await getCurrentProfile();
    const { data, error } = await supabase.from('Subscription').update({ status: 'cancelled' }).eq('user_id', profile.id).select('*').maybeSingle();
    if (error) throw error;
    return toResponse(data);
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

export const adminAPI = {
  getDashboard: hostAPI.getDashboardStats,
  getProperties: hostAPI.getProperties,
  getBookings: async () => {
    const properties = await hostAPI.getProperties();
    const roomIds = (properties.data || []).map((room) => room.id);
    if (!roomIds.length) return toResponse([]);
    const { data, error } = await supabase.from('Booking').select('*, users(id, name, email), Room(*)').in('room_id', roomIds);
    if (error) throw error;
    return toResponse(data || []);
  },
  getUsers: async () => {
    const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return toResponse(data || []);
  },
};

// Helper function to set auth tokens
export const setAuthUser = async (user) => {
  await AsyncStorage.multiSet([
    ['user', JSON.stringify(user)],
  ]);
};

// Helper function to clear auth tokens
export const clearAuthTokens = async () => {
  await supabase.auth.signOut();
  await AsyncStorage.multiRemove(['user']);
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
