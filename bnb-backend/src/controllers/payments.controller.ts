import { Request, Response } from 'express';
import { PaymentStatus, BookingStatus, PrismaClient } from '@prisma/client';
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

const shouldDisableRedis = process.env.DISABLE_REDIS === 'true';
const invoiceQueue = shouldDisableRedis ? null : new Queue('invoice-queue', { connection });

const InitiateStkPushSchema = z.object({
  booking_id: z.number().int().positive(),
  phone: z.string().min(10).max(15), // Basic phone number validation
});

export const initiateStkPush = async (req: Request, res: Response) => {
  const validation = InitiateStkPushSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: "Invalid input", errors: validation.error.errors });
  }

  const { booking_id, phone } = validation.data;
  const user_id = (req as any).user.id;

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

    // Call M-Pesa service to trigger the STK push
    const response = await mpesaService.stkPush(phone, booking.total_amount, `BNB-${booking.id}`);

    // Handle free bookings differently
    if (response.Message && response.Message.includes('Free booking')) {
      // For free bookings, mark as paid immediately
      await prisma.payment.upsert({
        where: { booking_id },
        update: {
          checkout_request_id: response.CheckoutRequestID,
          status: PaymentStatus.paid,
          paid_at: new Date()
        },
        create: {
          booking_id,
          amount: booking.total_amount,
          currency: booking.currency,
          checkout_request_id: response.CheckoutRequestID,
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
        checkout_request_id: response.CheckoutRequestID,
        is_free: true
      });
    }

    // Use the CheckoutRequestID to track the transaction
    await prisma.payment.upsert({
      where: { booking_id },
      update: {
        checkout_request_id: response.CheckoutRequestID,
        status: PaymentStatus.pending,
      },
      create: {
        booking_id,
        amount: booking.total_amount,
        currency: booking.currency,
        checkout_request_id: response.CheckoutRequestID,
        status: PaymentStatus.pending
      }
    });

    res.json({ message: "STK Push initiated successfully. Please check your phone.", checkout_request_id: response.CheckoutRequestID });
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

    const queryRes = await mpesaService.queryStkStatus(payment.checkout_request_id!);
    if (queryRes.ResultCode === '0') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.paid, paid_at: new Date() }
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

    if (result.ResultCode === 0) {
      const mpesa_id = result.CallbackMetadata.Item.find((i: any) => i.Name === 'MpesaReceiptNumber').Value;

      const booking = await prisma.booking.findUnique({
        where: { id: payment.booking_id! },
        include: { users: true, Room: true }
      });
      if (!booking) throw new Error('Booking lost');

      await prisma.$transaction(async (tx: PrismaClient) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.paid,
            mpesa_transaction_id: mpesa_id,
            paid_at: new Date()
          }
        });

        await tx.booking.update({
          where: { id: payment.booking_id! },
          data: { status: BookingStatus.confirmed }
        });

        const invoiceNumber = `INV-${Date.now()}-${payment.booking_id!}`;
        const fileName = `invoice-${payment.booking_id!}-${Date.now()}.pdf`;
        const filePath = path.join(process.cwd(), 'public', 'invoices', fileName);

        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        const stream = fs.createWriteStream(filePath);

        generateInvoice(booking, payment, stream);

        await tx.invoice.create({
          data: {
            booking_id: payment.booking_id!,
            invoice_number: invoiceNumber,
            pdf_url: `/invoices/${fileName}`
          }
        });

        const notif = await tx.notification.create({
          data: {
            user_id: booking.user_id,
            type: 'PAYMENT_SUCCESS',
            title: 'Payment Confirmed',
            message: `Your payment for booking #${payment.booking_id!} was successful.`,
            redirect_url: `/my-bookings`
          }
        });
        socketService.sendNotification(booking.user_id, notif);
      });

      logger.info(`Payment successful for booking: ${payment.booking_id!}`);
    } else {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.failed }
      });
      logger.warn(`Payment failed for booking: ${payment.booking_id}. Code: ${result.ResultCode} - ${result.ResultDesc}`);
    }

  } catch (error: any) {
    logger.error('Mpesa Callback Processing Error: ' + error.message);
  }
};
