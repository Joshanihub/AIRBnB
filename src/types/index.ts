export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'client' | 'admin';
  profile_picture_url?: string;
  preferred_language?: string;
  created_at?: string;
}

export interface Service {
  id: number;
  name: string;
}

export interface Room {
  id: number;
  name: string;
  price_per_night: number;
  capacity: number;
  is_active: boolean;
  address?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  images?: string[];
  services?: Service[];
  is_saved?: boolean;
  isGuestFavorite?: boolean;
  avgRating?: number;
  bedrooms?: number;
}

export interface Experience {
  id: number;
  name: string;
  description: string;
  category: 'safari' | 'activity' | 'tour' | 'water_sport';
  price: number;
  duration: string;
  address: string;
  latitude: number;
  longitude: number;
  images: string[];
  is_active: boolean;
  created_at?: string;
}

export type BookingStatus = 'pending' | 'paid' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';

export interface Booking {
  id: number;
  user_id: number;
  room_id: number;
  experience_id?: number;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  total_amount: number;
  created_at?: string;
  room_name?: string;
  experience_name?: string;
  user_name?: string;
  payment_status?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface Payment {
  id: number;
  booking_id: number;
  mpesa_transaction_id: string;
  phone: string;
  amount: number;
  status: PaymentStatus;
  paid_at?: string;
  user_name?: string;
}

export interface Expense {
  id: number;
  category: string;
  amount: number;
  expense_date: string;
  notes?: string;
}

export interface Review {
  id: number;
  booking_id: number;
  user_id: number;
  rating: number;
  comment: string;
  is_visible: boolean;
  created_at?: string;
  user_name?: string;
}

export interface DashboardStats {
  monthlyRevenue: number;
  monthlyExpenses: number;
  profit: number;
  clientsThisMonth: number;
  revenueExpensesData: { name: string; revenue: number; expenses: number }[];
  bookingsTrendData: { name: string; bookings: number }[];
}
