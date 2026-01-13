export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'admin';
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
  // UI-specific fields (may be joined or separate in real API)
  description?: string;
  images?: string[];
  services?: Service[];
}

export type BookingStatus = 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'completed';

export interface Booking {
  id: number;
  user_id: number;
  room_id: number;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  total_amount: number;
  created_at?: string;
  // For UI convenience
  room_name?: string;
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
  // For UI convenience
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
  // For UI convenience
  user_name?: string;
}

export interface MarketingOptIn {
  id: number;
  user_id: number;
  channel: 'sms' | 'email';
  opted_in: boolean;
  created_at?: string;
}

export interface DashboardStats {
  monthlyRevenue: number;
  monthlyExpenses: number;
  profit: number;
  clientsThisMonth: number;
  revenueExpensesData: { name: string; revenue: number; expenses: number }[];
  bookingsTrendData: { name: string; bookings: number }[];
}
