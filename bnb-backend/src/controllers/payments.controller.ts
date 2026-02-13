import { Request, Response } from 'express';
import { PaymentStatus, BookingStatus, Role } from '@prisma/client';
import { z } from 'zod';
import logger from '../utils/logger.js';
import mpesaService from '../services/mpesa.service.js';
import { Queue } from 'bullmq';
import { connection } from '../config/redis.js';
import prisma from '../config/db.js';
import socketService from '../services/socket.service.js';
import { generateInvoice } from '../utils/pdfGenerator.js';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import paymentService from '../services/payment.service.js';

const shouldDisableRedis = process.env.DISABLE_REDIS === 'true';
const invoiceQueue = shouldDisableRedis ? null : new Queue('invoice-queue', { connection });
const mpesaProvider: any = (mpesaService as any)?.default || (mpesaService as any);
const socketProvider: any = (socketService as any)?.default || (socketService as any);

const InitiateStkPushSchema = z.object({
  booking_id: z.number().int().positive(),
  phone: z.string().min(10).max(15), // Basic phone number validation
  idempotency_key: z.string().min(16).max(128).optional()
});

const InitiatePayoutSchema = z.object({
  user_id: z.number().int().positive().optional(),
  amount: z.number().positive(),
  currency: z.string().min(3).max(8).optional(),
  provider: z.string().min(2).max(32).optional(),
  recipient: z.string().min(3).max(255).optional(),
  description: z.string().max(255).optional(),
  idempotency_key: z.string().min(16).max(128).optional()
});

