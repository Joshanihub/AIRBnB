/**
 * Enhanced M-Pesa Controller with Security & Validation
 * Handles M-Pesa STK push requests and callbacks with proper security
 */

import { Request, Response } from 'express';
import mpesaService from '../services/mpesa.service.js';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';
import { validatePhone, validateAmount } from '../utils/validation.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const prisma = new PrismaClient();

/**
 * Initiate M-Pesa STK Push Payment
 * POST /api/v1/payments/mpesa/stk
 */
export const initiateSTKPush = async (req: Request, res: Response) => {
  try {
    // Apply rate limiting
    await rateLimiter.consume(req.ip || 'unknown');

    const { phoneNumber, amount, accountReference, transactionDesc, bookingId } = req.body;

    // Validate required fields
    if (!phoneNumber || !amount || !accountReference) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: phoneNumber, amount, accountReference'
      });
    }

    // Validate phone number format
    const validPhone = validatePhone(phoneNumber);
    
    // Validate amount
    const validAmount = validateAmount(amount);

    // Check if user exists and is verified
    if (req.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id }
      });

      if (!user || !user.emailVerified) {
        return res.status(403).json({
          success: false,
          message: 'User must be verified to initiate payments'
        });
      }
    }

    // Create transaction record
    const transaction = await prisma.payment.create({
      data: {
        id: `mpesa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        bookingId: bookingId || null,
        amount: validAmount,
        currency: 'KES',
        provider: 'MPESA',
        providerTransactionId: '',
        status: 'PENDING',
        phoneNumber: validPhone,
        userId: req.user?.id || null,
        metadata: {
          accountReference,
          transactionDesc: transactionDesc || 'BNB Booking Payment',
          userAgent: req.get('User-Agent'),
          ip: req.ip
        }
      }
    });

    // Initiate STK push
    const stkResult = await mpesaService.stkPush(
      validPhone,
      validAmount,
      accountReference
    );

    // Update transaction with M-Pesa response
    await prisma.payment.update({
      where: { id: transaction.id },
      data: {
        providerTransactionId: stkResult.CheckoutRequestID,
        metadata: {
          ...transaction.metadata,
          CheckoutRequestID: stkResult.CheckoutRequestID,
          MerchantRequestID: stkResult.MerchantRequestID,
          ResponseCode: stkResult.ResponseCode,
          ResponseDescription: stkResult.ResponseDescription
        }
      }
    });

    logger.info('STK push initiated', {
      transactionId: transaction.id,
      checkoutRequestID: stkResult.CheckoutRequestID,
      amount: validAmount,
      phoneNumber: validPhone
    });

    res.json({
      success: true,
      data: {
        transactionId: transaction.id,
        checkoutRequestID: stkResult.CheckoutRequestID,
        merchantRequestID: stkResult.MerchantRequestID,
        message: stkResult.ResponseDescription || 'Please enter your M-Pesa PIN to complete payment'
      }
    });

  } catch (error: any) {
    logger.error('STK push initiation failed', error);
    
    if (error.message.includes('rate limit')) {
      return res.status(429).json({
        success: false,
        message: 'Too many payment attempts. Please try again later.'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Failed to initiate payment'
    });
  }
};

/**
 * Handle M-Pesa Callback
 * POST /api/v1/payments/mpesa/callback
 */
export const handleMpesaCallback = async (req: Request, res: Response) => {
  try {
    const callbackData = req.body;
    
    // Log callback for audit
    logger.info('M-Pesa callback received', {
      body: JSON.stringify(callbackData).slice(0, 500) // Truncate for logs
    });

    // Validate callback structure
    if (!callbackData.Body || !callbackData.Body.stkCallback) {
      logger.error('Invalid callback structure', callbackData);
      return res.status(400).send('Invalid callback structure');
    }

    const { stkCallback } = callbackData.Body;
    const { 
      MerchantRequestID, 
      CheckoutRequestID, 
      ResultCode, 
      ResultDesc,
      CallbackMetadata 
    } = stkCallback;

    // Find transaction
    const transaction = await prisma.payment.findFirst({
      where: {
        providerTransactionId: CheckoutRequestID,
        provider: 'MPESA'
      }
    });

    if (!transaction) {
      logger.warn('Transaction not found for callback', { CheckoutRequestID });
      return res.status(200).send('OK'); // Still return 200 to M-Pesa
    }

    // Prepare update data
    const updateData: any = {
      metadata: {
        ...transaction.metadata,
        callbackData: {
          MerchantRequestID,
          ResultCode,
          ResultDesc,
          CallbackMetadata,
          receivedAt: new Date().toISOString()
        }
      }
    };

    if (ResultCode === 0) {
      // Payment successful
      updateData.status = 'COMPLETED';
      
      // Extract payment details
      if (CallbackMetadata?.CallbackMetadataItem) {
        const amount = CallbackMetadata.CallbackMetadataItem.find((item: any) => item.Name === 'Amount')?.Value;
        const mpesaReceipt = CallbackMetadata.CallbackMetadataItem.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value;
        const phoneNumber = CallbackMetadata.CallbackMetadataItem.find((item: any) => item.Name === 'PhoneNumber')?.Value;
        const transactionDate = CallbackMetadata.CallbackMetadataItem.find((item: any) => item.Name === 'TransactionDate')?.Value;

        updateData.providerReferenceId = mpesaReceipt;
        updateData.metadata = {
          ...updateData.metadata,
          amount,
          mpesaReceipt,
          phoneNumber,
          transactionDate
        };
      }

      // Update booking if linked
      if (transaction.bookingId) {
        await prisma.booking.update({
          where: { id: transaction.bookingId },
          data: {
            status: 'CONFIRMED',
            paymentStatus: 'PAID',
            paidAt: new Date()
          }
        });
      }

      logger.info('Payment completed successfully', {
        transactionId: transaction.id,
        checkoutRequestID: CheckoutRequestID,
        amount: transaction.amount
      });

    } else {
      // Payment failed
      updateData.status = 'FAILED';
      
      logger.error('Payment failed', {
        transactionId: transaction.id,
        checkoutRequestID: CheckoutRequestID,
        ResultCode,
        ResultDesc
      });
    }

    // Update transaction
    await prisma.payment.update({
      where: { id: transaction.id },
      data: updateData
    });

    // Always return 200 to M-Pesa immediately
    res.status(200).send('OK');

  } catch (error) {
    logger.error('Callback processing failed', error);
    // Still return 200 to M-Pesa to avoid retries
    res.status(200).send('OK');
  }
};

/**
 * Query Transaction Status
 * GET /api/v1/payments/mpesa/status/:checkoutRequestID
 */
export const queryTransactionStatus = async (req: Request, res: Response) => {
  try {
    const { checkoutRequestID } = req.params;

    if (!checkoutRequestID) {
      return res.status(400).json({
        success: false,
        message: 'CheckoutRequestID is required'
      });
    }

    // Find transaction
    const transaction = await prisma.payment.findFirst({
      where: {
        providerTransactionId: checkoutRequestID,
        provider: 'MPESA'
      }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // If transaction is already completed/failed, return status
    if (transaction.status !== 'PENDING') {
      return res.json({
        success: true,
        data: {
          transactionId: transaction.id,
          status: transaction.status,
          providerReferenceId: transaction.providerReferenceId,
          metadata: transaction.metadata
        }
      });
    }

    // Query M-Pesa for status
    const statusResult = await mpesaService.queryStkStatus(checkoutRequestID);

    // Update transaction based on query result
    if (statusResult.ResultCode === '0') {
      await prisma.payment.update({
        where: { id: transaction.id },
        data: { status: 'COMPLETED' }
      });
    } else if (statusResult.ResultCode) {
      await prisma.payment.update({
        where: { id: transaction.id },
        data: { status: 'FAILED' }
      });
    }

    res.json({
      success: true,
      data: {
        transactionId: transaction.id,
        status: transaction.status,
        mpesaResponse: statusResult
      }
    });

  } catch (error: any) {
    logger.error('Transaction status query failed', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to query transaction status'
    });
  }
};

/**
 * Get User Payment History
 * GET /api/v1/payments/mpesa/history
 */
export const getPaymentHistory = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { page = 1, limit = 20, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      userId: req.user.id,
      provider: 'MPESA'
    };

    if (status) {
      where.status = status;
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
        include: {
          booking: {
            select: {
              id: true,
              checkIn: true,
              checkOut: true,
              property: {
                select: {
                  title: true
                }
              }
            }
          }
        }
      }),
      prisma.payment.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        payments,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });

  } catch (error: any) {
    logger.error('Payment history fetch failed', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch payment history'
    });
  }
};
