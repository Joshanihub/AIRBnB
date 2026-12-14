import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

/**
 * Zod request validation middleware factory.
 * Usage: router.post('/endpoint', validateRequest({ body: schema }), controller)
 */
export function validateRequest(schemas: {
  body?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as Record<string, string>;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as Record<string, string>;
      }
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          code: 'VALIDATION_ERROR',
          details: err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
        return;
      }
      next(err);
    }
  };
}

// ─── Shared Schemas ──────────────────────────────────────────────────────────

export const uuidParam = z.object({
  id: z.string().uuid('Invalid UUID'),
});

// Validates any single-key params object where the value must be a UUID
export const anyUuidParams = z.record(z.string().uuid('Invalid UUID'));

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ─── Auth Schemas ─────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().optional(),
  role: z.enum(['guest', 'host']).default('guest'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Password confirmation must be at least 8 characters'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match',
});

export const otpRequestSchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number'),
});

export const otpVerifySchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number'),
  code: z.string().length(6, 'OTP must be 6 digits'),
});

// ─── Booking Schemas ─────────────────────────────────────────────────────────

export const createBookingSchema = z.object({
  room_id: z.string().uuid('Invalid room ID'),
  check_in: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  check_out: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  guests_count: z.coerce.number().int().min(1).max(20).optional(),
  total_amount: z.coerce.number().positive('Total amount must be positive').optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled']),
  reason: z.string().max(500).optional(),
});

// ─── Room Schemas ─────────────────────────────────────────────────────────────

export const createRoomSchema = z.object({
  title: z.string().min(3).max(150),
  description: z.string().min(20).max(2000).optional(),
  price_per_night: z.coerce.number().positive(),
  max_guests: z.coerce.number().int().min(1).max(30).optional(),
  bedrooms: z.coerce.number().int().min(0).max(20).optional(),
  beds: z.coerce.number().int().min(1).max(50).optional(),
  baths: z.coerce.number().min(0).max(20).optional(),
  location: z.string().max(500).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  category: z.string().max(100).optional(),
  currency: z.string().max(3).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
});

export const updateRoomSchema = createRoomSchema.partial();

// ─── Message Schemas ──────────────────────────────────────────────────────────

export const sendMessageSchema = z.object({
  recipient_id: z.string().uuid('Invalid recipient ID'),
  content: z.string().min(1, 'Message cannot be empty').max(5000),
  message_type: z.enum(['text', 'image', 'file']).default('text'),
  room_id: z.string().uuid().optional(),
  booking_id: z.string().uuid().optional(),
});

// ─── Review Schemas ───────────────────────────────────────────────────────────

export const createReviewSchema = z.object({
  room_id: z.string().uuid('Invalid room ID'),
  booking_id: z.string().uuid('Invalid booking ID'),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(10, 'Review must be at least 10 characters').max(2000),
  cleanliness_rating: z.coerce.number().int().min(1).max(5).optional(),
  accuracy_rating: z.coerce.number().int().min(1).max(5).optional(),
  location_rating: z.coerce.number().int().min(1).max(5).optional(),
  value_rating: z.coerce.number().int().min(1).max(5).optional(),
});

// ─── Payment Schemas ──────────────────────────────────────────────────────────

export const initiateMpesaSchema = z.object({
  booking_id: z.string().uuid('Invalid booking ID'),
  phone: z.string().regex(/^(?:\+254|0)(7|1)[0-9]{8}$/, 'Invalid Kenyan phone number'),
  amount: z.coerce.number().positive().optional(),
});

// ─── User Schemas ─────────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/).optional(),
  location: z.string().max(200).optional(),
  languages: z.array(z.string()).max(10).optional(),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8, 'New password must be at least 8 characters'),
});

export const blockUserSchema = z.object({
  blockedUserId: z.string().uuid('Invalid user ID to block'),
});

export const unblockUserSchema = z.object({
  unblockedUserId: z.string().uuid('Invalid user ID to unblock'),
});

export const updateCoHostPermissionsSchema = z.record(z.boolean());

