/**
 * Enhanced Booking Controller
 * Handles comprehensive booking operations with calendar management
 */

import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import enhancedBookingService from '../services/enhanced-booking.service.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/permissions.middleware.js';
import { Permission, Role } from '@prisma/client';
import { z } from 'zod';
import prisma from '../config/db.js';

// Validation schemas
const CreateBookingSchema = z.object({
  propertyId: z.number().int().positive(),
  checkIn: z.string().datetime(),
  checkOut: z.string().datetime(),
  guests: z.number().int().min(1).max(20),
  children: z.number().int().min(0).max(10).optional(),
  infants: z.number().int().min(0).max(5).optional(),
  pets: z.number().int().min(0).max(5).optional(),
  message: z.string().max(1000).optional(),
  is_insured: z.boolean().optional(),
  pricing_override: z.object({
    base_price: z.number().min(0).optional(),
    cleaning_fee: z.number().min(0).optional(),
    service_fee: z.number().min(0).optional()
  }).optional()
});

const CheckAvailabilitySchema = z.object({
  propertyId: z.number().int().positive(),
  checkIn: z.string().datetime(),
  checkOut: z.string().datetime()
});

const BlockDatesSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  notes: z.string().max(500).optional()
});

const CancelBookingSchema = z.object({
  reason: z.string().max(1000).optional()
});

export const checkAvailability = async (req: Request, res: Response) => {
  try {
    const validation = CheckAvailabilitySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'validation_failed',
        message: 'Invalid input data',
        errors: validation.error.errors
      });
    }

    const { propertyId, checkIn, checkOut } = validation.data;
    
    const availability = await enhancedBookingService.checkAvailability(
      propertyId,
      new Date(checkIn),
      new Date(checkOut)
    );

    res.json({
      success: true,
      data: availability
    });
  } catch (error: any) {
    logger.error('Availability check failed', { error: error.message });
    res.status(400).json({
      success: false,
      error: 'availability_check_failed',
      message: error.message
    });
  }
};

export const createBooking = async (req: Request, res: Response) => {
  try {
    const validation = CreateBookingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'validation_failed',
        message: 'Invalid input data',
        errors: validation.error.errors
      });
    }

    const bookingData = validation.data;
    const userId = (req as any).user.id;

    const booking = await enhancedBookingService.createBooking(userId, {
      propertyId: bookingData.propertyId,
      checkIn: new Date(bookingData.checkIn),
      checkOut: new Date(bookingData.checkOut),
      guests: bookingData.guests,
      children: bookingData.children,
      infants: bookingData.infants,
      pets: bookingData.pets,
      message: bookingData.message,
      is_insured: bookingData.is_insured,
      pricing_override: bookingData.pricing_override
    });

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully'
    });
  } catch (error: any) {
    logger.error('Booking creation failed', { error: error.message, userId: (req as any).user.id });
    res.status(400).json({
      success: false,
      error: 'booking_creation_failed',
      message: error.message
    });
  }
};

export const getPropertyCalendar = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'missing_dates',
        message: 'Start date and end date are required'
      });
    }

    const events = await enhancedBookingService.getPropertyCalendar(
      parseInt(id),
      new Date(startDate as string),
      new Date(endDate as string)
    );

    res.json({
      success: true,
      data: events
    });
  } catch (error: any) {
    logger.error('Failed to get property calendar', { error: error.message, propertyId: req.params.id });
    res.status(400).json({
      success: false,
      error: 'calendar_fetch_failed',
      message: error.message
    });
  }
};

export const blockDates = [
  requirePermission(Permission.listings_update),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const validation = BlockDatesSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'validation_failed',
          message: 'Invalid input data',
          errors: validation.error.errors
        });
      }

      const { startDate, endDate, notes } = validation.data;
      const hostId = (req as any).user.id;

      const blockedDate = await enhancedBookingService.blockDates(
        parseInt(id),
        hostId,
        new Date(startDate),
        new Date(endDate),
        notes
      );

      res.status(201).json({
        success: true,
        data: blockedDate,
        message: 'Dates blocked successfully'
      });
    } catch (error: any) {
      logger.error('Date blocking failed', { error: error.message, propertyId: req.params.id });
      res.status(400).json({
        success: false,
        error: 'date_blocking_failed',
        message: error.message
      });
    }
  }
];

