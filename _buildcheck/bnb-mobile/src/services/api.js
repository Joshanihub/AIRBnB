import axios from 'axios';
import { API_URL } from '../config/api';

// Health Check API
export const healthAPI = {
  check: () => axios.get(`${API_URL}/health`),
};

// Auth APIs (Aligned with Phase 2/3 Backend Reset)
export const authAPI = {
  // Email/Password Auth
  login: (credentials) => axios.post(`${API_URL}/auth/login`, credentials),
  register: (userData) => axios.post(`${API_URL}/auth/signup`, userData), // Matches backend '/signup'
  refresh: (refreshToken) => axios.post(`${API_URL}/auth/refresh-token`, { refreshToken }), // Matches backend '/refresh-token'
  logout: (data) => axios.post(`${API_URL}/auth/logout`, data),
  getMe: (token) => axios.get(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  }),

  // Phone OTP Auth (Explicit separation)
  requestPhoneOtp: (phone) => axios.post(`${API_URL}/auth/phone/request-otp`, { phone }),
  verifyPhoneOtp: (phone, otp) => axios.post(`${API_URL}/auth/phone/verify`, { phone, otp }),

  // Email OTP Auth
  requestEmailOtp: (email) => axios.post(`${API_URL}/auth/email/request-otp`, { email }),
  verifyEmailOtp: (email, otp) => axios.post(`${API_URL}/auth/email/verify`, { email, otp }),

  updateProfile: (userData, token) => axios.patch(`${API_URL}/auth/profile`, userData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Rooms/Properties APIs
export const roomsAPI = {
  getAll: (params) => axios.get(`${API_URL}/rooms`, { params }),
  getById: (id) => axios.get(`${API_URL}/rooms/${id}`),
  getAmenities: () => axios.get(`${API_URL}/rooms/amenities`),
  saveRoom: (id, token) => axios.post(`${API_URL}/rooms/${id}/save`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getSaved: (token) => axios.get(`${API_URL}/rooms/saved`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  create: (roomData, token) => axios.post(`${API_URL}/rooms`, roomData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  update: (id, roomData, token) => axios.patch(`${API_URL}/rooms/${id}`, roomData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  delete: (id, token) => axios.delete(`${API_URL}/rooms/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Bookings APIs
export const bookingsAPI = {
  create: (bookingData, token) => axios.post(`${API_URL}/bookings`, bookingData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getUserBookings: (token) => axios.get(`${API_URL}/bookings`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getHostBookings: (token) => axios.get(`${API_URL}/bookings`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  updateStatus: (id, status, token) => axios.patch(`${API_URL}/bookings/${id}/status`, { status }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  cancel: (id, token) => axios.post(`${API_URL}/bookings/${id}/cancel`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Payments APIs
export const paymentsAPI = {
  initiateMpesa: (paymentData, token) => axios.post(`${API_URL}/payments/mpesa/initiate`, paymentData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  verifyPayment: (paymentId, token) => axios.get(`${API_URL}/payments/${paymentId}/verify`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Admin APIs
export const adminAPI = {
  getOverview: (token) => axios.get(`${API_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getUsers: (token, params) => axios.get(`${API_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
    params
  }),
  updateUser: (id, userData, token) => axios.patch(`${API_URL}/admin/users/${id}`, userData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  deleteUser: (id, token) => axios.delete(`${API_URL}/admin/users/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Subscriptions APIs
export const subscriptionsAPI = {
  // Get available plans
  getPlans: () => axios.get(`${API_URL}/subscriptions/plans`),
  
  // Get current subscription
  getCurrentPlan: (token) => axios.get(`${API_URL}/subscriptions/me`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Subscribe to plan
  subscribe: (planId, token) => axios.post(`${API_URL}/subscriptions/subscribe`, { plan_id: planId }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Upgrade subscription
  upgrade: (planId, token) => axios.post(`${API_URL}/subscriptions/upgrade`, { plan_id: planId }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Downgrade subscription
  downgrade: (planId, token) => axios.post(`${API_URL}/subscriptions/downgrade`, { plan_id: planId }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Get available upgrades
  getUpgrades: (token) => axios.get(`${API_URL}/subscriptions/available-upgrades`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Get available downgrades
  getDowngrades: (token) => axios.get(`${API_URL}/subscriptions/available-downgrades`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Cancel subscription
  cancel: (token) => axios.post(`${API_URL}/subscriptions/cancel`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Resume subscription
  resume: (token) => axios.post(`${API_URL}/subscriptions/resume`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Get subscription history
  getHistory: (token) => axios.get(`${API_URL}/subscriptions/history`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  
  // Get usage stats
  getUsage: (token) => axios.get(`${API_URL}/subscriptions/admin/usage`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

export default {
  health: healthAPI,
  auth: authAPI,
  rooms: roomsAPI,
  bookings: bookingsAPI,
  payments: paymentsAPI,
  admin: adminAPI,
  subscriptions: subscriptionsAPI,
};
