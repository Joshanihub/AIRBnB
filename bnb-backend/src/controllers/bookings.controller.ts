import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus, Prisma, Role } from '@prisma/client';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';
import { z } from 'zod';

const CreateBookingSchema = z.object({
  room_id: z.number().int().positive(),
  check_in: z.string().datetime(),
  check_out: z.string().datetime(),
});

export const createBooking = async (req: Request, res: Response) => {
  // ... (existing createBooking function is unchanged)
  const validation = CreateBookingSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: "Invalid input", errors: validation.error.errors });
  }

  const { room_id, check_in, check_out } = validation.data;
  const user_id = (req as any).user.id;
  const start = new Date(check_in);
  const end = new Date(check_out);

  if (start >= end) return res.status(400).json({ message: "Check-out must be after check-in." });
  if (start < new Date()) return res.status(400).json({ message: "Booking date cannot be in the past." });

  try {
    const result = await prisma.$transaction(async (tx) => {
      const conflictingBooking = await tx.booking.findFirst({
        where: {
          room_id: room_id,
          status: { notIn: [BookingStatus.cancelled, BookingStatus.checked_out] },
          check_in: { lt: end },
          check_out: { gt: start },
        },
      });

      if (conflictingBooking) {
        throw new Error("Conflict: Dates are unavailable.");
      }

      const room = await tx.room.findUnique({ where: { id: room_id } });
      if (!room) throw new Error("Not Found: Property not found.");
      if (room.owner_id === user_id) throw new Error("Forbidden: Cannot book your own property.");

      const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const total_amount = (room.price_per_night * nights);

      const newBooking = await tx.booking.create({
        data: { user_id, room_id, check_in: start, check_out: end, total_amount, status: BookingStatus.pending },
      });

      await tx.payment.create({
        data: { booking_id: newBooking.id, amount: total_amount, status: PaymentStatus.pending },
      });

      return newBooking;
    });

    res.status(201).json(result);

  } catch (error: any) {
    if (error.message.startsWith('Conflict')) return res.status(409).json({ message: error.message });
    if (error.message.startsWith('Not Found')) return res.status(404).json({ message: error.message });
    if (error.message.startsWith('Forbidden')) return res.status(403).json({ message: error.message });
    logger.error('Booking Creation Error: ' + error.message);
    res.status(500).json({ message: 'An unexpected error occurred.' });
  }
};

export const checkIn = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;

  try {
    const booking = await prisma.booking.findFirst({
      where: { id: parseInt(id), user_id: user_id }
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found or you are not the owner of this booking." });
    }

    if (booking.status !== BookingStatus.confirmed) {
      return res.status(400).json({ message: `Cannot check in to a booking with status: ${booking.status}` });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: { status: BookingStatus.checked_in }
    });

    // TODO: Implement real-time notification to the host
    logger.info(`Guest ${user_id} checked into booking ${id}. Notifying host.`);

    res.json({ message: "Successfully checked in.", booking: updatedBooking });
  } catch (error: any) {
    logger.error(`Check-in Error for booking ${id}:`, error);
    res.status(500).json({ message: "An error occurred during check-in." });
  }
};

export const checkOut = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;

  try {
    const booking = await prisma.booking.findFirst({
      where: { id: parseInt(id), user_id: user_id }
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found or you are not the owner of this booking." });
    }

    if (booking.status !== BookingStatus.checked_in) {
      return res.status(400).json({ message: `Cannot check out from a booking with status: ${booking.status}` });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: { status: BookingStatus.checked_out }
    });

    // TODO: Implement real-time notification to the host
    logger.info(`Guest ${user_id} checked out of booking ${id}. Notifying host.`);

    res.json({ message: "Successfully checked out.", booking: updatedBooking });
  } catch (error: any) {
    logger.error(`Check-out Error for booking ${id}:`, error);
    res.status(500).json({ message: "An error occurred during check-out." });
  }
};

export const getMyBookings = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    const bookings = await prisma.booking.findMany({
      where: { user_id },
      include: {
        room: { include: { images: { where: { is_primary: true } } } },
        payment: true
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: { room: true, payment: true }
        });
        res.json(booking);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const cancelBooking = async (req: Request, res: Response) => {
    const { id } = req.params;
    const user_id = (req as any).user.id;
    try {
        const booking = await prisma.booking.findUnique({ where: { id: parseInt(id) } });
        if (!booking) return res.status(404).json({ message: "Booking not found" });
        if (booking.user_id !== user_id) return res.status(403).json({ message: "Unauthorized" });
        if (booking.status === BookingStatus.cancelled) return res.status(400).json({ message: "Booking already cancelled" });
        const updatedBooking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: { status: BookingStatus.cancelled }
        });
        res.json({ message: "Booking cancelled successfully", booking: updatedBooking });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
