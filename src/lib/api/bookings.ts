import apiClient from '@/lib/api-client';

export interface Booking {
  id: string;
  room_id: string;
  guest_id: string;
  check_in: string;
  check_out: string;
  status: 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';
  total_price: number;
  guests: number;
  created_at: string;
  room?: {
    id: string;
    title: string;
    location?: string;
    images?: { url: string; is_primary: boolean }[];
  };
  guest?: {
    id: string;
    full_name: string;
    email: string;
    phone_number?: string;
    avatar_url?: string;
  };
}

export interface BookingListResponse {
  success: boolean;
  data: Booking[];
}

export interface BookingResponse {
  success: boolean;
  data: Booking;
}

/**
 * Get bookings for the current user (as a guest)
 */
export async function getMyBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get<BookingListResponse>('/api/v1/bookings/my');
  return data.data || [];
}

/**
 * Get bookings for properties owned by the current user (as a host)
 */
export async function getHostBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get<BookingListResponse>('/api/v1/bookings/host');
  return data.data || [];
}

/**
 * Update booking status (host action)
 */
export async function updateBookingStatus(
  bookingId: string,
  status: 'CONFIRMED' | 'CANCELLED' | 'CHECKED_IN' | 'CHECKED_OUT'
): Promise<Booking> {
  const { data } = await apiClient.patch<BookingResponse>(
    `/api/v1/bookings/${bookingId}/status`,
    { status }
  );
  return data.data;
}

/**
 * Get a single booking by ID
 */
export async function getBookingById(bookingId: string): Promise<Booking> {
  const { data } = await apiClient.get<BookingResponse>(`/api/v1/bookings/${bookingId}`);
  return data.data;
}
