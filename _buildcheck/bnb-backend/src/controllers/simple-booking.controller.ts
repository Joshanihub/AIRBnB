import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';

export const createSimpleBooking = async (req: Request, res: Response) => {
  const { room_id, check_in, check_out, guests = 1, currency = 'USD' } = req.body;
  const user_id = (req as any).user.id;

  try {
    console.log('Creating booking with data:', { room_id, check_in, check_out, guests, currency, user_id });

    const room = await prisma.room.findUnique({
      where: { id: parseInt(room_id) }
    });

    if (!room) {
      return res.status(404).json({ message: "Property not found" });
    }

    const start = new Date(check_in);
    const end = new Date(check_out);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    const totalAmount = room.price_per_night * nights;

    const newBooking = await prisma.booking.create({
      data: {
        user_id,
        room_id: parseInt(room_id),
        check_in: start,
        check_out: end,
        total_amount: totalAmount,
        currency: currency,
        status: BookingStatus.pending
      }
    });

    console.log('Booking created successfully:', newBooking.id);
    res.status(201).json(newBooking);

  } catch (error: any) {
    console.error('Simple booking error:', error);
    logger.error('Simple Booking Creation Error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};
