/**
 * Bookings API Routes
 * Handles all booking operations with proper authorization
 */

import { Router } from 'express';
import { BookingService } from '../../services/booking.service.js';
import { requireAuth, requireRole, requireClientOrHost, AuthenticatedRequest } from '../../middleware/enhanced-rbac.middleware.js';
import { validateRequest } from '../../middleware/validation.middleware.js';
import { 
  CreateBookingSchema, 
  CancelBookingSchema,
  BookingFiltersSchema 
} from '../../validation/schemas.js';
import { Role, BookingStatus } from '@prisma/client';
import prisma from '../../config/db.js';

const router = Router();
const bookingService = new BookingService();

/**
 * @route   POST /api/bookings
 * @desc    Create a new booking
 * @access  CLIENT only
 */
router.post(
  '/',
  requireAuth,
  requireRole(Role.CLIENT),
  validateRequest(CreateBookingSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const booking = await bookingService.createBooking({
        userId: req.user!.id,
        ...req.body
      });

      res.status(201).json({
        success: true,
        data: booking,
        message: 'Booking created successfully. Please complete payment.'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/bookings/my-bookings
 * @desc    Get user's bookings
 * @access  CLIENT only
 */
router.get(
  '/my-bookings',
  requireAuth,
  requireRole(Role.CLIENT),
  validateRequest(BookingFiltersSchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await bookingService.getUserBookings(
        req.user!.id,
        req.query.status as BookingStatus
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/bookings/:id
 * @desc    Get booking details
 * @access  Booking owner, Host, or Admin
 */
router.get(
  '/:id',
  requireAuth,
  requireClientOrHost,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const booking = await bookingService.getBookingById(
        parseInt(req.params.id),
        req.user!.id
      );

      res.json({
        success: true,
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/bookings/:id/cancel
 * @desc    Cancel a booking
 * @access  CLIENT (booking owner)
 */
router.post(
  '/:id/cancel',
  requireAuth,
  requireRole(Role.CLIENT),
  validateRequest(CancelBookingSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await bookingService.cancelBooking(
        parseInt(req.params.id),
        req.user!.id
      );

      res.json({
        success: true,
        data: result,
        message: 'Booking cancelled successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/bookings/:id/check-in
 * @desc    Check-in a guest
 * @access  HOST only
 */
router.post(
  '/:id/check-in',
  requireAuth,
  requireRole(Role.HOST),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // Get host info from user table
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id }
      });

      if (!user || user.role !== 'HOST') {
        return res.status(403).json({
          success: false,
          error: 'Host profile not found'
        });
      }

      const booking = await bookingService.checkInGuest(
        parseInt(req.params.id),
        user.id
      );

      res.json({
        success: true,
        data: booking,
        message: 'Guest checked in successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/bookings/:id/check-out
 * @desc    Check-out a guest
 * @access  HOST only
 */
router.post(
  '/:id/check-out',
  requireAuth,
  requireRole(Role.HOST),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id }
      });

      if (!user || user.role !== 'HOST') {
        return res.status(403).json({
          success: false,
          error: 'Host profile not found'
        });
      }

      const booking = await bookingService.checkOutGuest(
        parseInt(req.params.id),
        user.id
      );

      res.json({
        success: true,
        data: booking,
        message: 'Guest checked out successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
