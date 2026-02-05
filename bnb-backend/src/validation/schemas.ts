/**
 * Validation Schemas using Zod
 * Production-ready input validation for all API endpoints
 */

import { z } from 'zod';
import { Role, AuthProvider, BookingStatus, PaymentStatus } from '@prisma/client';

// ============================================
// COMMON SCHEMAS
// ============================================

export const UUIDSchema = z.string().uuid();

export const EmailSchema = z.string().email().toLowerCase().trim();

export const PhoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format');

export const PasswordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[@$!%*?&]/, 'Password must contain at least one special character');

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

export const DateRangeSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date()
}).refine(data => data.endDate > data.startDate, {
  message: 'End date must be after start date'
});

// ============================================
// AUTH SCHEMAS
// ============================================

export const RegisterSchema = z.object({
  email: EmailSchema.optional(),
  phone: PhoneSchema.optional(),
  password: PasswordSchema.optional(),
  role: z.nativeEnum(UserRole).refine(val => val !== UserRole.SUPER_ADMIN, {
    message: 'Cannot register as SUPER_ADMIN'
  }),
  authProvider: z.nativeEnum(AuthProvider),
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  googleId: z.string().optional()
}).refine(data => {
  if (data.authProvider === AuthProvider.EMAIL) {
    return !!data.email && !!data.password;
  }
  if (data.authProvider === AuthProvider.PHONE) {
    return !!data.phone;
  }
  if (data.authProvider === AuthProvider.GOOGLE) {
    return !!data.email && !!data.googleId;
  }
  return false;
}, {
  message: 'Invalid authentication credentials for provider'
});

export const LoginSchema = z.object({
  email: EmailSchema.optional(),
  phone: PhoneSchema.optional(),
  password: PasswordSchema.optional(),
  googleToken: z.string().optional(),
  otp: z.string().length(6).optional()
}).refine(data => {
  return (data.email && data.password) ||
         (data.phone && data.otp) ||
         (data.email && data.googleToken);
}, {
  message: 'Invalid login credentials'
});

export const ChangePasswordSchema = z.object({
  currentPassword: PasswordSchema,
  newPassword: PasswordSchema
}).refine(data => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password'
});

export const Enable2FASchema = z.object({
  secret: z.string(),
  token: z.string().length(6)
});

// ============================================
// USER SCHEMAS
// ============================================

export const UpdateUserProfileSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  dateOfBirth: z.coerce.date().optional(),
  profileImageUrl: z.string().url().optional(),
  preferredLanguage: z.string().length(2).optional(),
  preferredCurrency: z.string().length(3).optional(),
  timezone: z.string().optional()
});

// ============================================
// HOST SCHEMAS
// ============================================

export const CreateHostProfileSchema = z.object({
  businessName: z.string().min(1).max(100).optional(),
  businessRegistration: z.string().max(50).optional(),
  taxId: z.string().max(50).optional(),
  idDocumentUrl: z.string().url(),
  idDocumentType: z.enum(['passport', 'national_id', 'drivers_license'])
});

export const UpdateHostProfileSchema = CreateHostProfileSchema.partial();

// ============================================
// PROPERTY SCHEMAS
// ============================================

export const CreatePropertySchema = z.object({
  title: z.string().min(10).max(100),
  description: z.string().min(50).max(5000),
  propertyType: z.enum(['apartment', 'house', 'villa', 'condo', 'hotel', 'resort', 'hostel', 'cottage', 'cabin']),

  // Location
  country: z.string().min(2).max(2),
  city: z.string().min(1).max(100),
  address: z.string().min(5).max(200),
  postalCode: z.string().max(20).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),

  // Capacity
  bedrooms: z.number().int().positive(),
  bathrooms: z.number().int().positive(),
  maxGuests: z.number().int().positive(),

  // Pricing
  pricePerNight: z.number().positive(),
  weekendPrice: z.number().positive().optional(),
  cleaningFee: z.number().nonnegative().default(0),
  serviceFee: z.number().nonnegative().default(0),
  securityDeposit: z.number().nonnegative().default(0),
  currency: z.string().length(3).default('USD'),

  // Rules
  minimumStay: z.number().int().positive().default(1),
  maximumStay: z.number().int().positive().optional(),
  checkInTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  checkOutTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),

  // Amenities & Features
  amenities: z.array(z.string()),
  houseRules: z.object({
    smokingAllowed: z.boolean().default(false),
    petsAllowed: z.boolean().default(false),
    eventsAllowed: z.boolean().default(false),
    childrenAllowed: z.boolean().default(true),
    quietHoursStart: z.string().optional(),
    quietHoursEnd: z.string().optional(),
    additionalRules: z.array(z.string()).optional()
  }).optional(),

  // Media
  images: z.array(z.string().url()).min(5).max(50),
  coverImageUrl: z.string().url().optional(),

  instantBooking: z.boolean().default(false)
});

