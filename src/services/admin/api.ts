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
  const token = typeof window !== 'undefined' ? localStorage.getItem('bnb_token') : null;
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
      // return await fetchAuth('/admin/reports/profit'); // Example endpoint from Step 8
      return dashboardStats; 
    } catch (err) {
      return dashboardStats;
    }
  },

  getRooms: async (queryParams: string = ''): Promise<{data: Room[], meta: any}> => {
    return await fetchAuth(`/rooms?${queryParams}`);
  },

  createRoom: async (roomData: Partial<Room>): Promise<Room> => {
    return await fetchAuth('/rooms', {
      method: 'POST',
      body: JSON.stringify(roomData)
    });
  },

  updateRoom: async (id: number, roomData: Partial<Room>): Promise<Room> => {
    return await fetchAuth(`/rooms/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(roomData)
    });
  },

  deleteRoom: async (id: number): Promise<boolean> => {
    // return await fetchAuth(`/rooms/${id}`, { method: 'DELETE' });
    return true;
  },

  getBookings: async (): Promise<Booking[]> => {
    // return await fetchAuth('/bookings');
    return bookings;
  },

  updateBookingStatus: async (id: number, status: string): Promise<Booking> => {
    return await fetchAuth(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  deleteBooking: async (id: number): Promise<boolean> => {
    // await fetchAuth(`/bookings/${id}`, { method: 'DELETE' });
    return true;
  },

  getPayments: async (): Promise<Payment[]> => {
    // return await fetchAuth('/payments');
    return payments;
  },

  confirmPayment: async (paymentId: number): Promise<boolean> => {
    // In our Step 7 callback logic, this is usually automatic via Daraja, 
    // but admin can have a manual override.
    // await fetchAuth(`/payments/${paymentId}/confirm`, { method: 'POST' });
    return true;
  },

  getExpenses: async (): Promise<Expense[]> => {
    // return await fetchAuth('/admin/reports/expenses');
    return expenses;
  },

  createExpense: async (expenseData: Partial<Expense>): Promise<Expense> => {
    // return await fetchAuth('/expenses', { method: 'POST', body: JSON.stringify(expenseData) });
    return { id: Math.random(), ...expenseData } as any;
  },

  deleteExpense: async (id: number): Promise<boolean> => {
    // await fetchAuth(`/expenses/${id}`, { method: 'DELETE' });
    return true;
  },

  getReviews: async (): Promise<Review[]> => {
    return reviews;
  },

  getUsers: async (): Promise<User[]> => {
    try {
      // return await fetchAuth('/admin/clients');
      return [
        { id: 1, name: 'Alex johnson', email: 'alex@example.com', phone: '254711222333', role: 'client', created_at: '2024-05-10' },
        { id: 2, name: 'Sara Williams', email: 'sara@example.com', phone: '254722333444', role: 'client', created_at: '2024-06-01' }
      ];
    } catch (err) {
      return [];
    }
  },

  createClient: async (clientData: { name: string; email: string; phone: string }): Promise<User> => {
    return await fetchAuth('/admin/clients', {
      method: 'POST',
      body: JSON.stringify(clientData)
    });
  },
};