function getHeaderValue(req: Request, names: string[]): string | undefined {
  const headerBag = req.headers as Record<string, string | string[] | undefined>;
  for (const name of names) {
    const direct = req.header(name);
    if (direct) return direct;
    const lower = headerBag[name.toLowerCase()];
    if (Array.isArray(lower)) return lower[0];
    if (typeof lower === 'string') return lower;
  }
  return undefined;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isMpesaCallbackRequestTrusted(req: Request): boolean {
  if (process.env.NODE_ENV !== 'production') return true;

  const expectedToken = process.env.MPESA_CALLBACK_TOKEN;
  const providedToken = getHeaderValue(req, ['x-callback-token', 'x-mpesa-callback-token']);
  if (expectedToken && providedToken && safeEqual(providedToken, expectedToken)) {
    return true;
  }

  const secret = process.env.MPESA_WEBHOOK_SECRET;
  const signature = getHeaderValue(req, ['x-mpesa-signature']);
  if (secret && signature) {
    const raw = JSON.stringify(req.body || {});
    const digest = crypto.createHmac('sha256', secret).update(raw).digest('hex');
    if (safeEqual(digest, signature)) {
      return true;
    }
  }

  const allowlist = (process.env.MPESA_ALLOWED_IPS || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);
  if (allowlist.length > 0) {
    const ip = req.ip || '';
    if (allowlist.includes(ip)) {
      return true;
    }
  }

  return false;
}

export const initiateStkPush = async (req: Request, res: Response) => {
  const validation = InitiateStkPushSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: "Invalid input", errors: validation.error.errors });
  }

  const { booking_id, phone } = validation.data;
  const reqAny = req as any;
  const idempotencyKeyHeader =
    reqAny?.header?.('idempotency-key') ||
    reqAny?.header?.('Idempotency-Key') ||
    reqAny?.get?.('idempotency-key') ||
    reqAny?.get?.('Idempotency-Key') ||
    reqAny?.headers?.['idempotency-key'] ||
    reqAny?.headers?.['Idempotency-Key'];
  const idempotencyKey = idempotencyKeyHeader || validation.data.idempotency_key;
  const user_id = Number((req as any).user?.id || 0);
  if (!user_id) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: booking_id },
      include: {
        Payment: true,
        Room: true
      }
    });

    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.user_id !== user_id) return res.status(403).json({ message: "Unauthorized" });
    if (booking.Payment && booking.Payment.status === 'paid') {
      return res.status(409).json({ message: "This booking has already been paid for." });
    }
    if (booking.total_amount > 0 && !idempotencyKey) {
      return res.status(400).json({
        message: 'Idempotency-Key header (or idempotency_key body field) is required for paid checkout initiation.'
      });
    }

    if (idempotencyKey) {
      const existingByIdempotency = await prisma.payment.findUnique({
        where: { idempotency_key: idempotencyKey }
      });

      if (existingByIdempotency) {
        if (existingByIdempotency.booking_id !== booking_id) {
          return res.status(409).json({ message: 'Idempotency key already used for a different booking.' });
        }

        return res.json({
          message: 'Payment initiation already processed for this idempotency key.',
          checkout_request_id: existingByIdempotency.checkout_request_id,
          payment_status: existingByIdempotency.status
        });
      }
    }

    if (booking.Payment?.status === PaymentStatus.pending && booking.Payment.checkout_request_id) {
      return res.json({
        message: 'An STK push is already pending for this booking.',
        checkout_request_id: booking.Payment.checkout_request_id,
        payment_status: booking.Payment.status
      });
    }

    // Call M-Pesa service to trigger the STK push
    const response = await mpesaProvider.stkPush(phone, booking.total_amount, `BNB-${booking.id}`);
    const checkoutRequestId = response?.CheckoutRequestID;
    if (!checkoutRequestId && booking.total_amount > 0) {
      throw new Error('M-Pesa response missing CheckoutRequestID');
    }

    // Handle free bookings differently
    if (response?.Message && response.Message.includes('Free booking')) {
      // For free bookings, mark as paid immediately
      await prisma.payment.upsert({
        where: { booking_id },
        update: {
          checkout_request_id: checkoutRequestId || null,
          idempotency_key: idempotencyKey || undefined,
          status: PaymentStatus.paid,
          paid_at: new Date()
        },
        create: {
          booking_id,
          amount: booking.total_amount,
          currency: booking.currency,
          checkout_request_id: checkoutRequestId || null,
          idempotency_key: idempotencyKey || null,
          status: PaymentStatus.paid,
          paid_at: new Date()
        }
      });

      // Also update booking status to confirmed
      await prisma.booking.update({
        where: { id: booking_id },
        data: { status: BookingStatus.confirmed }
      });

      return res.json({ 
        message: "Free booking confirmed! No payment required.", 
        checkout_request_id: checkoutRequestId || null,
        is_free: true
      });
    }

    // Use the CheckoutRequestID to track the transaction
    await prisma.payment.upsert({
      where: { booking_id },
      update: {
        checkout_request_id: checkoutRequestId,
        idempotency_key: idempotencyKey || undefined,
        status: PaymentStatus.pending,
        raw_payload: response as any
      },
      create: {
        booking_id,
        amount: booking.total_amount,
        currency: booking.currency,
        checkout_request_id: checkoutRequestId,
        idempotency_key: idempotencyKey || null,
        status: PaymentStatus.pending,
        raw_payload: response as any
      }
    });

    res.json({ message: "STK Push initiated successfully. Please check your phone.", checkout_request_id: checkoutRequestId });
  } catch (error: any) {
    logger.error('STK Initiation Error: ' + error.message);
    res.status(500).json({ message: 'Failed to initiate payment. ' + error.message });
  }
};

export const updatePaymentStatus = async (req: Request, res: Response) => {
  try {
    const { payment_id } = req.params;
    const { status } = req.body;

    if (!['paid', 'failed', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status provided' });
    }

    const payment = await prisma.payment.update({
      where: { id: parseInt(payment_id) },
      data: { status: status as any, paid_at: status === 'paid' ? new Date() : undefined }
    });

    if (status === 'paid' && payment.booking_id) {
      await prisma.booking.update({
        where: { id: payment.booking_id },
        data: { status: BookingStatus.confirmed }
      });
    }

    res.json({ message: `Payment status manually updated to ${status}`, payment });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const reconcilePayment = async (req: Request, res: Response) => {
  try {
    const { payment_id } = req.params;
    const payment = await prisma.payment.findUnique({ where: { id: parseInt(payment_id) } });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.status === PaymentStatus.paid) {
      return res.json({ message: 'Already settled', status: 'paid' });
    }
    if (!payment.checkout_request_id) {
      return res.status(400).json({ message: 'Payment has no checkout request ID to reconcile.' });
    }

    const queryRes = await mpesaProvider.queryStkStatus(payment.checkout_request_id!);
    const resultCode = Number(queryRes.ResultCode);
    if (resultCode === 0) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.paid, paid_at: new Date(), raw_payload: queryRes as any }
      });
      if (payment.booking_id) {
        await prisma.booking.update({
          where: { id: payment.booking_id },
          data: { status: BookingStatus.confirmed }
        });
      }
      return res.json({ message: 'Reconciled successfully', status: 'paid' });
    }

    res.json({ message: `M-Pesa still reports as ${queryRes.ResultDesc}`, status: 'pending' });
  } catch (error: any) {
    res.status(500).json({ message: `Reconciliation failed: ${error.message}` });
  }
};

