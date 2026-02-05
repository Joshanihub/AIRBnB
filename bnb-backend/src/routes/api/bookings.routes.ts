/**
 * Bookings API Routes
 * Handles all booking operations with proper authorization
 */

import { Router } from 'express';
import { BookingService } from '../../services/booking.service';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireRole, requireClientOrHost } from '../../middleware/strict-role.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { 
  CreateBookingSchema, 
  CancelBookingSchema,
  BookingFiltersSchema 
} from '../../validation/schemas';
import { UserRole } from '@prisma/client';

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
  requireRole(UserRole.CLIENT),
  validateRequest(CreateBookingSchema),
  async (req, res, next) => {
    try {
      const booking = await bookingService.createBooking(
        req.user!.id,
        req.body
      );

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
  requireRole(UserRole.CLIENT),
  validateRequest(BookingFiltersSchema, 'query'),
  async (req, res, next) => {
    try {
      const result = await bookingService.getUserBookings(
        req.user!.id,
        req.query
      );

      res.json({
        success: true,
        data: result.bookings,
        pagination: result.pagination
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
  async (req, res, next) => {
    try {
      const booking = await bookingService.getBooking(
        req.params.id,
        req.user!.id,
        req.user!.role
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
  requireRole(UserRole.CLIENT),
  validateRequest(CancelBookingSchema),
  async (req, res, next) => {
    try {
      const result = await bookingService.cancelBooking(
        req.params.id,
        req.user!.id,
        req.body.reason
      );

      res.json({
        success: true,
        data: result,
        message: `Booking cancelled. Refund: ${result.refundPercentage}%`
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
  requireRole(UserRole.HOST),
  async (req, res, next) => {
    try {
      // Get host ID from user
      const host = await prisma.host.findUnique({
        where: { userId: req.user!.id }
      });

      if (!host) {
        return res.status(403).json({
          success: false,
          error: 'Host profile not found'
        });
      }

      const booking = await bookingService.checkIn(
        req.params.id,
        host.id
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
  requireRole(UserRole.HOST),
  async (req, res, next) => {
    try {
      const host = await prisma.host.findUnique({
        where: { userId: req.user!.id }
      });

      if (!host) {
        return res.status(403).json({
          success: false,
          error: 'Host profile not found'
        });
      }

      const booking = await bookingService.checkOut(
        req.params.id,
        host.id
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
