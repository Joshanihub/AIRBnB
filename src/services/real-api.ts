import api from './api';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';
import { Room, Review, Booking, Expense } from '@/types';

const response = <T>(data: T) => ({ data });

const supabase = () => createSupabaseBrowserClient();

const getCurrentProfileId = async () => {
  const client = supabase();
  const {
    data: { user },
    error: authError,
  } = await client.auth.getUser();

  if (authError || !user) throw new Error(authError?.message || 'You must be signed in.');

  const { data, error } = await client
    .from('users')
    .select('id, role')
    .eq('supabase_auth_id', user.id)
    .single();

  if (error) throw error;
  return data as { id: number; role: string };
};

const applyRoomFilters = (query: any, filters?: Record<string, any>) => {
  if (!filters) return query;

  if (filters.capacity) query = query.gte('capacity', filters.capacity);
  if (filters.price_min) query = query.gte('price_per_night', filters.price_min);
  if (filters.price_max) query = query.lte('price_per_night', filters.price_max);
  if (filters.location) query = query.ilike('address', `%${filters.location}%`);
  if (filters.q || filters.query) {
    const search = filters.q || filters.query;
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%`);
  }

  return query;
};

// Auth API
export const authAPI = {
  login: (credentials: { email?: string; password: string }) =>
    supabase().auth.signInWithPassword({ email: credentials.email || '', password: credentials.password }),

  register: (userData: { name: string; email: string; phone: string; password: string }) =>
    supabase().auth.signUp({
      email: userData.email,
      password: userData.password,
      options: { data: { name: userData.name, phone: userData.phone, requested_role: 'CLIENT' } },
    }),

  logout: () => supabase().auth.signOut(),

  forgotPassword: (email: string) => supabase().auth.resetPasswordForEmail(email),

  resetPassword: (_token: string, password: string) => supabase().auth.updateUser({ password }),
};

// Rooms API
export const roomsAPI = {
  getRooms: async (filters?: {
    check_in?: string;
    check_out?: string;
    capacity?: number;
    price_min?: number;
    price_max?: number;
    location?: string;
    q?: string;
    query?: string;
  }) => {
    let query = supabase()
      .from('Room')
      .select('*, owner:users!Room_owner_id_fkey(id, name, email, profile_picture_url, is_verified)')
      .eq('is_active', true)
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    query = applyRoomFilters(query, filters);
    const { data, error } = await query;
    if (error) throw error;
    return response((data || []) as Room[]);
  },

  getRoom: async (id: number) => {
    const { data, error } = await supabase()
      .from('Room')
      .select('*, owner:users!Room_owner_id_fkey(id, name, email, profile_picture_url, is_verified), reviews:Review(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return response(data as Room);
  },

  createRoom: async (roomData: Partial<Room>) => {
    const profile = await getCurrentProfileId();
    const { data, error } = await supabase()
      .from('Room')
      .insert({ ...roomData, owner_id: profile.id })
      .select('*')
      .single();

    if (error) throw error;
    return response(data as Room);
  },

  updateRoom: async (id: number, roomData: Partial<Room>) => {
    const { data, error } = await supabase().from('Room').update(roomData).eq('id', id).select('*').single();
    if (error) throw error;
    return response(data as Room);
  },

  deleteRoom: async (id: number) => {
    const { error } = await supabase().from('Room').delete().eq('id', id);
    if (error) throw error;
    return response({ success: true });
  },

  uploadRoomImages: (_id: number, _images: File[]) =>
    Promise.reject(new Error('Room image upload requires the backend Cloudinary signature workflow.')),
};

// Bookings API - Now backed by secure backend endpoints
export const bookingsAPI = {
  getBookings: async (userId?: number) => {
    return api.get('/bookings/user');
  },

  getBooking: async (id: number) => {
    return api.get(`/bookings/${id}`);
  },

  createBooking: async (bookingData: {
    room_id: number;
    check_in: string;
    check_out: string;
    total_amount?: number;
    currency?: string;
    is_insured?: boolean;
    guests_count?: number;
  }) => {
    return api.post('/bookings', bookingData);
  },

  getUserBookings: async (status?: string) => {
    return api.get('/bookings/user', { params: { ...(status && { status }) } });
  },

  getHostBookings: async (status?: string) => {
    return api.get('/bookings/host', { params: { ...(status && { status }) } });
  },

  updateBooking: async (id: number, status: string) => {
    return api.patch(`/bookings/${id}/status`, { status });
  },

  cancelBooking: async (id: number) => {
    return api.delete(`/bookings/${id}`);
  },

  checkAvailability: async (roomId: number, checkIn: string, checkOut: string) => {
    return api.get('/bookings/check-availability', {
      params: {
        room_id: roomId,
        check_in: checkIn,
        check_out: checkOut,
      },
    });
  },

  getBookingsByDateRange: async (startDate: string, endDate: string, roomId?: number) => {
    return api.get('/bookings/admin/date-range', {
      params: {
        start_date: startDate,
        end_date: endDate,
        ...(roomId && { room_id: roomId }),
      },
    });
  },
};

// Payments API stays server-backed because payment initiation/status is privileged.
export const paymentsAPI = {
  getPayments: (bookingId?: number) => api.get('/payments', { params: { booking_id: bookingId } }),

  initiateMpesaPayment: (bookingId: number, phone: string) =>
    api.post('/payments/stk-push', { booking_id: bookingId, phone }),

  getPaymentStatus: (checkoutRequestId: string | number) => api.get(`/payments/status/${checkoutRequestId}`),

  getInvoice: (paymentId: number) => api.get(`/payments/invoice/${paymentId}`, { responseType: 'blob' }),
};

// Reviews API
export const reviewsAPI = {
  getReviews: async (roomId?: number) => {
    let query = supabase()
      .from('Review')
      .select('*, user:users(id, name, profile_picture_url)')
      .eq('is_visible', true)
      .order('created_at', { ascending: false });

    if (roomId) {
      query = query.eq('room_id', roomId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return response((data || []) as Review[]);
  },

  createReview: async (reviewData: { booking_id: number; rating: number; comment?: string }) => {
    const profile = await getCurrentProfileId();
    const { data, error } = await supabase()
      .from('Review')
      .insert({ ...reviewData, user_id: profile.id, is_visible: true })
      .select('*')
      .single();

    if (error) throw error;
    return response(data as Review);
  },

  updateReview: async (id: number, reviewData: Partial<Review>) => {
    const { data, error } = await supabase().from('Review').update(reviewData).eq('id', id).select('*').single();
    if (error) throw error;
    return response(data as Review);
  },
};

// Admin API
export const adminAPI = {
  getDashboard: async () => {
    const client = supabase();
    const [users, rooms, bookings, payments] = await Promise.all([
      client.from('users').select('id', { count: 'exact', head: true }),
      client.from('Room').select('id', { count: 'exact', head: true }),
      client.from('Booking').select('id', { count: 'exact', head: true }),
      client.from('Payment').select('amount', { count: 'exact' }),
    ]);

    for (const result of [users, rooms, bookings, payments]) {
      if (result.error) throw result.error;
    }

    const totalRevenue = (payments.data || []).reduce((sum: number, payment: any) => sum + Number(payment.amount || 0), 0);
    return response({
      total_users: users.count || 0,
      total_rooms: rooms.count || 0,
      total_bookings: bookings.count || 0,
      total_payments: payments.count || 0,
      total_revenue: totalRevenue,
    });
  },

  getUsers: async () => {
    const { data, error } = await supabase().from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return response(data || []);
  },

  getExpenses: async (filters?: { category?: string; date_from?: string; date_to?: string }) => {
    let query = supabase().from('Expense').select('*').order('expense_date', { ascending: false });
    if (filters?.category) query = query.eq('category', filters.category);
    if (filters?.date_from) query = query.gte('expense_date', filters.date_from);
    if (filters?.date_to) query = query.lte('expense_date', filters.date_to);

    const { data, error } = await query;
    if (error) throw error;
    return response((data || []) as Expense[]);
  },

  createExpense: async (expenseData: Omit<Expense, 'id' | 'created_at'>) => {
    const { data, error } = await supabase().from('Expense').insert(expenseData).select('*').single();
    if (error) throw error;
    return response(data as Expense);
  },

  updateExpense: async (id: number, expenseData: Partial<Expense>) => {
    const { data, error } = await supabase().from('Expense').update(expenseData).eq('id', id).select('*').single();
    if (error) throw error;
    return response(data as Expense);
  },

  deleteExpense: async (id: number) => {
    const { error } = await supabase().from('Expense').delete().eq('id', id);
    if (error) throw error;
    return response({ success: true });
  },

  getNotifications: async () => notificationsAPI.getNotifications(),

  markNotificationRead: async (id: number) => notificationsAPI.markAsRead(id),

  resetDemoData: () => Promise.reject(new Error('Demo reset was removed in the Supabase-only migration.')),
};

// Search API
export const searchAPI = {
  searchRooms: async (query: string, filters?: any) => roomsAPI.getRooms({ q: query, ...filters }),

  getPopularDestinations: async () => {
    const { data, error } = await supabase()
      .from('Room')
      .select('address')
      .eq('is_active', true)
      .eq('is_published', true)
      .not('address', 'is', null)
      .limit(20);

    if (error) throw error;
    return response(data || []);
  },
};

// Notifications API
export const notificationsAPI = {
  getNotifications: async (userId?: number) => {
    const profile = userId ? null : await getCurrentProfileId();
    const targetUserId = userId || profile?.id;

    let query = supabase().from('Notification').select('*').order('created_at', { ascending: false });
    if (targetUserId) query = query.eq('user_id', targetUserId);

    const { data, error } = await query;
    if (error) throw error;
    return response(data || []);
  },

  markAsRead: async (id: number) => {
    const { data, error } = await supabase()
      .from('Notification')
      .update({ is_read: true })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    return response(data);
  },

  markAllAsRead: async () => {
    const profile = await getCurrentProfileId();
    const { data, error } = await supabase()
      .from('Notification')
      .update({ is_read: true })
      .eq('user_id', profile.id)
      .select('*');

    if (error) throw error;
    return response(data || []);
  },
};
