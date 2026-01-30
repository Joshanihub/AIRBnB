import { Request, Response } from 'express';
import { PrismaClient, PaymentStatus, BookingStatus } from '@prisma/client';
import { z } from 'zod';
import logger from '../utils/logger';
import mpesaService from '../services/mpesa.service';
import { Queue } from 'bullmq';
import { connection } from '../config/redis';
import prisma from '../config/db';
import socketService from '../services/socket.service';

const invoiceQueue = new Queue('invoice-queue', { connection });

export const initiateStkPush = async (req: Request, res: Response) => {
  const { booking_id, phone } = req.body;
  const user_id = (req as any).user.id;

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: booking_id },
      include: { room: true }
    });

    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.user_id !== user_id) return res.status(403).json({ message: "Unauthorized" });

    const response = await mpesaService.stkPush(phone, booking.total_amount, `BNB-${booking.id}`);

    await prisma.payment.upsert({
      where: { booking_id },
      update: {
        checkout_request_id: response.CheckoutRequestID,
        status: PaymentStatus.pending
      },
      create: {
        booking_id,
        amount: booking.total_amount,
        checkout_request_id: response.CheckoutRequestID,
        status: PaymentStatus.pending,
        test_session_id: (req as any).test_session_id
      }
    });

    res.json({ message: "STK Push initiated", checkout_id: response.CheckoutRequestID });
  } catch (error: any) {
    logger.error('STK Initiation Error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const mpesaCallback = async (req: Request, res: Response) => {
  const { Body } = req.body;
  const result = Body.stkCallback;

  try {
    const payment = await prisma.payment.findUnique({
      where: { checkout_request_id: result.CheckoutRequestID }
    });

    if (!payment) {
      logger.error(`Payment not found for checkout: ${result.CheckoutRequestID}`);
      return res.status(200).json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    if (result.ResultCode === 0) {
      const mpesa_id = result.CallbackMetadata.Item.find((i: any) => i.Name === 'MpesaReceiptNumber').Value;

      const booking = await prisma.booking.findUnique({ where: { id: payment.booking_id } });
      if (!booking) throw new Error('Booking lost');

      await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.paid,
            mpesa_transaction_id: mpesa_id,
            paid_at: new Date()
          }
        });

        await tx.booking.update({
          where: { id: payment.booking_id },
          data: { status: BookingStatus.paid }
        });

        await tx.invoice.create({
          data: {
            booking_id: payment.booking_id,
            invoice_number: `INV-${Date.now()}-${payment.booking_id}`
          }
        });

        const notif = await tx.notification.create({
          data: {
            user_id: booking.user_id,
            type: 'PAYMENT_SUCCESS',
            title: 'Payment Confirmed',
            message: `Your payment for booking #${payment.booking_id} was successful.`,
            redirect_url: `/my-bookings`
          }
        });

        // 1. Real-time Notification
        socketService.sendNotification(booking.user_id, notif);

        // 2. Queue Background Job for PDF
        await invoiceQueue.add('generate-pdf', { bookingId: booking.id });
      });

      logger.info(`Payment successful for booking: ${payment.booking_id}`);
    } else {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.failed }
      });
      logger.warn(`Payment failed for booking: ${payment.booking_id}. Code: ${result.ResultCode}`);
    }

    res.json({ ResultCode: 0, ResultDesc: "Success" });
  } catch (error: any) {
    logger.error('Mpesa Callback Error: ' + error.message);
    res.status(500).json({ message: "Internal callback error" });
  }
};