export const getPaymentStatus = async (req: Request, res: Response) => {
  try {
    const { payment_id } = req.params;
    const payment = await prisma.payment.findUnique({ where: { id: parseInt(payment_id) } });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.json({ status: payment.status, payment });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadInvoice = async (req: Request, res: Response) => {
  try {
    const { payment_id } = req.params;
    const payment = await prisma.payment.findUnique({ where: { id: parseInt(payment_id) } });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    const booking = await prisma.booking.findUnique({
      where: { id: payment.booking_id || undefined },
      include: {
        Room: { select: { name: true } },
        users: { select: { name: true, phone: true } }
      }
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${payment_id}.pdf`);

    generateInvoice(booking, payment, res);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const mpesaCallback = async (req: Request, res: Response) => {
  if (!isMpesaCallbackRequestTrusted(req)) {
    logger.warn(`Blocked untrusted M-Pesa callback from ${req.ip || 'unknown-ip'}`);
    return res.status(403).json({ ResultCode: 'C2B00012', ResultDesc: 'Unauthorized callback source' });
  }

  const { Body } = req.body;
  if (!Body || !Body.stkCallback) {
    logger.warn('Invalid M-Pesa callback received');
    return res.status(400).json({ ResultCode: 'C2B00011', ResultDesc: 'Invalid Body' });
  }
  const result = Body.stkCallback;

  // Acknowledge receipt of the callback immediately
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  try {
    const payment = await prisma.payment.findUnique({
      where: { checkout_request_id: result.CheckoutRequestID }
    });

    if (!payment) {
      logger.error(`Payment not found for checkout: ${result.CheckoutRequestID}`);
      return;
    }

    // Prevent processing already completed transactions
    if (payment.status === 'paid') {
        logger.info(`Callback received for already paid booking: ${payment.booking_id}. Ignoring.`);
        return;
    }

    if (!payment.booking_id) {
      logger.error(`Payment ${payment.id} has no booking_id`);
      return;
    }

    if (Number(result.ResultCode) === 0) {
      const mpesa_id = result?.CallbackMetadata?.Item?.find((i: any) => i.Name === 'MpesaReceiptNumber')?.Value;
      let bookingForSideEffects: any = null;
      let notif: any = null;
      let alreadyProcessed = false;

      await prisma.$transaction(async (tx) => {
        const paymentUpdate = await tx.payment.updateMany({
          where: { id: payment.id, status: PaymentStatus.pending },
          data: {
            status: PaymentStatus.paid,
            mpesa_transaction_id: mpesa_id ? String(mpesa_id) : payment.checkout_request_id || undefined,
            paid_at: new Date(),
            raw_payload: req.body as any
          }
        });

        if (paymentUpdate.count === 0) {
          alreadyProcessed = true;
          return;
        }

        bookingForSideEffects = await tx.booking.findUnique({
          where: { id: payment.booking_id! },
          include: { users: true, Room: true }
        });
        if (!bookingForSideEffects) {
          throw new Error('Booking lost');
        }

        await tx.booking.update({
          where: { id: payment.booking_id! },
          data: { status: BookingStatus.confirmed }
        });

        const fileName = `invoice-${payment.booking_id!}.pdf`;
        const invoiceNumber = `INV-${payment.booking_id!}-${payment.id}`;
        await tx.invoice.upsert({
          where: { booking_id: payment.booking_id! },
          create: {
            booking_id: payment.booking_id!,
            invoice_number: invoiceNumber,
            pdf_url: `/invoices/${fileName}`
          },
          update: {
            pdf_url: `/invoices/${fileName}`
          }
        });

        notif = await tx.notification.create({
          data: {
            user_id: bookingForSideEffects.user_id,
            type: 'PAYMENT_SUCCESS',
            title: 'Payment Confirmed',
            message: `Your payment for booking #${payment.booking_id!} was successful.`,
            redirect_url: `/my-bookings`
          }
        });
      });

      if (alreadyProcessed) {
        logger.info(`Duplicate callback ignored for checkout: ${result.CheckoutRequestID}`);
        return;
      }

      if (bookingForSideEffects) {
        try {
          const filePath = path.join(process.cwd(), 'public', 'invoices', `invoice-${payment.booking_id!}.pdf`);
          const dir = path.dirname(filePath);
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          const stream = fs.createWriteStream(filePath);
          generateInvoice(
            bookingForSideEffects,
            {
              ...payment,
              status: PaymentStatus.paid,
              mpesa_transaction_id: mpesa_id ? String(mpesa_id) : payment.checkout_request_id,
              paid_at: new Date()
            } as any,
            stream
          );
        } catch (invoiceError: any) {
          logger.warn(`Invoice generation failed for booking ${payment.booking_id}: ${invoiceError.message}`);
        }
      }

      if (notif && bookingForSideEffects?.user_id) {
        await socketProvider.sendNotification(bookingForSideEffects.user_id, notif);
      }

      logger.info(`Payment successful for booking: ${payment.booking_id!}`);
    } else {
      await prisma.payment.updateMany({
        where: { id: payment.id, status: PaymentStatus.pending },
        data: { status: PaymentStatus.failed, raw_payload: req.body as any }
      });
      logger.warn(`Payment failed for booking: ${payment.booking_id}. Code: ${result.ResultCode} - ${result.ResultDesc}`);
    }

  } catch (error: any) {
    logger.error('Mpesa Callback Processing Error: ' + error.message);
  }
};

