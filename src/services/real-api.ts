import api from './api';
import { Room, Review, Booking, Expense, Payment, DashboardStats, User } from '@/types';

// Auth API
export const authAPI = {
  login: (credentials: { email?: string; phone?: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  register: (userData: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => api.post('/auth/register', userData),
  
  refreshToken: () => api.post('/auth/refresh-token'),
  
  logout: () => api.post('/auth/logout'),
  
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
};

// Rooms API
export const roomsAPI = {
  getRooms: (filters?: {
    check_in?: string;
    check_out?: string;
    capacity?: number;
    price_min?: number;
    price_max?: number;
  }) => api.get('/rooms', { params: filters }),
  
  getRoom: (id: number) => api.get(`/rooms/${id}`),
  
  createRoom: (roomData: Partial<Room>) => api.post('/rooms', roomData),
  
  updateRoom: (id: number, roomData: Partial<Room>) => api.put(`/rooms/${id}`, roomData),
  
  deleteRoom: (id: number) => api.delete(`/rooms/${id}`),
  
  uploadRoomImages: (id: number, images: File[]) => {
    const formData = new FormData();
    images.forEach(image => formData.append('images', image));
    return api.post(`/rooms/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

// Bookings API
export const bookingsAPI = {
  getBookings: (userId?: number) => 
    api.get('/bookings', { params: { user_id: userId } }),
  
  getBooking: (id: number) => api.get(`/bookings/${id}`),
  
  createBooking: (bookingData: {
    room_id: number;
    check_in: string;
    check_out: string;
    total_amount?: number;
    currency?: string;
    is_insured?: boolean;
  }) => api.post('/bookings', bookingData),
  
  updateBooking: (id: number, status: string) =>
    api.put(`/bookings/${id}`, { status }),
  
  cancelBooking: (id: number) => api.delete(`/bookings/${id}`),
};

// Payments API
export const paymentsAPI = {
  getPayments: (bookingId?: number) =>
    api.get('/payments', { params: { booking_id: bookingId } }),
  
  initiateMpesaPayment: (bookingId: number, phone: string) =>
    api.post('/payments/stk-push', { booking_id: bookingId, phone }),
  
  getPaymentStatus: (checkoutRequestId: string | number) => api.get(`/payments/status/${checkoutRequestId}`),

  getInvoice: (paymentId: number) =>
    api.get(`/payments/invoice/${paymentId}`, { responseType: 'blob' }),
};

// Reviews API
export const reviewsAPI = {
  getReviews: (roomId?: number) =>
    api.get('/reviews', { params: { room_id: roomId } }),
  
  createReview: (reviewData: {
    booking_id: number;
    rating: number;
    comment?: string;
  }) => api.post('/reviews', reviewData),
  
  updateReview: (id: number, reviewData: Partial<Review>) =>
    api.put(`/reviews/${id}`, reviewData),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/host/dashboard-stats'),
  
  getUsers: () => api.get('/admin/users'),
  
  getExpenses: (filters?: {
    category?: string;
    date_from?: string;
    date_to?: string;
  }) => api.get('/admin/expenses', { params: filters }),
  
  createExpense: (expenseData: Omit<Expense, 'id' | 'created_at'>) =>
    api.post('/admin/expenses', expenseData),
  
  updateExpense: (id: number, expenseData: Partial<Expense>) =>
    api.put(`/admin/expenses/${id}`, expenseData),
  
  deleteExpense: (id: number) => api.delete(`/admin/expenses/${id}`),
  
  getNotifications: () => api.get('/admin/notifications'),
  
  markNotificationRead: (id: number) =>
    api.put(`/admin/notifications/${id}`, { is_read: true }),
  
  resetDemoData: () => api.post('/admin/reset-demo'),
};

// Search API
export const searchAPI = {
  searchRooms: (query: string, filters?: any) =>
    api.get('/v1/search/rooms', { params: { q: query, ...filters } }),
  
  getPopularDestinations: () => api.get('/v1/search/destinations'),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: (userId?: number) =>
    api.get('/notifications', { params: { user_id: userId } }),
  
  markAsRead: (id: number) => api.patch(`/notifications/${id}/read`),

  markAllAsRead: () => api.patch('/notifications/read-all'),
};
