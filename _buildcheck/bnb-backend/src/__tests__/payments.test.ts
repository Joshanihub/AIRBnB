import { Request, Response } from 'express';
import { PaymentStatus, BookingStatus } from '@prisma/client';
import * as paymentsController from '../controllers/payments.controller.js';
import prisma from '../config/db.js';

// Mock winston first
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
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
    booking: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    payment: {
      upsert: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
    invoice: {
      create: jest.fn(),
      upsert: jest.fn(),
    },
    notification: {
      create: jest.fn(),
    }
  },
}));

jest.mock('../services/mpesa.service.js', () => ({
  default: {
    stkPush: jest.fn().mockResolvedValue({
      CheckoutRequestID: 'ws_CO_123456789',
      ResponseCode: "0"
    }),
    queryStkStatus: jest.fn(),
  },
}));

jest.mock('../services/socket.service.js', () => ({
  default: {
    sendNotification: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('../utils/pdfGenerator.js', () => ({
  generateInvoice: jest.fn(),
}));

const mockPrisma = jest.mocked(prisma);
const mockMpesaService = require('../services/mpesa.service.js').default;
const mockLogger = jest.mocked(require('../utils/logger.js').default);
const mockSocketService = require('../services/socket.service.js').default;
const mockGenerateInvoice = jest.mocked(require('../utils/pdfGenerator.js').generateInvoice);

describe('Payments Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    // Set environment to mock mode for testing
    process.env.EXTERNAL_PROVIDER_MODE = 'mock';
    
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

  describe('initiateStkPush', () => {
    it('should initiate STK push successfully', async () => {
      mockReq.body = {
        booking_id: 1,
        phone: '+254712345678',
        idempotency_key: 'test-idempotency-key-12345'
      };

      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        status: BookingStatus.pending,
        total_amount: 1000,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        created_at: new Date(),
        Payment: null,
        Room: { name: 'Test Room' },
      } as any);
      // The mock is already set up in jest.mock above
      mockPrisma.payment.upsert.mockResolvedValue({
        id: 1,
        status: PaymentStatus.pending,
        currency: 'KES',
        created_at: new Date(),
        amount: 1000,
        booking_id: 1,
        mpesa_transaction_id: null,
        checkout_request_id: 'ws_CO_123456789',
        paid_at: null,
      } as any);

      await paymentsController.initiateStkPush(mockReq as Request, mockRes as Response);

      // Debug: Check if any error was thrown
      expect(mockRes.status).not.toHaveBeenCalledWith(500);
      expect(mockMpesaService.stkPush).toHaveBeenCalledWith('+254712345678', 1000, 'BNB-1');
      expect(mockPrisma.payment.upsert).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'STK Push initiated successfully. Please check your phone.',
        checkout_request_id: 'ws_CO_123456789',
      });
    });

    it('should return error if booking not found', async () => {
      mockReq.body = { booking_id: 999, phone: '+254712345678' };

      mockPrisma.booking.findUnique.mockResolvedValue(null);

      await paymentsController.initiateStkPush(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Booking not found' });
    });

    it('should return error if booking already paid', async () => {
      mockReq.body = { booking_id: 1, phone: '+254712345678' };

      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        status: BookingStatus.pending,
        total_amount: 1000,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        created_at: new Date(),
        Payment: { status: PaymentStatus.paid },
      } as any);

      await paymentsController.initiateStkPush(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'This booking has already been paid for.' });
    });
  });

  describe('mpesaCallback', () => {
    it('should process successful payment callback', async () => {
      mockReq.body = {
        Body: {
          stkCallback: {
            CheckoutRequestID: 'ws_CO_123456789',
            ResultCode: 0,
            CallbackMetadata: {
              Item: [
                { Name: 'MpesaReceiptNumber', Value: 'ABC123' },
              ],
            },
          },
        },
      };

      mockPrisma.payment.findUnique.mockResolvedValue({
        id: 1,
        booking_id: 1,
        status: PaymentStatus.pending,
        currency: 'KES',
        created_at: new Date(),
        amount: 1000,
        mpesa_transaction_id: null,
        checkout_request_id: 'ws_CO_123456789',
        paid_at: null,
      } as any);
      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        status: BookingStatus.pending,
        total_amount: 1000,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        created_at: new Date(),
        Room: { name: 'Test Room' },
        users: { name: 'Test User', phone: '+1234567890' },
      } as any);
      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.payment.updateMany.mockResolvedValue({ count: 1 } as any);
      mockPrisma.booking.update.mockResolvedValue({
        id: 1,
        user_id: 1,
        room_id: 1,
        check_in: new Date(),
        check_out: new Date(),
        status: BookingStatus.confirmed,
        total_amount: 1000,
        currency: 'KES',
        loyalty_points_earned: 0,
        guest_feedback_tags: [],
        is_insured: false,
        created_at: new Date(),
      } as any);
      mockPrisma.invoice.upsert.mockResolvedValue({
        id: 1,
        created_at: new Date(),
        booking_id: 1,
        invoice_number: 'INV-123',
        pdf_url: '/invoices/test.pdf',
      } as any);
      mockPrisma.notification.create.mockResolvedValue({ 
        id: 1,
        message: 'Payment confirmed',
        user_id: 1,
        created_at: new Date(),
        is_read: false,
        type: 'PAYMENT_SUCCESS',
        title: 'Payment Confirmed',
        redirect_url: '/my-bookings'
      } as any);

      await paymentsController.mpesaCallback(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ ResultCode: 0, ResultDesc: 'Accepted' });
      expect(mockPrisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: 1, status: PaymentStatus.pending },
        data: expect.objectContaining({
          status: PaymentStatus.paid,
          mpesa_transaction_id: 'ABC123',
        }),
      });
      expect(mockPrisma.booking.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: BookingStatus.confirmed },
      });
      expect(mockSocketService.sendNotification).toHaveBeenCalled();
    });

    it('should handle failed payment callback', async () => {
      mockReq.body = {
        Body: {
          stkCallback: {
            CheckoutRequestID: 'ws_CO_123456789',
            ResultCode: 1,
            ResultDesc: 'Failed',
          },
        },
      };

      mockPrisma.payment.findUnique.mockResolvedValue({
        id: 1,
        status: PaymentStatus.pending,
        currency: 'KES',
        created_at: new Date(),
        amount: 1000,
        booking_id: 1,
        mpesa_transaction_id: null,
        checkout_request_id: 'ws_CO_123456789',
        paid_at: null,
      } as any);
      mockPrisma.payment.updateMany.mockResolvedValue({ count: 1 } as any);

      await paymentsController.mpesaCallback(mockReq as Request, mockRes as Response);

      expect(mockPrisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: 1, status: PaymentStatus.pending },
        data: expect.objectContaining({ status: PaymentStatus.failed }),
      });
    });
  });

  describe('getPaymentStatus', () => {
    it('should return payment status', async () => {
      mockReq.params = { payment_id: '1' };

      mockPrisma.payment.findUnique.mockResolvedValue({
        id: 1,
        status: PaymentStatus.paid,
        currency: 'KES',
        created_at: new Date(),
        amount: 1000,
        booking_id: 1,
        mpesa_transaction_id: 'ABC123',
        checkout_request_id: 'ws_CO_123456789',
        paid_at: new Date(),
      } as any);

      await paymentsController.getPaymentStatus(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        status: PaymentStatus.paid,
        payment: expect.objectContaining({ 
          id: 1, 
          status: PaymentStatus.paid 
        }),
      });
    });
  });
});