export const initiatePayout = async (req: Request, res: Response) => {
  const validation = InitiatePayoutSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: 'Invalid input', errors: validation.error.errors });
  }

  const user = (req as any).user;
  if (!user?.id) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const actorRole = user.role as Role;
  const actorId = Number(user.id);
  const targetUserId = validation.data.user_id || actorId;

  if (actorRole !== Role.SUPER_ADMIN && targetUserId !== actorId) {
    return res.status(403).json({ message: 'Forbidden: cannot create payout for another user' });
  }

  try {
    const idempotencyKeyHeader = getHeaderValue(req, ['idempotency-key', 'Idempotency-Key']);
    const payout = await paymentService.initiatePayout({
      userId: targetUserId,
      actorRole,
      amount: validation.data.amount,
      currency: validation.data.currency,
      provider: validation.data.provider,
      recipient: validation.data.recipient,
      description: validation.data.description,
      idempotencyKey: idempotencyKeyHeader || validation.data.idempotency_key
    });

    return res.status(201).json({ message: 'Payout initiated', payout });
  } catch (error: any) {
    logger.error(`initiatePayout_error: ${error.message}`);
    return res.status(500).json({ message: error.message });
  }
};

export const listPayouts = async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user?.id) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);

  try {
    const result = await paymentService.getPayouts(
      { userId: Number(user.id), role: user.role as Role },
      Number.isFinite(page) && page > 0 ? page : 1,
      Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 20
    );
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPayoutStatus = async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user?.id) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const payoutId = Number(req.params.payout_id);
  if (!Number.isFinite(payoutId) || payoutId <= 0) {
    return res.status(400).json({ message: 'Invalid payout id' });
  }

  try {
    const payout = await paymentService.getPayoutStatus(payoutId, {
      userId: Number(user.id),
      role: user.role as Role
    });
    return res.json({ payout });
  } catch (error: any) {
    const code = error.message === 'Forbidden' ? 403 : error.message === 'Payout not found' ? 404 : 500;
    return res.status(code).json({ message: error.message });
  }
};
