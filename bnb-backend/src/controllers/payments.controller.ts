import { Request, Response } from 'express';
import paymentsService, { InitiateMpesaPaymentInput, MpesaCallbackData } from '../services/payments.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';

/**
 * List payments (filtered by booking if provided)
 * GET /api/v1/payments
 */
export const listPayments = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const bookingId = req.query.booking_id ? String(req.query.booking_id) : null;

    if (bookingId) {
      const payments = await paymentsService.getPaymentsByBooking(bookingId);
      return res.json({
        success: true,
        data: payments,
        count: payments.length,
      });
    }

    return res.status(400).json({ message: 'booking_id query parameter is required' });
  } catch (err: any) {
    logger.error(`List payments error: ${err.message}`);
    return res.status(500).json({ message: err.message });
  }
};

/**
 * Get payment status by checkout request ID
 * GET /api/v1/payments/status/:checkoutRequestId
 */
export const getPaymentStatus = async (req: Request, res: Response) => {
  try {
    const checkoutRequestId = req.params.checkoutRequestId;

    if (!checkoutRequestId) {
      return res.status(400).json({ message: 'Checkout request ID is required' });
    }

    const status = await paymentsService.getPaymentStatus(checkoutRequestId);
    return res.json({
      success: true,
      data: status,
    });
  } catch (err: any) {
    logger.error(`Get payment status error: ${err.message}`);
    if (err.message.includes('not found')) {
      return res.status(404).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message });
  }
};

/**
 * Get available payment methods
 * GET /api/v1/payments/methods
 */
export const getPaymentMethods = async (_req: Request, res: Response) => {
  return res.json({
    success: true,
    data: [
      {
        id: 'mpesa',
        name: 'M-Pesa',
        enabled: true,
        currencies: ['KES'],
        description: 'Mobile money payment via Safaricom M-Pesa',
      },
    ],
  });
};

/**
 * Initiate M-Pesa payment
 * POST /api/v1/payments/stk-push
 */
export const initiateMpesaPayment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { booking_id, phone, amount } = req.body;

    if (!booking_id || !phone) {
      return res.status(400).json({ message: 'booking_id and phone are required' });
    }

    const paymentInput: InitiateMpesaPaymentInput = {
      booking_id: String(booking_id),
      phone,
      amount: amount ? Number(amount) : undefined,
    };

    const payment = await paymentsService.initiateMpesaPayment(paymentInput, req.user.id);

    return res.status(201).json({
      success: true,
      data: payment,
      message: 'Payment initiated successfully. STK push has been sent to the customer.',
    });
  } catch (err: any) {
    logger.error(`Initiate M-Pesa payment error: ${err.message}`);

    if (err.message.includes('Invalid phone')) {
      return res.status(400).json({ message: err.message });
    } else if (err.message.includes('Unauthorized')) {
      return res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found') || err.message.includes('Cannot')) {
      return res.status(409).json({ message: err.message });
    }

    return res.status(500).json({ message: err.message });
  }
};

/**
 * Handle M-Pesa callback webhook
 * POST /api/v1/payments/mpesa/callback
 */
export const mpesaCallback = async (req: Request, res: Response) => {
  try {
    // Extract callback data from request
    // This handles various M-Pesa callback formats
    const callbackData = extractMpesaCallbackData(req.body);

    if (!callbackData.checkout_request_id) {
      logger.warn('M-Pesa callback received without checkout_request_id');
      return res.status(400).json({ message: 'checkout_request_id is required' });
    }

    const payment = await paymentsService.handleMpesaCallback(callbackData);

    // Return 200 OK immediately (callback webhook should not block)
    return res.json({
      success: true,
      data: payment,
      message: 'Callback processed successfully',
    });
  } catch (err: any) {
    logger.error(`M-Pesa callback error: ${err.message}`);
    // Still return 200 to M-Pesa to prevent retry storms
    return res.json({
      success: false,
      message: err.message,
    });
  }
};

/**
 * Get invoice data
 * GET /api/v1/payments/:paymentId/invoice
 */
export const getInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const paymentId = req.params.paymentId;

    if (!paymentId) {
      return res.status(400).json({ message: 'Invalid payment ID' });
    }

    const invoice = await paymentsService.generateInvoice(paymentId);

    return res.json({
      success: true,
      data: invoice,
    });
  } catch (err: any) {
    logger.error(`Get invoice error: ${err.message}`);
    if (err.message.includes('not found')) {
      return res.status(404).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message });
  }
};

/**
 * Validate phone number
 * GET /api/v1/payments/validate/:phone
 */
export const validatePhone = async (req: Request, res: Response) => {
  const { phone } = req.params;
  
  // Normalize Kenyan phone formats
  const formats = [
    /^254[17]\d{8}$/,    // 254712345678
    /^0[17]\d{8}$/,      // 0712345678  
    /^\+254[17]\d{8}$/,  // +254712345678
  ];
  
  const isValid = formats.some(f => f.test(phone));
  
  if (!isValid) {
    return res.status(400).json({
      success: false,
      error: 'Invalid Kenyan phone number',
      valid: false
    });
  }
  
  // Normalize to 254 format
  let normalized = phone.replace(/^\+/, '').replace(/^0/, '254');
  
  return res.status(200).json({
    success: true,
    valid: true,
    normalized,
    original: phone
  });
};

/**
 * Simulate M-Pesa payment (for testing only)
 * POST /api/v1/payments/simulate
 */
export const simulateMpesaPayment = async (req: Request, res: Response) => {
  try {
    // Only allow in development/test mode
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ message: 'Simulation not allowed in production' });
    }

    const { checkout_request_id, success } = req.body;

    if (!checkout_request_id) {
      return res.status(400).json({ message: 'checkout_request_id is required' });
    }

    const payment = await paymentsService.simulateMpesaPayment(checkout_request_id, success !== false);

    return res.json({
      success: true,
      data: payment,
      message: `Payment simulation processed: ${success !== false ? 'SUCCESS' : 'FAILED'}`,
    });
  } catch (err: any) {
    logger.error(`Simulate payment error: ${err.message}`);
    return res.status(500).json({ message: err.message });
  }
};

/**
 * Extract M-Pesa callback data from various formats
 */
function extractMpesaCallbackData(body: any): MpesaCallbackData {
  // Format 1: Direct callback
  if (body.checkout_request_id && body.status) {
    return {
      checkout_request_id: body.checkout_request_id,
      status: body.status,
      mpesa_transaction_id: body.mpesa_transaction_id,
      error_message: body.error_message,
    };
  }

  // Format 2: Safaricom STK callback
  if (body.Body?.stkCallback) {
    const callback = body.Body.stkCallback;
    const isPaid = callback.ResultCode === 0;
    const mpesaReceiptNumber = callback.CallbackMetadata?.Item?.find(
      (item: any) => item.Name === 'MpesaReceiptNumber'
    )?.Value;

    return {
      checkout_request_id: callback.CheckoutRequestID,
      status: isPaid ? 'paid' : 'failed',
      mpesa_transaction_id: mpesaReceiptNumber,
      error_message: callback.ResultDesc,
    };
  }

  // Format 3: Simple status update
  return {
    checkout_request_id: body.CheckoutRequestID || body.checkout_request_id || '',
    status: body.ResultCode === 0 ? 'paid' : 'failed',
    mpesa_transaction_id: body.MpesaReceiptNumber,
    error_message: body.ResultDesc,
  };
}