export const UpdatePropertySchema = CreatePropertySchema.partial();

export const PropertySearchSchema = z.object({
  query: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  checkIn: z.coerce.date().optional(),
  checkOut: z.coerce.date().optional(),
  guests: z.coerce.number().int().positive().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  bedrooms: z.coerce.number().int().positive().optional(),
  bathrooms: z.coerce.number().int().positive().optional(),
  propertyType: z.string().optional(),
  amenities: z.array(z.string()).optional(),
  instantBooking: z.coerce.boolean().optional(),
  ...PaginationSchema.shape
});

export const UpdatePropertyStatusSchema = z.object({
  status: z.nativeEnum(PropertyStatus),
  notes: z.string().max(500).optional()
});

// ============================================
// BOOKING SCHEMAS
// ============================================

export const CreateBookingSchema = z.object({
  propertyId: UUIDSchema,
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
  adults: z.number().int().positive().default(1),
  children: z.number().int().nonnegative().default(0),
  infants: z.number().int().nonnegative().default(0),
  pets: z.number().int().nonnegative().default(0),
  specialRequests: z.string().max(500).optional()
}).refine(data => data.checkOut > data.checkIn, {
  message: 'Check-out date must be after check-in date'
}).refine(data => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return data.checkIn >= today;
}, {
  message: 'Check-in date must be in the future'
});

export const CancelBookingSchema = z.object({
  reason: z.string().min(10).max(500)
});

export const BookingFiltersSchema = z.object({
  status: z.nativeEnum(BookingStatus).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  propertyId: UUIDSchema.optional(),
  userId: UUIDSchema.optional(),
  hostId: UUIDSchema.optional(),
  ...PaginationSchema.shape
});

// ============================================
// PAYMENT SCHEMAS
// ============================================

export const InitiatePaymentSchema = z.object({
  bookingId: UUIDSchema,
  paymentMethod: z.nativeEnum(PaymentMethod),
  phoneNumber: PhoneSchema.optional(),
  cardToken: z.string().optional()
}).refine(data => {
  if (data.paymentMethod === PaymentMethod.MPESA) {
    return !!data.phoneNumber;
  }
  if (data.paymentMethod === PaymentMethod.CARD) {
    return !!data.cardToken;
  }
  return true;
}, {
  message: 'Required payment details missing'
});

export const MPesaCallbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      MerchantRequestID: z.string(),
      CheckoutRequestID: z.string(),
      ResultCode: z.number(),
      ResultDesc: z.string(),
      CallbackMetadata: z.object({
        Item: z.array(z.object({
          Name: z.string(),
          Value: z.union([z.string(), z.number()])
        }))
      }).optional()
    })
  })
});

export const RefundPaymentSchema = z.object({
  paymentId: UUIDSchema,
  amount: z.number().positive().optional(),
  reason: z.string().min(10).max(500)
});

// ============================================
// REVIEW SCHEMAS
// ============================================

export const CreateReviewSchema = z.object({
  bookingId: UUIDSchema,
  overallRating: z.number().int().min(1).max(5),
  cleanliness: z.number().int().min(1).max(5),
  accuracy: z.number().int().min(1).max(5),
  communication: z.number().int().min(1).max(5),
  location: z.number().int().min(1).max(5),
  checkIn: z.number().int().min(1).max(5),
  value: z.number().int().min(1).max(5),
  comment: z.string().min(20).max(2000).optional(),
  images: z.array(z.string().url()).max(10).optional()
});

export const HostResponseSchema = z.object({
  reviewId: UUIDSchema,
  response: z.string().min(10).max(1000)
});

export const FlagReviewSchema = z.object({
  reviewId: UUIDSchema,
  reason: z.enum(['inappropriate', 'spam', 'offensive', 'fake', 'other']),
  details: z.string().max(500).optional()
});

// ============================================
// SUBSCRIPTION SCHEMAS
// ============================================

