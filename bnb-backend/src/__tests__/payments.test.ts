import { Request, Response } from 'express';
import { PaymentStatus, BookingStatus } from '@prisma/client';
import * as paymentsController from '../controllers/payments.controller.js';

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
  default: {
    booking: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    payment: {
      upsert: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
    invoice: {
      create: jest.fn(),
    },
    notification: {
      create: jest.fn(),
    }
  },
}));

jest.mock('../services/mpesa.service.js', () => ({
  default: {
    stkPush: jest.fn(),
    queryStkStatus: jest.fn(),
  },
}));

jest.mock('../services/socket.service.js', () => ({
  default: {
    sendNotification: jest.fn(),
  },
}));

jest.mock('../utils/pdfGenerator.js', () => ({
  generateInvoice: jest.fn(),
}));

const mockPrisma = jest.mocked(require('../config/db.js').default);
const mockMpesaService = jest.mocked(require('../services/mpesa.service.js').default);
const mockLogger = jest.mocked(require('../utils/logger.js').default);
const mockSocketService = jest.mocked(require('../services/socket.service.js').default);
const mockGenerateInvoice = jest.mocked(require('../utils/pdfGenerator.js').generateInvoice);

describe('Payments Controller', () => {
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
      setHeader: jest.fn().mockReturnThis(),
    } as any;
    jest.clearAllMocks();
  });

  describe('initiateStkPush', () => {
    it('should initiate STK push successfully', async () => {
      mockReq.body = {
        booking_id: 1,
        phone: '+254712345678',
      };

      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1,
        total_amount: 1000,
        currency: 'KES',
        Payment: null,
        Room: { name: 'Test Room' },
      });
      mockMpesaService.stkPush.mockResolvedValue({
        CheckoutRequestID: 'ws_CO_123456789',
      });
      mockPrisma.payment.upsert.mockResolvedValue({});

      await paymentsController.initiateStkPush(mockReq as Request, mockRes as Response);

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
        total_amount: 1000,
        Payment: { status: PaymentStatus.paid },
      });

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
      });
      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 1,
        user_id: 1,
        Room: { name: 'Test Room' },
        users: { name: 'Test User', phone: '+1234567890' },
      });
      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        return await callback(mockPrisma);
      });
      mockPrisma.payment.update.mockResolvedValue({});
      mockPrisma.booking.update.mockResolvedValue({});
      mockPrisma.invoice.create.mockResolvedValue({});
      mockPrisma.notification.create.mockResolvedValue({ id: 1 });

      await paymentsController.mpesaCallback(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ ResultCode: 0, ResultDesc: 'Accepted' });
      expect(mockPrisma.payment.update).toHaveBeenCalledWith({
        where: { id: 1 },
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
      });

      await paymentsController.mpesaCallback(mockReq as Request, mockRes as Response);

      expect(mockPrisma.payment.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: PaymentStatus.failed },
      });
    });
  });

  describe('getPaymentStatus', () => {
    it('should return payment status', async () => {
      mockReq.params = { payment_id: '1' };

      mockPrisma.payment.findUnique.mockResolvedValue({
        id: 1,
        status: PaymentStatus.paid,
      });

      await paymentsController.getPaymentStatus(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        status: PaymentStatus.paid,
        payment: { id: 1, status: PaymentStatus.paid },
      });
    });
  });
});
