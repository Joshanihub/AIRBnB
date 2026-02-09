/**
 * Payments API Routes
 * M-Pesa STK Push, webhooks, and payment management
 */

import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { PaymentService } from '../../services/payment.service.js';
import { requireAuth, requireClient, requireHost, requireSuperAdmin } from '../../middleware/enhanced-rbac.middleware.js';
import { validateRequest } from '../../middleware/validation.middleware.js';
import { validateMpesaCallback } from '../../middleware/mpesa-validation.middleware.js';
import {
  InitiatePaymentSchema,
  MPesaCallbackSchema,
  RefundPaymentSchema
} from '../../validation/schemas.js';
import { Role, PaymentStatus } from '@prisma/client';

const prisma = new PrismaClient();

const router = Router();
const paymentService = new PaymentService();

/**
 * @route   POST /api/payments/initiate
 * @desc    Initiate M-Pesa payment for booking
 * @access  CLIENT only
 */
router.post(
  '/initiate',
  requireAuth,
  requireClient,
  validateRequest(InitiatePaymentSchema),
  async (req, res, next) => {
    try {
      const { bookingId, phoneNumber } = req.body;

      const result = await paymentService.initiatePayment(
        bookingId,
        req.user!.id.toString(),
        phoneNumber
      );

      res.status(201).json({
        success: true,
        data: {
          paymentId: result.payment.id,
          checkoutRequestId: result.payment.checkout_request_id,
          status: result.payment.status
        },
        message: 'Payment initiated. Please check your phone and enter M-Pesa PIN.'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/payments/mpesa/callback
 * @desc    M-Pesa payment callback (webhook)
 * @access  Public (M-Pesa servers)
 */
router.post(
  '/mpesa/callback',
  validateMpesaCallback,
  validateRequest(MPesaCallbackSchema),
  async (req, res, next) => {
    try {
      // Process callback asynchronously
      setImmediate(async () => {
        try {
          await paymentService.handleMpesaCallback(req.body);
        } catch (error) {
          console.error('Error processing M-Pesa callback:', error);
        }
      });

      // Respond immediately to M-Pesa (they expect fast response)
      res.status(200).json({
        ResultCode: 0,
        ResultDesc: 'Accepted'
      });
    } catch (error) {
      // Even on error, respond with 200 to prevent M-Pesa retries
      res.status(200).json({
        ResultCode: 1,
        ResultDesc: 'Failed'
      });
    }
  }
);

/**
 * @route   GET /api/payments/:id
 * @desc    Get payment details
 * @access  Payment owner, Host, or Admin
 */
router.get(
  '/:id',
  requireAuth,
  async (req, res, next) => {
    try {
      const payment = await paymentService.getPayment(
        req.params.id,
        req.user!.id.toString(),
        req.user!.role
      );

      res.json({
        success: true,
        data: payment
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/payments/my-payments
 * @desc    Get user's payments
 * @access  CLIENT only
 */
router.get(
  '/my-payments',
  requireAuth,
  requireClient,
  async (req, res, next) => {
    try {
      const { status, page, limit } = req.query;

      const result = await paymentService.getUserPayments(req.user!.id.toString(), {
        status: status as PaymentStatus,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined
      });

      res.json({
        success: true,
        data: result.payments,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/payments/host/earnings
 * @desc    Get host earnings/payments
 * @access  HOST only
 */
router.get(
  '/host/earnings',
  requireAuth,
  requireHost,
  async (req, res, next) => {
    try {
      // Get user with HOST role
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id }
      });

      if (!user || user.role !== Role.HOST) {
        return res.status(404).json({
          success: false,
          error: 'HOST_NOT_FOUND',
          message: 'Host profile not found'
        });
      }

      const { status, startDate, endDate, page, limit } = req.query;

      const result = await paymentService.getHostPayments(user.id.toString(), {
        status: status as PaymentStatus,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined
      });

      res.json({
        success: true,
        data: {
          payments: result.payments,
          totalEarnings: result.totalEarnings
        },
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/payments/:checkoutRequestId/status
 * @desc    Query M-Pesa transaction status
 * @access  Authenticated
 * @deprecated - Method not implemented in PaymentService
 */
/*
router.get(
  '/:checkoutRequestId/status',
  requireAuth,
  async (req, res, next) => {
    try {
      const status = await paymentService.queryTransactionStatus(
        req.params.checkoutRequestId
      );

      res.json({
        success: true,
        data: status
      });
    } catch (error) {
      next(error);
    }
  }
);
*/

/**
 * @route   POST /api/payments/:id/refund
 * @desc    Initiate payment refund
 * @access  SUPER_ADMIN only
 */
router.post(
  '/:id/refund',
  requireAuth,
  requireSuperAdmin,
  validateRequest(RefundPaymentSchema),
  async (req, res, next) => {
    try {
      const { amount, reason } = req.body;

      const payment = await paymentService.initiateRefund(
        req.params.id,
        req.user!.id.toString(),
        reason,
        amount
      );

      res.json({
        success: true,
        data: payment,
        message: 'Refund initiated successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
