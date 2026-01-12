import { Room, Review, Booking, Expense } from '@/types';
import { rooms, reviews, bookings, expenses } from './mockData';

// Helper to simulate API delay
const delay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));

export const apiService = {
  // Rooms
  getRooms: async (): Promise<Room[]> => {
    await delay();
    return rooms;
  },
  
  getRoomById: async (id: number): Promise<Room | undefined> => {
    await delay();
    return rooms.find(r => r.id === id);
  },

  // Bookings
  getMyBookings: async (): Promise<Booking[]> => {
    await delay();
    return bookings;
  },

  getAllBookings: async (): Promise<Booking[]> => {
    await delay();
    return bookings;
  },

  // Reviews
  getReviews: async (): Promise<Review[]> => {
    await delay();
    return reviews;
  },

  // Expenses
  getExpenses: async (): Promise<Expense[]> => {
    await delay();
    return expenses;
  },
  
  addExpense: async (expense: Omit<Expense, 'id'>): Promise<Expense> => {
    await delay();
    const newExpense = { ...expense, id: Math.floor(Math.random() * 10000) };
    return newExpense;
  }
};
