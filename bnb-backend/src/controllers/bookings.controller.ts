import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import logger from '../utils/logger';
import prisma from '../config/db';
import { RecommendationService } from '../services/recommendation.service';
import { GlobalService } from '../services/global.service';

export const createBooking = async (req: Request, res: Response) => {
  const { room_id, check_in, check_out, guests, currency = 'USD' } = req.body;
  const user_id = (req as any).user.id;

  try {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(room_id) },
      include: { owner: true }
    });

    if (!room) return res.status(404).json({ message: "Property not found" });

    if (guests > room.capacity) {
      return res.status(400).json({
        message: `This property only accommodates ${room.capacity} guests.`
      });
    }

    const overlap = await prisma.booking.findFirst({
      where: {
        room_id: parseInt(room_id),
        status: { in: [BookingStatus.confirmed, BookingStatus.pending] },
        OR: [
          { AND: [ { check_in: { lte: new Date(check_in) } }, { check_out: { gte: new Date(check_in) } } ] },
          { AND: [ { check_in: { lte: new Date(check_out) } }, { check_out: { gte: new Date(check_out) } } ] }
        ]
      }
    });

    if (overlap) {
      return res.status(400).json({ message: "Selected dates are unavailable." });
    }

    const start = new Date(check_in);
    const end = new Date(check_out);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    // 4️⃣ GLOBAL-READY: Handle Multi-currency conversion
    const priceInUsd = room.price_per_night * nights;
    const serviceFeeUsd = 25;
    const cleaningFeeUsd = 15;
    const totalUsd = priceInUsd + serviceFeeUsd + cleaningFeeUsd;

    const finalAmount = GlobalService.convertCurrency(totalUsd, 'USD', currency);

    const booking = await prisma.$transaction(async (tx) => {
      const newBooking = await tx.booking.create({
        data: {
          user_id,
          room_id: parseInt(room_id),
          check_in: start,
          check_out: end,
          total_amount: finalAmount,
          currency: currency,
          status: BookingStatus.pending,
          test_session_id: (req as any).test_session_id
        }
      });

      await tx.payment.create({
        data: {
          booking_id: newBooking.id,
          amount: finalAmount,
          currency: currency,
          status: PaymentStatus.pending,
          test_session_id: (req as any).test_session_id
        }
      });

      // 2️⃣ EXPERIENCE-FIRST: Pre-generate itinerary stub
      await RecommendationService.generateSmartItinerary(newBooking.id);

      return newBooking;
    });

    res.status(201).json(booking);
  } catch (error: any) {
    logger.error('Booking Creation Error: ' + error.message);
    res.status(500).json({ message: error.message });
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
            owner: { select: { id: true, name: true, trust_score: true } }
          }
        },
        payment: true
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getItinerary = async (req: Request, res: Response) => {
    const { id } = req.params;
    const user_id = (req as any).user.id;

    try {
        const itinerary = await prisma.itinerary.findUnique({
            where: { booking_id: parseInt(id) }
        });

        if (!itinerary || (itinerary.user_id !== user_id && (req as any).user.role !== 'admin')) {
            return res.status(404).json({ message: "Itinerary not found or unauthorized" });
        }

        res.json(itinerary);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getBookingById = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: { room: true }
        });
        res.json(booking);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
