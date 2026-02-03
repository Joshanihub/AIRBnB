import axios from 'axios';
import { API_URL } from '../config/api';

// Health Check API
export const healthAPI = {
  check: () => axios.get(`${API_URL}/health`),
};

// Auth APIs
export const authAPI = {
  login: (credentials) => axios.post(`${API_URL}/auth/login`, credentials),
  register: (userData) => axios.post(`${API_URL}/auth/register`, userData),
  refresh: (refreshToken) => axios.post(`${API_URL}/auth/refresh`, { refreshToken }),
  logout: (data) => axios.post(`${API_URL}/auth/logout`, data),
  profile: (token) => axios.get(`${API_URL}/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  updateProfile: (userData, token) => axios.patch(`${API_URL}/auth/profile`, userData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  forgotPassword: (email) => axios.post(`${API_URL}/auth/forgot-password`, { email }),
  resetPassword: (data) => axios.post(`${API_URL}/auth/reset-password`, data),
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
  getUserBookings: (token) => axios.get(`${API_URL}/bookings/user`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getHostBookings: (token) => axios.get(`${API_URL}/bookings/host`, {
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
  initiateCard: (paymentData, token) => axios.post(`${API_URL}/payments/card/initiate`, paymentData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  verifyPayment: (paymentId, token) => axios.get(`${API_URL}/payments/${paymentId}/verify`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Subscriptions APIs
export const subscriptionsAPI = {
  getPlans: () => axios.get(`${API_URL}/subscriptions/plans`),
  getCurrentPlan: (token) => axios.get(`${API_URL}/subscriptions/current`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  subscribe: (planId, token) => axios.post(`${API_URL}/subscriptions/subscribe`, { planId }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  cancel: (token) => axios.post(`${API_URL}/subscriptions/cancel`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getUsage: (token) => axios.get(`${API_URL}/subscriptions/usage`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Admin APIs
export const adminAPI = {
  getDashboard: (token) => axios.get(`${API_URL}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getProperties: (token) => axios.get(`${API_URL}/admin/properties`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getBookings: (token) => axios.get(`${API_URL}/admin/bookings`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getUsers: (token) => axios.get(`${API_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getServices: () => axios.get(`${API_URL}/admin/services`),
  getFeaturedContent: () => axios.get(`${API_URL}/admin/featured-content`),
  createProperty: (propertyData, token) => axios.post(`${API_URL}/admin/properties`, propertyData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Experiences APIs
export const experiencesAPI = {
  getAll: (params) => axios.get(`${API_URL}/experiences`, { params }),
  getById: (id) => axios.get(`${API_URL}/experiences/${id}`),
  create: (experienceData, token) => axios.post(`${API_URL}/experiences`, experienceData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Reviews APIs
export const reviewsAPI = {
  getByRoom: (roomId) => axios.get(`${API_URL}/reviews/room/${roomId}`),
  create: (reviewData, token) => axios.post(`${API_URL}/reviews`, reviewData, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

// Chat/Messaging APIs
export const chatAPI = {
  getConversations: (token) => axios.get(`${API_URL}/chat/conversations`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getMessages: (conversationId, token) => axios.get(`${API_URL}/chat/conversations/${conversationId}/messages`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  sendMessage: (conversationId, message, token) => axios.post(`${API_URL}/chat/conversations/${conversationId}/messages`, { message }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  startConversation: (receiverId, token) => axios.post(`${API_URL}/chat/conversations`, { receiverId }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

export default {
  health: healthAPI,
  auth: authAPI,
  rooms: roomsAPI,
  bookings: bookingsAPI,
  payments: paymentsAPI,
  subscriptions: subscriptionsAPI,
  admin: adminAPI,
  experiences: experiencesAPI,
  reviews: reviewsAPI,
  chat: chatAPI,
};
