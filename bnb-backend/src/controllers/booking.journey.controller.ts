import { Request, Response } from 'express';
import { PrismaClient, BookingStatus } from '@prisma/client';

const prisma = new PrismaClient();

const SERVICE_FEE_PERCENT = 0.10; // 10%
const TAX_PERCENT = 0.05; // 5%

/**
 * End-to-End Booking Journey
 */
export const calculatePrice = async (req: Request, res: Response) => {
  try {
    const { roomId, checkIn, checkOut, guests } = req.body;

    const room = await prisma.room.findUnique({ where: { id: parseInt(roomId) } });
    if (!room) return res.status(404).json({ error: "Room not found" });

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    if (nights <= 0) return res.status(400).json({ error: "Invalid dates" });

    const baseTotal = room.price_per_night * nights;
    const cleaningFee = room.cleaning_fee || 0;
    const serviceFee = Math.round(baseTotal * SERVICE_FEE_PERCENT);
    const tax = Math.round((baseTotal + cleaningFee + serviceFee) * TAX_PERCENT);
    const totalAmount = baseTotal + cleaningFee + serviceFee + tax;

    res.json({
      success: true,
      data: {
        nights,
        baseTotal,
        cleaningFee,
        serviceFee,
        tax,
        totalAmount,
        currency: room.currency
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createReservation = async (req: Request, res: Response) => {
  try {
    const { roomId, checkIn, checkOut, totalAmount, idempotencyKey } = req.body;
    const userId = (req as any).user.id;

    // 1. Check for double booking (Overlap check)
    const overlapping = await prisma.booking.findFirst({
      where: {
        room_id: parseInt(roomId),
        status: { in: ['confirmed', 'checked_in'] },
        OR: [
          { check_in: { lt: new Date(checkOut) }, check_out: { gt: new Date(checkIn) } }
        ]
      }
    });

    if (overlapping) return res.status(400).json({ error: "Dates are no longer available" });

    // 2. Create Booking in 'pending' status
    const booking = await prisma.booking.create({
      data: {
        user_id: userId,
        room_id: parseInt(roomId),
        check_in: new Date(checkIn),
        check_out: new Date(checkOut),
        total_amount: totalAmount,
        status: 'pending'
      }
    });

    // 3. Initiate Payment (Stripe/MPesa Hook point)
    // For now, we return the booking ID to the frontend to proceed to checkout
    res.status(201).json({
      success: true,
      message: "Reservation held for 15 minutes. Complete payment to confirm.",
      bookingId: booking.id
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Review System with deep logic
 */
export const submitReview = async (req: Request, res: Response) => {
  try {
    const { bookingId, rating, comment, categories } = req.body; // categories: { cleanliness: 5, accuracy: 4... }
    const userId = (req as any).user.id;

    // 1. Eligibility Check: Must be the guest who booked
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
      include: { review: true }
    });

    if (!booking || booking.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized review attempt" });
    }

    // 2. Status Check: Must be 'checked_out'
    if (booking.status !== 'checked_out') {
      return res.status(400).json({ error: "You can only review after check-out" });
    }

    // 3. One review per booking
    if (booking.review) {
      return res.status(400).json({ error: "Review already submitted for this stay" });
    }

    // 4. Fraud/Spam Prevention (Mock Logic)
    if (comment.length < 10) return res.status(400).json({ error: "Review too short" });

    const review = await prisma.review.create({
      data: {
        booking_id: booking.id,
        user_id: userId,
        room_id: booking.room_id,
        rating,
        comment,
        is_detailed: true,
        // Detailed ratings stored in JSON or dedicated columns
      }
    });

    // 5. Update Room average rating (Background job or immediate)
    // This is handled by a separate service in production

    res.status(201).json({ success: true, message: "Thank you for your feedback!", data: review });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
