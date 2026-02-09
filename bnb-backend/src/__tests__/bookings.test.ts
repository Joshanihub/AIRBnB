import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import * as bookingsController from '../controllers/bookings.controller.js';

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
  default: {
    $transaction: jest.fn(),
    booking: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    room: {
      findUnique: jest.fn(),
    },
    payment: {
      create: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(require('../config/db.js').default);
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
      const checkIn = new Date('2024-12-01T10:00:00Z');
      const checkOut = new Date('2024-12-03T10:00:00Z');

      mockReq.body = {
        room_id: 1,
        check_in: checkIn.toISOString(),
        check_out: checkOut.toISOString(),
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.booking.findFirst.mockResolvedValue(null);
      mockPrisma.room.findUnique.mockResolvedValue({
        id: 1,
        owner_id: 2,
        price_per_night: 100,
      });
      mockPrisma.booking.create.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: checkIn,
        check_out: checkOut,
        total_amount: 200,
        status: BookingStatus.pending,
      });
      mockPrisma.payment.create.mockResolvedValue({});

      await bookingsController.createBooking(mockReq as Request, mockRes as Response);

      expect(mockPrisma.booking.create).toHaveBeenCalled();
      expect(mockPrisma.payment.create).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalled();
    });

    it('should return error for conflicting dates', async () => {
      mockReq.body = {
        room_id: 1,
        check_in: '2024-12-01T10:00:00Z',
        check_out: '2024-12-03T10:00:00Z',
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.booking.findFirst.mockResolvedValue({
        id: 2,
        status: BookingStatus.confirmed,
      });

      await bookingsController.createBooking(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Conflict: Dates are unavailable.' });
    });

    it('should return error for booking own property', async () => {
      mockReq.body = {
        room_id: 1,
        check_in: '2024-12-01T10:00:00Z',
        check_out: '2024-12-03T10:00:00Z',
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.booking.findFirst.mockResolvedValue(null);
      mockPrisma.room.findUnique.mockResolvedValue({
        id: 1,
        owner_id: 1, // Same as user
        price_per_night: 100,
      });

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
        status: BookingStatus.pending,
      });
      mockPrisma.booking.update.mockResolvedValue({
        id: 1,
        status: BookingStatus.cancelled,
      });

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
      });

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
          Room: { RoomImage: [{ url: 'image.jpg', is_primary: true }] },
          Payment: { status: PaymentStatus.pending },
        },
      ]);

      await bookingsController.getMyBookings(mockReq as Request, mockRes as Response);

      expect(mockPrisma.booking.findMany).toHaveBeenCalledWith({
        where: { user_id: 1 },
        include: {
          Room: { include: { RoomImage: { where: { is_primary: true } } } },
          Payment: true,
        },
        orderBy: { created_at: 'desc' },
      });
      expect(mockRes.json).toHaveBeenCalled();
    });
  });
});
