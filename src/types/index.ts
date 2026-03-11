/**
 * Canonical application-wide role model.
 * All frontends should normalize backend roles into this union.
 */
export type Role = 'client' | 'super_admin' | 'admin' | 'gatekeeper' | 'staff' | 'host';

/**
 * Permission system - defines granular permissions
 */
export type Permission = 
  | 'listings:create'
  | 'listings:update'
  | 'listings:delete'
  | 'listings:publish'
  | 'listings:view_any'
  | 'bookings:create'
  | 'bookings:update'
  | 'bookings:cancel'
  | 'bookings:view_any'
  | 'users:assign_role'
  | 'users:impersonate'
  | 'users:view_any'
  | 'payments:process'
  | 'payments:view_any'
  | 'subscriptions:manage'
  | 'analytics:view'
  | 'system:configure'
  | 'audit:view'
  | 'messages:moderate';

/**
 * User with roles and permissions
 */
export interface AuthenticatedUser extends User {
  roles: Role[];
  permissions: Permission[];
  assignedRoles?: UserRoleAssignment[];
}

/**
 * Role assignment with metadata
 */
export interface UserRoleAssignment {
  role: Role;
  assignedBy: number;
  assignedAt: string;
}

/**
 * Permission check result
 */
export interface PermissionResult {
  hasPermission: boolean;
  reason?: string;
  requiredPermission?: Permission;
  userRoles?: Role[];
}

export interface TrustFactor {
  hostScore: number;
  hostVerified: boolean;
  listingScore: number;
  badges?: string[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  profile_picture_url?: string;
  preferred_language?: string;
  preferred_currency?: string;
  trust_score?: number;
  is_verified?: boolean;
  loyalty_points?: number;
  created_at?: string;
  bookings?: Booking[];
  // Host-specific fields
  business_name?: string;
  business_phone?: string;
  bank_account_number?: string;
  payout_preference?: string;
  host_approved?: boolean;
}

export interface Service {
  id: number;
  name: string;
}

export interface Room {
  id: number;
  name: string;
  price_per_night: number;
  currency: string;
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
  beds?: number;
  baths?: number;
  experience_tags?: string[];
  outcomes?: Record<string, number>;
  trustFactor?: TrustFactor;
  owner?: Partial<User>;
  reviews?: Review[];
  is_spotlight?: boolean;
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
  currency: string;
  created_at?: string;
  room_name?: string;
  experience_name?: string;
  user_name?: string;
  payment_status?: string;
  guest_feedback_tags?: string[];
}

export type PaymentStatus = 'pending' | 'paid' | 'completed' | 'failed' | 'refunded' | 'partially_refunded';

export interface Payment {
  id: number;
  booking_id: number;
  mpesa_transaction_id?: string;
  phone?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paid_at?: string;
  created_at?: string;
  user_name?: string;
  Booking?: {
    users: {
      id: number;
      name: string;
    };
    Room: {
      id: number;
      name: string;
    };
  };
}

export interface Review {
  id: number;
  booking_id: number;
  user_id: number;
  rating: number;
  comment: string;
  is_visible: boolean;
  is_detailed: boolean;
  sentiment_score?: number;
  created_at?: string;
  user_name?: string;
  user?: Partial<User>;
  host_replies?: HostReply[];
}

export interface HostReply {
  id: number;
  content: string;
  created_at: string;
  host: { name: string };
}

export interface Expense {
  id: number;
  owner_id: number;
  category: string;
  amount: number;
  expense_date: string;
  notes?: string;
  created_at?: string;
}

export interface DashboardStats {
  total_users: number;
  total_rooms: number;
  total_bookings: number;
  total_payments: number;
  total_revenue: number;
}

export interface OutcomeCategory {
  id: string;
  label: string;
  icon: string;
}
