import { Request, Response } from 'express';
import { PrismaClient, BookingStatus } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient();

export const createBooking = async (req: Request, res: Response) => {
  const { room_id, check_in, check_out } = req.body;
  const user_id = (req as any).user.id;

  try {
    // 1. Overlap Check
    const overlap = await prisma.booking.findFirst({
      where: {
        room_id,
        status: { in: [BookingStatus.confirmed, BookingStatus.paid, BookingStatus.pending] },
        OR: [
          { check_in: { lte: new Date(check_out) }, check_out: { gte: new Date(check_in) } }
        ]
      }
    });

    if (overlap) {
      return res.status(400).json({ message: "Dates are no longer available" });
    }

    const room = await prisma.room.findUnique({ where: { id: room_id } });
    if (!room) return res.status(404).json({ message: "Room not found" });

    const diffTime = Math.abs(new Date(check_out).getTime() - new Date(check_in).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const total_amount = room.price_per_night * diffDays;

    const booking = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.create({
        data: {
          user_id,
          room_id,
          check_in: new Date(check_in),
          check_out: new Date(check_out),
          total_amount,
          status: BookingStatus.pending,
          test_session_id: (req as any).test_session_id
        }
      });

      await tx.auditLog.create({
        data: { user_id, action: 'CREATE', entity: 'booking', entity_id: b.id }
      });

      return b;
    });

    res.status(201).json(booking);
  } catch (error: any) {
    logger.error('Create Booking Error: ' + error.message);
    res.status(500).json({ message: "Failed to create booking" });
  }
};

export const getMyBookings = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    const bookings = await prisma.booking.findMany({
      where: { user_id },
      include: { room: { include: { images: true } }, payment: true },
      orderBy: { created_at: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBookingStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const user_id = (req as any).user.id;

  try {
    const booking = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: { status }
    });

    await prisma.auditLog.create({
      data: { user_id, action: 'UPDATE_STATUS', entity: 'booking', entity_id: booking.id, details: { status } }
    });

    res.json(booking);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
