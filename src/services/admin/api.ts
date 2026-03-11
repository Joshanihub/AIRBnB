import { 
  Booking, 
  Payment, 
  Expense, 
  Review, 
  DashboardStats,
  Room,
  User
} from '@/types';
import { getEnvironmentConfig } from '@/lib/environment';

// Get dynamic API URL from environment config
const getApiUrl = () => {
  const config = getEnvironmentConfig();
  return config.apiUrl;
};

// Client-side check helper
const ensureClientSide = () => {
  if (typeof window === 'undefined') {
    throw new Error('API calls must be made from browser environment');
  }
  return true;
};

// Helper for authenticated requests
const fetchAuth = async (url: string, options: RequestInit = {}) => {
  ensureClientSide();
  
  const token = localStorage.getItem('bnb_token');
  
  if (!token) {
    // Clear any invalid session data
    localStorage.removeItem('bnb_refresh_token');
    localStorage.removeItem('bnb_user');
    throw new Error('Authentication required - please login again');
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers,
  };

  const response = await fetch(`${getApiUrl()}${url}`, { ...options, headers });
  if (!response.ok) {
    if (response.status === 401) {
      // Clear invalid token
      localStorage.removeItem('bnb_token');
      throw new Error('Authentication required');
    }
    const error = await response.json().catch(() => ({ message: 'Network request failed' }));
    throw new Error(error.message || `Request failed with status ${response.status}`);
  }
  return response.json();
};

export const adminApiService = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    return await fetchAuth('/admin/stats');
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
    await fetchAuth(`/rooms/${id}`, { method: 'DELETE' });
    return true;
  },

  getBookings: async (): Promise<Booking[]> => {
    return await fetchAuth('/bookings');
  },

  updateBookingStatus: async (id: number, status: string): Promise<Booking> => {
    return await fetchAuth(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  deleteBooking: async (id: number): Promise<boolean> => {
    await fetchAuth(`/bookings/${id}`, { method: 'DELETE' });
    return true;
  },

  getPayments: async (): Promise<Payment[]> => {
    return await fetchAuth('/payments');
  },

  getHostPayments: async (): Promise<Payment[]> => {
    const response = await fetchAuth('/host/earnings');
    return response.data.payments;
  },

  confirmPayment: async (paymentId: number): Promise<boolean> => {
    await fetchAuth(`/payments/${paymentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'paid' })
    });
    return true;
  },

  getExpenses: async (): Promise<Expense[]> => {
    return await fetchAuth('/host/expenses');
  },

  getExpenseCategories: async (): Promise<any[]> => {
    return await fetchAuth('/host/expense-categories');
  },

  createExpense: async (expenseData: Partial<Expense>): Promise<Expense> => {
    return await fetchAuth('/host/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData)
    });
  },

  deleteExpense: async (id: number): Promise<boolean> => {
    await fetchAuth(`/host/expenses/${id}`, { method: 'DELETE' });
    return true;
  },

  getReviews: async (): Promise<Review[]> => {
    return await fetchAuth('/reviews/admin');
  },

  setReviewVisibility: async (reviewId: number, isVisible: boolean): Promise<Review> => {
    return await fetchAuth(`/reviews/admin/${reviewId}/visibility`, {
      method: 'PATCH',
      body: JSON.stringify({ is_visible: isVisible })
    });
  },

  deleteReview: async (reviewId: number): Promise<boolean> => {
    await fetchAuth(`/reviews/admin/${reviewId}`, { method: 'DELETE' });
    return true;
  },

  getUsers: async (): Promise<User[]> => {
    return await fetchAuth('/admin/clients');
  },

  getHostClients: async (): Promise<User[]> => {
    return await fetchAuth('/host/clients');
  },

  getClientDetail: async (id: number): Promise<User> => {
    return await fetchAuth(`/admin/clients/${id}`);
  },

  createClient: async (clientData: { name: string; email: string; phone: string }): Promise<User> => {
    return await fetchAuth('/admin/clients', {
      method: 'POST',
      body: JSON.stringify(clientData)
    });
  },

  getReportsData: async (timeframe?: string): Promise<{ revenueData: any[] }> => {
    return await fetchAuth(`/host/reports-data${timeframe ? `?timeframe=${timeframe}` : ''}`);
  },
};
