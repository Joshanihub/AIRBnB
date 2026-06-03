import axios, { AxiosRequestConfig } from 'axios';
import { getEnvironmentConfig, logger } from '@/lib/environment';
import { clearLegacyAuthStorage, getSupabaseAccessToken } from '@/lib/supabase-session';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';

type ApiConfig = AxiosRequestConfig & { skipSupabase?: boolean };

const getApiUrl = () => getEnvironmentConfig().apiUrl;

const backend = axios.create({
  baseURL: getApiUrl(),
  withCredentials: true,
  timeout: 10000,
});

if (typeof window !== 'undefined') {
  let lastEnv = getEnvironmentConfig().mode;
  setInterval(() => {
    const currentEnv = getEnvironmentConfig().mode;
    if (currentEnv !== lastEnv) {
      logger.info(`Environment changed from ${lastEnv} to ${currentEnv}, updating API URL`);
      backend.defaults.baseURL = getApiUrl();
      lastEnv = currentEnv;
    }
  }, 2000);
}

backend.interceptors.request.use(async (config) => {
  const token = await getSupabaseAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

backend.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response && error.code === 'ERR_NETWORK') {
      logger.warn('API server at ' + backend.defaults.baseURL + ' is currently unreachable.');
    }

    if (error.response?.status === 403 && typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      if (currentPath.startsWith('/admin')) {
        clearLegacyAuthStorage();
        localStorage.removeItem('bnb_user');
        window.location.href = '/login?redirect=' + encodeURIComponent(currentPath) + '&error=insufficient_permissions';
      }
    }

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      const accessToken = await getSupabaseAccessToken();
      if (accessToken) {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return backend(originalRequest);
      }
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      if (typeof window !== 'undefined') window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

const asResponse = (data: any, status = 200) => ({ data, status, statusText: 'OK', headers: {}, config: {} });

const normalizePath = (url: string) => {
  const [pathname, queryString] = url.split('?');
  const searchParams = Object.fromEntries(new URLSearchParams(queryString || '').entries());
  return { pathname, searchParams };
};

const supabase = () => {
  if (!isSupabaseConfigured()) throw new Error('Supabase is not configured.');
  return createSupabaseBrowserClient();
};

const getCurrentProfile = async () => {
  const client = supabase();
  const {
    data: { user },
    error: authError,
  } = await client.auth.getUser();

  if (authError || !user) throw new Error(authError?.message || 'You must be signed in.');

  const { data, error } = await client.from('users').select('*').eq('supabase_auth_id', user.id).single();
  if (error) throw error;
  return data;
};

const getRooms = async (params: Record<string, any> = {}) => {
  let query = supabase()
    .from('Room')
    .select('*, owner:users!Room_owner_id_fkey(id, name, profile_picture_url, is_verified)')
    .eq('is_active', true)
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  const search = params.q || params.query || params.location;
  if (search) query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%`);
  if (params.capacity || params.guests) query = query.gte('capacity', Number(params.capacity || params.guests));
  if (params.price_min) query = query.gte('price_per_night', Number(params.price_min));
  if (params.price_max) query = query.lte('price_per_night', Number(params.price_max));
  if (params.limit) query = query.limit(Number(params.limit));

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
};

const getHostRoomIds = async (hostId: number) => {
  const { data, error } = await supabase().from('Room').select('id').eq('owner_id', hostId);
  if (error) throw error;
  return (data || []).map((room: any) => room.id);
};

const safeTableRead = async (table: string, select = '*') => {
  const { data, error } = await supabase().from(table).select(select);
  if (error) {
    if (error.code === '42P01' || error.message?.toLowerCase().includes('does not exist')) return [];
    throw error;
  }
  return data || [];
};

const handleSupabaseGet = async (url: string, config?: ApiConfig) => {
  const { pathname, searchParams } = normalizePath(url);
  const params = { ...searchParams, ...(config?.params || {}) };
  const client = supabase();

  if (pathname === '/rooms' || pathname === '/rooms/featured' || pathname === '/search' || pathname === '/search/rooms') {
    return asResponse(await getRooms(params));
  }

  if (pathname === '/rooms/saved' || pathname === '/favorites') {
    const profile = await getCurrentProfile();
    const { data, error } = await client.from('SavedRoom').select('*, Room(*)').eq('user_id', profile.id);
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/rooms/amenities') {
    const { data, error } = await client.from('amenities').select('*').order('name');
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/search/outcomes') {
    const { data, error } = await client.from('OutcomeCategory').select('*').order('name');
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/search/services') {
    const data = await safeTableRead('Service');
    return asResponse(data);
  }

  if (pathname === '/bookings' || pathname === '/bookings/my-bookings') {
    const profile = await getCurrentProfile();
    const { data, error } = await client
      .from('Booking')
      .select('*, Room(*), users(id, name, email)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/reviews/my-reviews') {
    const profile = await getCurrentProfile();
    const { data, error } = await client.from('Review').select('*, Booking(*), Room(*)').eq('user_id', profile.id);
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/notifications') {
    const profile = await getCurrentProfile();
    const { data, error } = await client.from('Notification').select('*').eq('user_id', profile.id).order('created_at', { ascending: false });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/host/properties') {
    const profile = await getCurrentProfile();
    const { data, error } = await client.from('Room').select('*').eq('owner_id', profile.id).order('created_at', { ascending: false });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/host/dashboard-stats') {
    const profile = await getCurrentProfile();
    const roomIds = await getHostRoomIds(profile.id);
    const bookings = roomIds.length
      ? await client.from('Booking').select('id,total_amount,status').in('room_id', roomIds)
      : { data: [], error: null };
    if (bookings.error) throw bookings.error;
    return asResponse({
      total_properties: roomIds.length,
      total_bookings: bookings.data?.length || 0,
      total_revenue: (bookings.data || []).reduce((sum: number, booking: any) => sum + Number(booking.total_amount || 0), 0),
    });
  }

  if (pathname === '/admin/dashboard-stats') {
    const [rooms, bookings, users] = await Promise.all([
      client.from('Room').select('id, price_per_night, is_active'),
      client.from('Booking').select('id, total_amount, status'),
      client.from('users').select('id, role'),
    ]);
    if (rooms.error) throw rooms.error;
    if (bookings.error) throw bookings.error;
    if (users.error) throw users.error;

    return asResponse({
      totalRooms: rooms.data?.length || 0,
      activeRooms: (rooms.data || []).filter((room: any) => room.is_active).length,
      totalBookings: bookings.data?.length || 0,
      totalRevenue: (bookings.data || []).reduce((sum: number, booking: any) => sum + Number(booking.total_amount || 0), 0),
      totalUsers: users.data?.length || 0,
      hosts: (users.data || []).filter((user: any) => user.role === 'HOST').length,
      clients: (users.data || []).filter((user: any) => user.role === 'CLIENT').length,
    });
  }

  if (pathname === '/host/payments' || pathname === '/host/reports-data') {
    const profile = await getCurrentProfile();
    const roomIds = await getHostRoomIds(profile.id);
    if (!roomIds.length) return asResponse([]);
    const { data, error } = await client.from('Booking').select('*, Payment(*)').in('room_id', roomIds);
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/admin/expenses') {
    const { data, error } = await client.from('Expense').select('*').order('expense_date', { ascending: false });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/admin/expense-categories') {
    return asResponse([
      { name: 'maintenance', label: 'Maintenance' },
      { name: 'cleaning', label: 'Cleaning' },
      { name: 'utilities', label: 'Utilities' },
      { name: 'supplies', label: 'Supplies' },
      { name: 'marketing', label: 'Marketing' },
      { name: 'other', label: 'Other' },
    ]);
  }

  if (pathname === '/host/cohosts') {
    const data = await safeTableRead('CoHost');
    return asResponse(data);
  }

  if (pathname === '/subscriptions/plans') {
    const { data, error } = await client.from('Plan').select('*').order('price', { ascending: true });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/subscriptions/me' || pathname === '/subscriptions/current' || pathname === '/subscriptions/usage') {
    const profile = await getCurrentProfile();
    const { data, error } = await client.from('Subscription').select('*, Plan(*)').eq('user_id', profile.id).maybeSingle();
    if (error) throw error;
    return asResponse(data || null);
  }

  if (pathname === '/subscriptions/upgrades' || pathname === '/subscriptions/downgrades') {
    return asResponse([]);
  }

  if (pathname === '/admin/users' || pathname === '/admin/clients' || pathname === '/admin/team') {
    const { data, error } = await client.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/admin/experiences' || pathname === '/experiences/categories') {
    const { data, error } = await client.from('Experience').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return asResponse(data || []);
  }

  if (pathname === '/admin/checkin-events') {
    const { data, error } = await client
      .from('Booking')
      .select('id, check_in, check_out, status, payment_status, Room(id, name, address), users(id, name, email, phone)')
      .order('check_in', { ascending: true })
      .limit(50);

    if (error) throw error;
    return asResponse(
      (data || []).map((booking: any) => ({
        id: booking.id,
        booking_id: booking.id,
        guest_name: booking.users?.name || 'Guest',
        room_name: booking.Room?.name || 'Room',
        property_address: booking.Room?.address || '',
        scheduled_time: booking.check_in,
        status: booking.status === 'checked_in' ? 'completed' : 'pending',
        payment_status: booking.payment_status || 'pending',
        guest_phone: booking.users?.phone || '',
        guest_email: booking.users?.email || '',
        alerts: [],
      })),
    );
  }

  return null;
};

const handleSupabaseWrite = async (method: 'post' | 'put' | 'patch' | 'delete', url: string, data?: any) => {
  const { pathname } = normalizePath(url);
  const client = supabase();

  if (method === 'post' && (pathname === '/favorites' || pathname === '/rooms/saved')) {
    const profile = await getCurrentProfile();
    const roomId = data?.roomId || data?.room_id;
    const result = await client
      .from('SavedRoom')
      .upsert({ user_id: profile.id, room_id: roomId }, { onConflict: 'user_id,room_id' })
      .select('*')
      .single();
    if (result.error) throw result.error;
    return asResponse(result.data, 201);
  }

  if (method === 'post' && pathname === '/host/properties') {
    const profile = await getCurrentProfile();
    const result = await client.from('Room').insert({ ...data, owner_id: profile.id }).select('*').single();
    if (result.error) throw result.error;
    return asResponse(result.data, 201);
  }

  const hostPropertyMatch = pathname.match(/^\/host\/properties\/(\d+)(?:\/(publish|unpublish))?$/);
  if (hostPropertyMatch) {
    const id = Number(hostPropertyMatch[1]);
    const action = hostPropertyMatch[2];

    if (method === 'delete') {
      const result = await client.from('Room').delete().eq('id', id);
      if (result.error) throw result.error;
      return asResponse({ success: true });
    }

    const update =
      action === 'publish'
        ? { is_published: true, is_active: true }
        : action === 'unpublish'
          ? { is_published: false }
          : data || {};

    const result = await client.from('Room').update(update).eq('id', id).select('*').single();
    if (result.error) throw result.error;
    return asResponse(result.data);
  }

  if (method === 'post' && pathname === '/bookings') {
    const profile = await getCurrentProfile();
    const result = await client.from('Booking').insert({ ...data, user_id: profile.id, status: data?.status || 'pending' }).select('*').single();
    if (result.error) throw result.error;
    return asResponse(result.data, 201);
  }

  const roomMatch = pathname.match(/^\/rooms\/(\d+)$/);
  if (roomMatch) {
    const id = Number(roomMatch[1]);
    if (method === 'delete') {
      const result = await client.from('Room').delete().eq('id', id);
      if (result.error) throw result.error;
      return asResponse({ success: true });
    }
    const result = await client.from('Room').update(data || {}).eq('id', id).select('*').single();
    if (result.error) throw result.error;
    return asResponse(result.data);
  }

  const bookingStatusMatch = pathname.match(/^\/bookings\/(\d+)\/status$/);
  if ((method === 'patch' || method === 'put') && bookingStatusMatch) {
    const result = await client
      .from('Booking')
      .update({ status: data?.status })
      .eq('id', Number(bookingStatusMatch[1]))
      .select('*')
      .single();
    if (result.error) throw result.error;
    return asResponse(result.data);
  }

  if (method === 'post' && pathname === '/bookings/service') {
    const profile = await getCurrentProfile();
    const result = await client
      .from('ServiceBooking')
      .insert({ ...data, user_id: profile.id, status: data?.status || 'pending' })
      .select('*')
      .single();

    if (result.error) {
      if (result.error.code === '42P01' || result.error.message?.toLowerCase().includes('does not exist')) {
        return asResponse({ success: true, pending_schema: 'ServiceBooking' }, 201);
      }
      throw result.error;
    }
    return asResponse(result.data, 201);
  }

  if ((method === 'post' || method === 'patch') && (pathname === '/notifications/mark-all-read' || pathname === '/notifications/read-all')) {
    const profile = await getCurrentProfile();
    const result = await client.from('Notification').update({ is_read: true }).eq('user_id', profile.id).select('*');
    if (result.error) throw result.error;
    return asResponse(result.data || []);
  }

  if ((method === 'post' || method === 'patch') && pathname === '/notifications/clear-old') {
    const profile = await getCurrentProfile();
    const result = await client.from('Notification').delete().eq('user_id', profile.id).eq('is_read', true);
    if (result.error) throw result.error;
    return asResponse({ success: true });
  }

  if (method === 'post' && pathname === '/admin/experiences') {
    const result = await client.from('Experience').insert(data).select('*').single();
    if (result.error) throw result.error;
    return asResponse(result.data, 201);
  }

  if (method === 'post' && pathname === '/admin/expenses') {
    const profile = await getCurrentProfile();
    const result = await client
      .from('Expense')
      .insert({
        ...data,
        owner_id: data?.owner_id || profile.id,
        amount: Number(data?.amount || 0),
      })
      .select('*')
      .single();
    if (result.error) throw result.error;
    return asResponse(result.data, 201);
  }

  const expenseDeleteMatch = pathname.match(/^\/admin\/expenses\/(\d+)$/);
  if (method === 'delete' && expenseDeleteMatch) {
    const result = await client.from('Expense').delete().eq('id', Number(expenseDeleteMatch[1]));
    if (result.error) throw result.error;
    return asResponse({ success: true });
  }

  const reviewMatch = pathname.match(/^\/reviews\/(\d+)$/);
  if (reviewMatch) {
    const id = Number(reviewMatch[1]);
    if (method === 'delete') {
      const result = await client.from('Review').delete().eq('id', id);
      if (result.error) throw result.error;
      return asResponse({ success: true });
    }
    const result = await client.from('Review').update(data || {}).eq('id', id).select('*').single();
    if (result.error) throw result.error;
    return asResponse(result.data);
  }

  if (method === 'post' && pathname.startsWith('/admin/checkin-events/')) {
    return asResponse({ success: true });
  }

  if (method === 'post' && pathname === '/host/cohosts') {
    const result = await client.from('CoHost').insert(data).select('*').single();
    if (result.error) {
      if (result.error.code === '42P01' || result.error.message?.toLowerCase().includes('does not exist')) {
        return asResponse({ success: true, pending_schema: 'CoHost' }, 201);
      }
      throw result.error;
    }
    return asResponse(result.data, 201);
  }

  const cohostDeleteMatch = pathname.match(/^\/host\/cohosts\/(\d+)$/);
  if (method === 'delete' && cohostDeleteMatch) {
    const result = await client.from('CoHost').delete().eq('id', Number(cohostDeleteMatch[1]));
    if (result.error && !(result.error.code === '42P01' || result.error.message?.toLowerCase().includes('does not exist'))) {
      throw result.error;
    }
    return asResponse({ success: true });
  }

  if (method === 'post' && pathname.startsWith('/subscriptions/')) {
    const profile = await getCurrentProfile();
    const planId = data?.plan_id || data?.planId;
    if (pathname.includes('cancel')) {
      const result = await client.from('Subscription').update({ status: 'cancelled' }).eq('user_id', profile.id).select('*').maybeSingle();
      if (result.error) throw result.error;
      return asResponse(result.data);
    }
    if (pathname.includes('resume')) {
      const result = await client.from('Subscription').update({ status: 'active' }).eq('user_id', profile.id).select('*').maybeSingle();
      if (result.error) throw result.error;
      return asResponse(result.data);
    }
    if (planId) {
      const result = await client
        .from('Subscription')
        .upsert({ user_id: profile.id, plan_id: planId, status: 'active' }, { onConflict: 'user_id' })
        .select('*')
        .single();
      if (result.error) throw result.error;
      return asResponse(result.data, 201);
    }
  }

  return null;
};

const api = {
  defaults: backend.defaults,
  interceptors: backend.interceptors,

  async get(url: string, config?: ApiConfig) {
    if (!config?.skipSupabase && typeof window !== 'undefined') {
      const direct = await handleSupabaseGet(url, config);
      if (direct) return direct;
    }
    return backend.get(url, config);
  },

  async post(url: string, data?: any, config?: ApiConfig) {
    if (!config?.skipSupabase && typeof window !== 'undefined') {
      const direct = await handleSupabaseWrite('post', url, data);
      if (direct) return direct;
    }
    return backend.post(url, data, config);
  },

  async put(url: string, data?: any, config?: ApiConfig) {
    if (!config?.skipSupabase && typeof window !== 'undefined') {
      const direct = await handleSupabaseWrite('put', url, data);
      if (direct) return direct;
    }
    return backend.put(url, data, config);
  },

  async patch(url: string, data?: any, config?: ApiConfig) {
    if (!config?.skipSupabase && typeof window !== 'undefined') {
      const direct = await handleSupabaseWrite('patch', url, data);
      if (direct) return direct;
    }
    return backend.patch(url, data, config);
  },

  async delete(url: string, config?: ApiConfig) {
    if (!config?.skipSupabase && typeof window !== 'undefined') {
      const direct = await handleSupabaseWrite('delete', url);
      if (direct) return direct;
    }
    return backend.delete(url, config);
  },
};

export default api;
