import { Booking, Payment, Expense, Review, DashboardStats, Room, User } from '@/types';
import api from '@/services/api';

const unwrap = <T>(response: { data: T }) => response.data;

export const adminApiService = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    return unwrap(await api.get('/admin/dashboard-stats'));
  },

  getRooms: async (queryParams: string = ''): Promise<{ data: Room[]; meta: any }> => {
    const path = queryParams ? `/rooms?${queryParams}` : '/rooms';
    const data = unwrap<Room[]>(await api.get(path));
    return { data, meta: {} };
  },

  createRoom: async (roomData: Partial<Room>): Promise<Room> => {
    return unwrap(await api.post('/rooms', roomData));
  },

  updateRoom: async (id: number, roomData: Partial<Room>): Promise<Room> => {
    return unwrap(await api.patch(`/rooms/${id}`, roomData));
  },

  deleteRoom: async (id: number): Promise<boolean> => {
    await api.delete(`/rooms/${id}`);
    return true;
  },

  getBookings: async (): Promise<Booking[]> => {
    return unwrap(await api.get('/bookings'));
  },

  updateBookingStatus: async (id: number, status: string): Promise<Booking> => {
    return unwrap(await api.patch(`/bookings/${id}/status`, { status }));
  },

  deleteBooking: async (id: number): Promise<boolean> => {
    await api.delete(`/bookings/${id}`);
    return true;
  },

  getPayments: async (): Promise<Payment[]> => {
    return unwrap(await api.get('/payments'));
  },

  getHostPayments: async (): Promise<Payment[]> => {
    return unwrap(await api.get('/host/payments'));
  },

  confirmPayment: async (_paymentId: number): Promise<boolean> => {
    return true;
  },

  getExpenses: async (): Promise<Expense[]> => {
    return unwrap(await api.get('/admin/expenses'));
  },

  getExpenseCategories: async (): Promise<any[]> => {
    return unwrap(await api.get('/admin/expense-categories'));
  },

  createExpense: async (expenseData: Partial<Expense>): Promise<Expense> => {
    return unwrap(await api.post('/admin/expenses', expenseData));
  },

  deleteExpense: async (id: number): Promise<boolean> => {
    await api.delete(`/admin/expenses/${id}`);
    return true;
  },

  getReviews: async (): Promise<Review[]> => {
    return unwrap(await api.get('/reviews/my-reviews'));
  },

  setReviewVisibility: async (reviewId: number, isVisible: boolean): Promise<Review> => {
    return unwrap(await api.patch(`/reviews/${reviewId}`, { is_visible: isVisible }));
  },

  deleteReview: async (reviewId: number): Promise<boolean> => {
    await api.delete(`/reviews/${reviewId}`);
    return true;
  },

  getUsers: async (): Promise<User[]> => {
    return unwrap(await api.get('/admin/users'));
  },

  getHostClients: async (): Promise<User[]> => {
    return unwrap(await api.get('/admin/clients'));
  },

  getClientDetail: async (id: number): Promise<User> => {
    const users = unwrap<User[]>(await api.get('/admin/clients'));
    const user = users.find((item) => Number(item.id) === Number(id));
    if (!user) throw new Error('Client not found');
    return user;
  },

  createClient: async (clientData: { name: string; email: string; phone: string }): Promise<User> => {
    return unwrap(await api.post('/admin/clients', clientData));
  },

  getReportsData: async (timeframe?: string): Promise<{ revenueData: any[] }> => {
    return unwrap(await api.get(`/host/reports-data${timeframe ? `?timeframe=${timeframe}` : ''}`));
  },
};
