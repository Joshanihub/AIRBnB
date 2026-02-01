import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import logger from '../utils/logger';
import prisma from '../config/db';

export const createBooking = async (req: Request, res: Response) => {
  const { room_id, check_in, check_out, guests } = req.body;
  const user_id = (req as any).user.id;

  try {
    // 1. Fetch Room & Validate Capacity
    const room = await prisma.room.findUnique({
      where: { id: parseInt(room_id) },
      include: { owner: true }
    });

    if (!room) return res.status(404).json({ message: "Property not found" });

    if (guests > room.capacity) {
      return res.status(400).json({
        message: `This property only accommodates ${room.capacity} guests. You requested ${guests}.`
      });
    }

    // 2. Availability Overlap Check
    const overlap = await prisma.booking.findFirst({
      where: {
        room_id: parseInt(room_id),
        status: { in: [BookingStatus.confirmed, BookingStatus.pending] },
        OR: [
          {
            AND: [
              { check_in: { lte: new Date(check_in) } },
              { check_out: { gte: new Date(check_in) } }
            ]
          },
          {
            AND: [
              { check_in: { lte: new Date(check_out) } },
              { check_out: { gte: new Date(check_out) } }
            ]
          }
        ]
      }
    });

    if (overlap) {
      return res.status(400).json({ message: "The selected dates are no longer available. Please choose another range." });
    }

    // 3. Price Calculation (Backend side for security)
    const start = new Date(check_in);
    const end = new Date(check_out);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    const basePrice = room.price_per_night * nights;
    const serviceFee = 25; // Standard platform fee
    const cleaningFee = 15; // Standard cleaning fee
    const totalAmount = basePrice + serviceFee + cleaningFee;

    // 4. Atomic Transaction: Create Booking + Payment Record + Audit Log
    const booking = await prisma.$transaction(async (tx) => {
      const newBooking = await tx.booking.create({
        data: {
          user_id,
          room_id: parseInt(room_id),
          check_in: start,
          check_out: end,
          total_amount: totalAmount,
          status: BookingStatus.pending,
          test_session_id: (req as any).test_session_id
        }
      });

      // Initialize Payment Record
      await tx.payment.create({
        data: {
          booking_id: newBooking.id,
          amount: totalAmount,
          status: PaymentStatus.pending,
          test_session_id: (req as any).test_session_id
        }
      });

      // Security Audit
      await tx.auditLog.create({
        data: {
          user_id,
          action: 'CREATE_BOOKING',
          entity: 'booking',
          entity_id: newBooking.id,
          new_values: { totalAmount, guests, dates: `${check_in} to ${check_out}` }
        }
      });

      return newBooking;
    });

    logger.info(`New booking created: ${booking.id} by user ${user_id}`);
    res.status(201).json(booking);

  } catch (error: any) {
    logger.error('Market-Ready Booking Error: ' + error.message);
    res.status(500).json({ message: "Failed to process booking request. Please try again." });
  }
};

export const getMyBookings = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    const bookings = await prisma.booking.findMany({
      where: { user_id },
      include: {
        room: {
          include: {
            images: { where: { is_primary: true } },
            owner: { select: { name: true, is_superhost: true } }
          }
        },
        payment: true
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: "Error retrieving your trips" });
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;

  try {
    const booking = await prisma.booking.findUnique({ where: { id: parseInt(id) } });
    if (!booking || booking.user_id !== user_id) {
      return res.status(403).json({ message: "Unauthorized to cancel this booking" });
    }

    if (booking.status === BookingStatus.checked_in) {
      return res.status(400).json({ message: "Cannot cancel a stay that has already started" });
    }

    await prisma.booking.update({
      where: { id: parseInt(id) },
      data: { status: BookingStatus.cancelled }
    });

    res.json({ message: "Booking cancelled successfully" });
  } catch (error: any) {
    res.status(500).json({ message: "Cancellation failed" });
  }
};
