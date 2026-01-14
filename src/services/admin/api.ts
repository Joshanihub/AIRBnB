import { 
  dashboardStats, 
  bookings, 
  payments, 
  expenses, 
  reviews,
  rooms 
} from '../mockData';
import { 
  Booking, 
  Payment, 
  Expense, 
  Review, 
  DashboardStats,
  Room,
  User
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// Helper for authenticated requests
const fetchAuth = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('bnb_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${url}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
};

export const adminApiService = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    try {
      // In a real app, this would be an aggregated endpoint
      // return await fetchAuth('/admin/stats');
      return dashboardStats; 
    } catch (err) {
      return dashboardStats;
    }
  },

  getRooms: async (queryParams: string = ''): Promise<Room[]> => {
    return await fetchAuth(`/rooms?${queryParams}`);
  },

  getBookings: async (): Promise<Booking[]> => {
    // return await fetchAuth('/bookings');
    // Using mock for now until full backend CRUD is wired for tables
    return bookings;
  },

  getPayments: async (): Promise<Payment[]> => {
    return payments;
  },

  getExpenses: async (): Promise<Expense[]> => {
    return expenses;
  },

  getReviews: async (): Promise<Review[]> => {
    return reviews;
  },

  getUsers: async (): Promise<User[]> => {
    try {
      // This endpoint needs to be added to admin.routes.js in backend
      // return await fetchAuth('/admin/users');
      return [
        { id: 1, name: 'Alex johnson', email: 'alex@example.com', phone: '254711222333', role: 'client', created_at: '2024-05-10' },
        { id: 2, name: 'Sara Williams', email: 'sara@example.com', phone: '254722333444', role: 'client', created_at: '2024-06-01' }
      ];
    } catch (err) {
      return [];
    }
  },

  confirmPayment: async (paymentId: number): Promise<boolean> => {
    // await fetchAuth(`/payments/${paymentId}/confirm`, { method: 'POST' });
    return true;
  },

  deleteBooking: async (bookingId: number): Promise<boolean> => {
    // await fetchAuth(`/bookings/${bookingId}`, { method: 'DELETE' });
    return true;
  }
};