export const UpgradeSubscriptionSchema = z.object({
  plan: z.nativeEnum(SubscriptionPlan).refine(val => val !== SubscriptionPlan.FREE, {
    message: 'Cannot upgrade to FREE plan'
  }),
  paymentMethod: z.nativeEnum(PaymentMethod),
  phoneNumber: PhoneSchema.optional()
});

export const CancelSubscriptionSchema = z.object({
  reason: z.string().min(10).max(500),
  feedback: z.string().max(1000).optional()
});

// ============================================
// ADMIN SCHEMAS
// ============================================

export const AdminUserFiltersSchema = z.object({
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.coerce.boolean().optional(),
  isVerified: z.coerce.boolean().optional(),
  search: z.string().optional(),
  ...PaginationSchema.shape
});

export const AdminHostFiltersSchema = z.object({
  verificationStatus: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional(),
  subscriptionPlan: z.nativeEnum(SubscriptionPlan).optional(),
  isSuspended: z.coerce.boolean().optional(),
  search: z.string().optional(),
  ...PaginationSchema.shape
});

export const AdminPropertyFiltersSchema = z.object({
  status: z.nativeEnum(PropertyStatus).optional(),
  isFeatured: z.coerce.boolean().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  search: z.string().optional(),
  ...PaginationSchema.shape
});

export const AdminApproveHostSchema = z.object({
  hostId: UUIDSchema,
  notes: z.string().max(500).optional()
});

export const AdminRejectHostSchema = z.object({
  hostId: UUIDSchema,
  reason: z.string().min(10).max(500)
});

export const AdminSuspendHostSchema = z.object({
  hostId: UUIDSchema.optional(),
  suspend: z.boolean(),
  reason: z.string().min(10).max(500).optional(),
  duration: z.enum(['permanent', '7days', '30days', '90days']).optional()
}).refine(data => {
  if (data.suspend && !data.reason) {
    return false;
  }
  return true;
}, {
  message: 'Reason is required when suspending'
});

export const AdminFeaturePropertySchema = z.object({
  propertyId: UUIDSchema,
  featured: z.boolean(),
  duration: z.number().int().positive().optional() // days
});

export const AdminCreateSubscriptionPlanSchema = z.object({
  name: z.string().min(1).max(50),
  plan: z.nativeEnum(SubscriptionPlan),
  displayName: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  price: z.number().nonnegative(),
  currency: z.string().length(3).default('USD'),
  billingPeriod: z.enum(['monthly', 'yearly']),
  maxProperties: z.number().int().positive(),
  maxBookingsPerMonth: z.number().int().positive(),
  maxTeamMembers: z.number().int().positive(),
  features: z.object({
    aiDynamicPricing: z.boolean(),
    analyticsDashboard: z.boolean(),
    prioritySupport: z.boolean(),
    apiAccess: z.boolean(),
    advancedAnalytics: z.boolean(),
    customBranding: z.boolean(),
    featuredListings: z.boolean(),
    aiConcierge: z.boolean()
  })
});

// ============================================
// NOTIFICATION SCHEMAS
// ============================================

export const CreateNotificationSchema = z.object({
  userId: UUIDSchema,
  type: z.enum([
    'BOOKING_CONFIRMED',
    'BOOKING_CANCELLED',
    'PAYMENT_RECEIVED',
    'PAYMENT_FAILED',
    'MESSAGE_RECEIVED',
    'REVIEW_RECEIVED',
    'PROPERTY_APPROVED',
    'PROPERTY_REJECTED',
    'SUBSCRIPTION_EXPIRING',
    'SUBSCRIPTION_RENEWED'
  ]),
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  actionUrl: z.string().url().optional()
});

export const MarkNotificationsReadSchema = z.object({
  notificationIds: z.array(UUIDSchema).min(1)
});

// ============================================
// TYPE EXPORTS
// ============================================

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreatePropertyInput = z.infer<typeof CreatePropertySchema>;
export type UpdatePropertyInput = z.infer<typeof UpdatePropertySchema>;
export type CreateBookingInput = z.infer<typeof CreateBookingSchema>;
export type InitiatePaymentInput = z.infer<typeof InitiatePaymentSchema>;
export type CreateReviewInput = z.infer<typeof CreateReviewSchema>;
export type PropertySearchInput = z.infer<typeof PropertySearchSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;
