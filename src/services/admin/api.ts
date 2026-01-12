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
  Room
} from '@/types';

const delay = (ms: number = 600) => new Promise(resolve => setTimeout(resolve, ms));

export const adminApiService = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    await delay();
    return dashboardStats;
  },

  getRooms: async (): Promise<Room[]> => {
    await delay();
    return rooms;
  },

  getBookings: async (): Promise<Booking[]> => {
    await delay();
    return bookings;
  },

  getPayments: async (): Promise<Payment[]> => {
    await delay();
    return payments;
  },

  getExpenses: async (): Promise<Expense[]> => {
    await delay();
    return expenses;
  },

  getReviews: async (): Promise<Review[]> => {
    await delay();
    return reviews;
  },

  confirmPayment: async (paymentId: string): Promise<boolean> => {
    await delay(1000);
    return true;
  },

  toggleReviewVisibility: async (reviewId: string): Promise<boolean> => {
    await delay(400);
    return true;
  }
};
