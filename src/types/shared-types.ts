/**
 * Shared Frontend Platform Types
 * Used across web and mobile to ensure consistency
 */

// Standardized roles across platforms
export enum UserRole {
  CLIENT = 'client',
  HOST = 'host', 
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
  SUPPORT = 'support',
}

// Legacy mobile compatibility (uppercase versions)
export enum MobileUserRole {
  CLIENT = 'CLIENT',
  HOST = 'HOST',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  SUPPORT = 'SUPPORT',
}

// User interface with shared fields
export interface SharedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  phone?: string;
  role: UserRole;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  language: string;
  currency: string;
  notifications: NotificationPreferences;
  privacy: PrivacyPreferences;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  marketing: boolean;
  bookingUpdates: boolean;
  messages: boolean;
  reviews: boolean;
}

export interface PrivacyPreferences {
  showProfile: boolean;
  showEmail: boolean;
  showPhone: boolean;
  allowMessages: boolean;
}

// Property/Service/Experience base interface
export interface BaseListing {
  id: string;
  title: string;
  description: string;
  images: ListingImage[];
  location: Location;
  pricing: Pricing;
  availability: Availability;
  host: HostInfo;
  reviews: ReviewSummary;
  tags: string[];
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ListingImage {
  id: string;
  url: string;
  alt?: string;
  isPrimary: boolean;
  order: number;
}

export interface Location {
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  timezone?: string;
}

export interface Pricing {
  basePrice: number;
  currency: string;
  pricingModel: 'fixed' | 'per_night' | 'per_person' | 'per_hour';
  discounts?: Discount[];
  fees?: Fee[];
  taxes?: Tax[];
}

export interface Discount {
  type: 'percentage' | 'fixed';
  value: number;
  conditions?: string[];
  validUntil?: string;
}

export interface Fee {
  type: 'cleaning' | 'service' | 'booking' | 'processing';
  amount: number;
  currency: string;
  description: string;
}

export interface Tax {
  type: 'vat' | 'sales_tax' | 'occupancy' | 'tourism';
  rate: number;
  description: string;
}

export interface Availability {
  isAvailable: boolean;
  availableDates?: string[];
  blockedDates?: string[];
  minStay?: number;
  maxStay?: number;
  checkInTime?: string;
  checkOutTime?: string;
}

export interface HostInfo {
  id: string;
  name: string;
  avatar?: string;
  rating?: number;
  responseRate?: number;
  responseTime?: string;
  isSuperhost?: boolean;
  joinedAt?: string;
}

// Service interface for unified platform
export interface Service {
  id: string;
  title: string;
  description: string;
  base_price: number;
  currency: string;
  avg_rating?: number;
  review_count?: number;
  booking_count?: number;
  isGuestFavorite?: boolean;
  provider?: HostInfo | null;
  category: {
    id: string;
    name: string;
    icon: string;
  };
  images?: {
    id: string;
    image_url: string;
    publicId?: string;
    is_primary: boolean;
  }[];
  duration_minutes?: number;
  pricing_type: string;
  is_mobile_service: boolean;
  service_area?: string;
  auto_confirm: boolean;
  status: ListingStatus;
  max_capacity?: number;
  location?: Location;
  availability?: Availability[];
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  ratings: {
    cleanliness: number;
    communication: number;
    checkin: number;
    accuracy: number;
    location: number;
    value: number;
  };
}

export enum ListingStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  ARCHIVED = 'archived',
}

// Booking interface
export interface Booking {
  id: string;
  listingId: string;
  listingType: 'property' | 'service' | 'experience';
  userId: string;
  hostId: string;
  dates: BookingDates;
  pricing: BookingPricing;
  status: BookingStatus;
  guests: GuestInfo;
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  confirmedAt?: string;
}

export interface BookingDates {
  startDate: string;
  endDate: string;
  duration: number; // in nights/hours depending on type
  checkInTime?: string;
  checkOutTime?: string;
}

export interface BookingPricing {
  basePrice: number;
  totalAmount: number;
  currency: string;
  breakdown: {
    accommodation: number;
    fees: number;
    taxes: number;
    discounts: number;
  };
}

export interface GuestInfo {
  adults: number;
  children?: number;
  infants?: number;
  pets?: number;
  names?: string[];
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked_in',
  CHECKED_OUT = 'checked_out',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  NO_SHOW = 'no_show',
}

// Notification interface
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
  expiresAt?: string;
}

export enum NotificationType {
  BOOKING_CONFIRMED = 'booking_confirmed',
  BOOKING_CANCELLED = 'booking_cancelled',
  BOOKING_REMINDER = 'booking_reminder',
  MESSAGE_RECEIVED = 'message_received',
  REVIEW_RECEIVED = 'review_received',
  PAYMENT_SUCCESS = 'payment_success',
  PAYMENT_FAILED = 'payment_failed',
  SYSTEM_UPDATE = 'system_update',
  MARKETING = 'marketing',
}

// Review interface
export interface Review {
  id: string;
  bookingId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  listingId: string;
  rating: number;
  comment: string;
  images?: string[];
  response?: {
    text: string;
    createdAt: string;
    respondedBy: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Search and filter interfaces
export interface SearchFilters {
  query?: string;
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: {
    adults: number;
    children: number;
    infants: number;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  amenities?: string[];
  listingType?: ('property' | 'service' | 'experience')[];
  instantBook?: boolean;
  superhost?: boolean;
  rating?: number;
  page?: number;
  limit?: number;
  sortBy?: 'relevance' | 'price_low' | 'price_high' | 'rating' | 'newest';
}

export interface SearchResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  facets?: Record<string, any>;
}

// API Response interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      hasMore: boolean;
    };
    timestamp: string;
    requestId: string;
  };
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  details?: any;
}

// Environment configuration
export interface EnvironmentConfig {
  apiUrl: string;
  wsUrl?: string;
  environment: 'development' | 'staging' | 'production';
  enableDebugMode: boolean;
  enableMockData: boolean;
  features: {
    newBookingFlow: boolean;
    enhancedSearch: boolean;
    realTimeMessaging: boolean;
    analytics: boolean;
  };
}

// Currency and locale
export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  decimalDigits: number;
  rate: number;
}

export interface LocaleInfo {
  code: string;
  name: string;
  nativeName: string;
  rtl: boolean;
  currency: string;
}

// Messaging interfaces for unified platform
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'image' | 'file' | 'location' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  attachments?: {
    type: 'image' | 'file';
    url: string;
    name: string;
    size: number;
  }[];
  metadata?: {
    bookingId?: string;
    propertyTitle?: string;
    location?: { lat: number; lng: number; address: string };
  };
  replyTo?: string;
  reactions?: {
    emoji: string;
    userId: string;
    timestamp: Date;
  }[];
}

export interface Conversation {
  id: string;
  participants: {
    id: string;
    name: string;
    avatar: string;
    role: 'guest' | 'host' | 'admin' | 'support';
    isOnline: boolean;
    lastSeen?: Date;
    typing: boolean;
  }[];
  lastMessage: Message;
  unreadCount: number;
  isArchived: boolean;
  isPinned: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Badge and status utilities
export interface BadgeConfig {
  type: 'status' | 'rating' | 'feature' | 'discount';
  variant: 'default' | 'primary' | 'success' | 'warning' | 'error';
  text: string;
  icon?: string;
  condition?: (item: any) => boolean;
}

// All types are already exported with their interface declarations