export const unblockDates = [
  requirePermission(Permission.listings_update),
  async (req: Request, res: Response) => {
    try {
      const { blockedDateId } = req.params;
      const hostId = (req as any).user.id;

      const result = await enhancedBookingService.unblockDates(parseInt(blockedDateId), hostId);

      res.json({
        success: true,
        data: result,
        message: 'Dates unblocked successfully'
      });
    } catch (error: any) {
      logger.error('Date unblocking failed', { error: error.message, blockedDateId: req.params.blockedDateId });
      res.status(400).json({
        success: false,
        error: 'date_unblocking_failed',
        message: error.message
      });
    }
  }
];

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validation = CancelBookingSchema.safeParse(req.body);
    
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'validation_failed',
        message: 'Invalid input data',
        errors: validation.error.errors
      });
    }

    const { reason } = validation.data;
    const userId = (req as any).user.id;

    const booking = await enhancedBookingService.cancelBooking(parseInt(id), userId, reason);

    res.json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully'
    });
  } catch (error: any) {
    logger.error('Booking cancellation failed', { error: error.message, bookingId: req.params.id });
    res.status(400).json({
      success: false,
      error: 'booking_cancellation_failed',
      message: error.message
    });
  }
};

export const getBookingDetails = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) },
      include: {
        Room: {
          include: {
            users: {
              select: { id: true, name: true, email: true, profile_picture_url: true }
            },
            RoomImage: {
              where: { is_primary: true },
              take: 1
            }
          }
        },
        users: {
          select: { id: true, name: true, email: true, profile_picture_url: true }
        },
        Payment: true,
        Review: true
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isGuest = booking.user_id === userId;
    const isHost = booking.Room.owner_id === userId;
    const isAdmin = userRole === Role.ADMIN || userRole === Role.SUPER_ADMIN;

    if (!isGuest && !isHost && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: 'You are not authorized to view this booking'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error: any) {
    logger.error('Failed to get booking details', { error: error.message, bookingId: req.params.id });
    res.status(500).json({
      success: false,
      error: 'fetch_failed',
      message: 'Failed to fetch booking details'
    });
  }
};

export const updateBookingStatus = [
  requirePermission(Permission.bookings_update),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const adminId = (req as any).user.id;

      const booking = await prisma.booking.update({
        where: { id: parseInt(id) },
        data: { 
          status,
          updated_at: new Date()
        },
        include: {
          Room: { include: { users: { select: { name: true, email: true } } } },
          users: { select: { name: true, email: true } }
        }
      });

      // Create notification
      await prisma.notification.create({
        data: {
          user_id: booking.user_id,
          type: 'booking_status_update',
          title: 'Booking Status Updated',
          message: `Your booking status has been updated to ${status}`,
          data: {
            booking_id: booking.id,
            new_status: status,
            updated_by: adminId
          },
          is_read: false
        }
      });

      logger.info('Booking status updated', { bookingId: id, newStatus: status, adminId });

      res.json({
        success: true,
        data: booking,
        message: 'Booking status updated successfully'
      });
    } catch (error: any) {
      logger.error('Booking status update failed', { error: error.message, bookingId: req.params.id });
      res.status(400).json({
        success: false,
        error: 'status_update_failed',
        message: error.message
      });
    }
  }
];

export const getUserBookings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { status, page = 1, limit = 20 } = req.query;

    const where: any = { user_id: userId };
    if (status) {
      where.status = status;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          Room: {
            include: {
              users: { select: { name: true } },
              RoomImage: { where: { is_primary: true }, take: 1 }
            }
          },
          Payment: { select: { status: true, amount: true } }
        },
        orderBy: { created_at: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit)
      }),
      prisma.booking.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error: any) {
    logger.error('Failed to get user bookings', { error: error.message, userId: (req as any).user.id });
    res.status(500).json({
      success: false,
      error: 'fetch_failed',
      message: 'Failed to fetch bookings'
    });
  }
};

export const getHostBookings = [
  requirePermission(Permission.bookings_view_any),
  async (req: Request, res: Response) => {
    try {
      const hostId = (req as any).user.id;
      const { status, page = 1, limit = 20 } = req.query;

      const where: any = {
        Room: { owner_id: hostId }
      };
      if (status) {
        where.status = status;
      }

      const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
          where,
          include: {
            Room: {
              include: {
                RoomImage: { where: { is_primary: true }, take: 1 }
              }
            },
            users: {
              select: { name: true, email: true, profile_picture_url: true }
            },
            Payment: { select: { status: true, amount: true } }
          },
          orderBy: { created_at: 'desc' },
          skip: (Number(page) - 1) * Number(limit),
          take: Number(limit)
        }),
        prisma.booking.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          bookings,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error: any) {
      logger.error('Failed to get host bookings', { error: error.message, hostId: (req as any).user.id });
      res.status(500).json({
        success: false,
        error: 'fetch_failed',
        message: 'Failed to fetch bookings'
      });
    }
  }
];
