import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import * as bookingsController from '../controllers/bookings.controller.js';
import prisma from '../config/db.js';

// Mock winston first
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    add: jest.fn(),
  })),
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    json: jest.fn(),
    colorize: jest.fn(),
    simple: jest.fn(),
  },
  transports: {
    File: jest.fn(),
    Console: jest.fn(),
  },
}));

// Mock dependencies
jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    $transaction: jest.fn(),
    booking: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    room: {
      findUnique: jest.fn(),
    },
    payment: {
      create: jest.fn(),
    },
    availability: {
      findFirst: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(prisma);
const mockLogger = jest.mocked(require('../utils/logger.js').default);

describe('Bookings Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {},
      user: { id: 1, role: 'CLIENT' },
    } as any;
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as any;
    jest.clearAllMocks();
  });

  describe('createBooking', () => {
    it('should create booking successfully', async () => {
      const checkIn = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 100); // 100 years from now
      const checkOut = new Date(checkIn.getTime() + 1000 * 60 * 60 * 24 * 2); // 2 days later

      mockReq.body = {
        room_id: 1,
        check_in: checkIn.toISOString(),
        check_out: checkOut.toISOString(),
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.booking.findFirst.mockResolvedValue(null);
      mockPrisma.booking.count.mockResolvedValue(0);
      mockPrisma.room.findUnique.mockResolvedValue({
        id: 1,
        owner_id: 2,
        price_per_night: 100,
        cleaning_fee: 0,
        currency: 'KES',
        is_active: true,
        is_published: true,
        created_at: new Date(),
        name: 'Test Room',
        category: 'APARTMENT',
        description: 'Test description',
        about_space: null,
        accommodation_type: 'ENTIRE_PLACE',
        bedrooms: 1,
        bathrooms: 1,
        max_guests: 2,
        location_lat: 0.0,
        location_lng: 0.0,
        address: 'Test Address',
        city: 'Test City',
        country: 'Test Country',
        amenities: [],
        house_rules: [],
        cancellation_policy: 'FLEXIBLE',
        check_in_time: '15:00',
        check_out_time: '11:00',
        security_deposit: 0,
        min_nights: 1,
        max_nights: 30,
        is_spotlighted: false,
        spotlight_expires_at: null,
        average_rating: 0.0,
        review_count: 0,
        host_approved: true,
        host_approved_at: new Date(),
        host_approved_by: 1
      } as any);
      mockPrisma.booking.create.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: checkIn,
        check_out: checkOut,
        total_amount: 200,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        status: BookingStatus.pending,
        created_at: new Date()
      } as any);
      mockPrisma.payment.create.mockResolvedValue({
        id: 1,
        status: PaymentStatus.pending,
        currency: 'KES',
        created_at: new Date(),
        amount: 200,
        booking_id: 1,
        mpesa_transaction_id: null,
        checkout_request_id: null,
        paid_at: null
      } as any);

      await bookingsController.createBooking(mockReq as Request, mockRes as Response);

      expect(mockPrisma.booking.create).toHaveBeenCalled();
      expect(mockPrisma.payment.create).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalled();
    });

    it('should return error for conflicting dates', async () => {
      mockReq.body = {
        room_id: 1,
        check_in: '2026-12-01T10:00:00Z',
        check_out: '2026-12-03T10:00:00Z',
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.booking.findFirst.mockResolvedValue({
        id: 2,
        user_id: 3,
        room_id: 1,
        check_in: new Date('2026-12-01T10:00:00Z'),
        check_out: new Date('2026-12-03T10:00:00Z'),
        total_amount: 200,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        status: BookingStatus.confirmed,
        created_at: new Date()
      } as any);

    await bookingsController.createBooking(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Conflict: Dates are already booked.' });
    });

    it('should return error for booking own property', async () => {
      mockReq.body = {
        room_id: 1,
        check_in: '2026-12-01T10:00:00Z',
        check_out: '2026-12-03T10:00:00Z',
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.booking.findFirst.mockResolvedValue(null);
      mockPrisma.room.findUnique.mockResolvedValue({
        id: 1,
        owner_id: 1, // Same as user
        price_per_night: 100,
        cleaning_fee: 0,
        currency: 'KES',
        is_active: true,
        is_published: true,
        created_at: new Date(),
        name: 'Test Room',
        category: 'APARTMENT',
        description: 'Test description',
        about_space: null,
        accommodation_type: 'ENTIRE_PLACE',
        bedrooms: 1,
        bathrooms: 1,
        max_guests: 2,
        location_lat: 0.0,
        location_lng: 0.0,
        address: 'Test Address',
        city: 'Test City',
        country: 'Test Country',
        amenities: [],
        house_rules: [],
        cancellation_policy: 'FLEXIBLE',
        check_in_time: '15:00',
        check_out_time: '11:00',
        security_deposit: 0,
        min_nights: 1,
        max_nights: 30,
        is_spotlighted: false,
        spotlight_expires_at: null,
        average_rating: 0.0,
        review_count: 0,
        host_approved: true,
        host_approved_at: new Date(),
        host_approved_by: 1
      } as any);

      await bookingsController.createBooking(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Forbidden: Cannot book your own property.' });
    });
  });

  describe('cancelBooking', () => {
    it('should cancel booking successfully', async () => {
      mockReq.params = { id: '1' };

      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        total_amount: 200,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        status: BookingStatus.pending,
        created_at: new Date(),
        Room: {
          id: 1,
          owner_id: 2
        }
      } as any);
      mockPrisma.booking.update.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        total_amount: 200,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        status: BookingStatus.cancelled,
        created_at: new Date()
      } as any);

      await bookingsController.cancelBooking(mockReq as Request, mockRes as Response);

      expect(mockPrisma.booking.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: BookingStatus.cancelled },
      });
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Booking cancelled successfully',
        booking: expect.objectContaining({ status: BookingStatus.cancelled }),
      });
    });

    it('should return error if booking not found', async () => {
      mockReq.params = { id: '999' };

      mockPrisma.booking.findUnique.mockResolvedValue(null);

      await bookingsController.cancelBooking(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Booking not found' });
    });

    it('should return error if unauthorized', async () => {
      mockReq.params = { id: '1' };
      (mockReq as any).user.id = 2;

      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1, // Different user
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        total_amount: 200,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        status: BookingStatus.pending,
        created_at: new Date(),
        Room: {
          id: 1,
          owner_id: 3 // Different owner
        }
      } as any);

      await bookingsController.cancelBooking(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Unauthorized' });
    });
  });

  describe('getMyBookings', () => {
    it('should return user bookings', async () => {
      (mockReq as any).user.id = 1;

      mockPrisma.booking.findMany.mockResolvedValue([
        {
          id: 1,
          user_id: 1,
          room_id: 1,
          check_in: new Date(),
          check_out: new Date(),
          total_amount: 200,
          currency: 'KES',
          loyalty_points_earned: 0,
          guest_feedback_tags: [],
          is_insured: false,
          status: BookingStatus.pending,
          created_at: new Date(),
          Room: { 
            id: 1,
            name: 'Test Room',
            users: { id: 1, name: 'Test User', profile_picture_url: null },
            RoomImage: [{ url: 'image.jpg', is_primary: true }] 
          },
          Payment: { status: PaymentStatus.pending },
        },
      ] as any);

      await bookingsController.getMyBookings(mockReq as Request, mockRes as Response);

      expect(mockPrisma.booking.findMany).toHaveBeenCalledWith({
        where: { user_id: 1 },
        include: {
          Room: { include: { RoomImage: { where: { is_primary: true } }, users: { select: { id: true, name: true, profile_picture_url: true } } } },
          Payment: true,
        },
        orderBy: { created_at: 'desc' },
      });
      expect(mockRes.json).toHaveBeenCalled();
    });
  });
});
