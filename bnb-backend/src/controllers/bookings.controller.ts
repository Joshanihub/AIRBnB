import { Request, Response } from 'express';
import { BookingStatus, PaymentStatus, Role, PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';
import { z } from 'zod';

const CreateBookingSchema = z.object({
  room_id: z.number().int().positive(),
  check_in: z.string().datetime(),
  check_out: z.string().datetime(),
  is_insured: z.boolean().optional(),
});

export const createBooking = async (req: Request, res: Response) => {
  const validation = CreateBookingSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: "Invalid input", errors: validation.error.errors });
  }

  const { room_id, check_in, check_out, is_insured } = validation.data;
  const user_id = (req as any).user.id;
  const start = new Date(check_in);
  const end = new Date(check_out);

  if (start >= end) return res.status(400).json({ message: "Check-out must be after check-in." });
  
  // Compare only dates, not times, to allow same-day bookings
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to midnight for proper date comparison
  if (start < today) return res.status(400).json({ message: "Booking date cannot be in the past." });

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check for conflicting bookings
      const conflictingBooking = await tx.booking.findFirst({
        where: {
          room_id: room_id,
          status: { in: [BookingStatus.pending, BookingStatus.confirmed, BookingStatus.checked_in] },
          AND: [
            { check_in: { lt: end } },
            { check_out: { gt: start } },
          ],
        },
      });

      if (conflictingBooking) {
        throw new Error("Conflict: Dates are already booked.");
      }

      // 2. Check room availability by checking existing bookings
      const existingBookings = await tx.booking.count({
        where: {
          room_id: room_id,
          status: { in: [BookingStatus.confirmed, BookingStatus.checked_in] },
          AND: [
            { check_in: { lt: end } },
            { check_out: { gt: start } },
          ],
        },
      });

      // If there are existing confirmed bookings, the dates are unavailable
      if (existingBookings > 0) {
        throw new Error("Conflict: Property is unavailable during these dates.");
      }

      // 3. Fetch property details
      const room = await tx.room.findUnique({ where: { id: room_id } });
      if (!room) throw new Error("Not Found: Property not found.");
      if (room.owner_id === user_id) throw new Error("Forbidden: Cannot book your own property.");
      if (!room.is_active || !room.is_published) throw new Error("Forbidden: Listing is currently unavailable.");

      // 4. Calculate pricing (using room's price_per_night, could be extended to use Availability.price overrides)
      const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const accommodation = room.price_per_night * nights;
      const cleaningFee = room.cleaning_fee;
      const serviceFee = room.price_per_night === 0 ? 0 : 25;
      const luxuryTax = room.price_per_night === 0 ? 0 : 45;
      const insuranceFee = (is_insured && room.price_per_night !== 0) ? 2 : 0; // Rounded from 1.5
      const total_amount = accommodation + cleaningFee + serviceFee + luxuryTax + insuranceFee;

      // 5. Create Booking
      const newBooking = await tx.booking.create({
        data: {
          user_id,
          room_id,
          check_in: start,
          check_out: end,
          total_amount,
          status: BookingStatus.pending,
          currency: room.currency,
          is_insured: is_insured || false
        },
      });

      // 6. Create initial Payment record
      await tx.payment.create({
        data: {
          booking_id: newBooking.id,
          amount: total_amount,
          status: PaymentStatus.pending,
          currency: room.currency
        },
      });

      return newBooking;
    });

    res.status(201).json(result);

  } catch (error: any) {
    if (error.message.startsWith('Conflict')) return res.status(409).json({ message: error.message });
    if (error.message.startsWith('Not Found')) return res.status(404).json({ message: error.message });
    if (error.message.startsWith('Forbidden')) return res.status(403).json({ message: error.message });
    logger.error('Booking Creation Error: ' + error.message);
    res.status(500).json({ message: 'An unexpected error occurred during booking.' });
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

    logger.info(`Guest ${user_id} checked into booking ${id}.`);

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

    logger.info(`Guest ${user_id} checked out of booking ${id}.`);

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
        Room: {
          include: {
            RoomImage: { where: { is_primary: true } },
            users: { select: { id: true, name: true, profile_picture_url: true } }
          }
        },
        Payment: true
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
    const { id } = req.params;
    const user_id = (req as any).user.id;
    const role = (req as any).user.role;

    try {
        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: {
                Room: { include: { users: true } },
                Payment: true,
                users: true
            }
        });

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        // Security: Only Guest, Host, or Admin can see booking details
        const isGuest = booking.user_id === user_id;
        const isHost = booking.Room?.owner_id === user_id;
        const isAdmin = role === Role.SUPER_ADMIN;

        if (!isGuest && !isHost && !isAdmin) {
            return res.status(403).json({ message: "Access denied" });
        }

        res.json(booking);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const cancelBooking = async (req: Request, res: Response) => {
    const { id } = req.params;
    const user_id = (req as any).user.id;
    const role = (req as any).user.role;

    try {
        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: { Room: true }
        });

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        // Authorization
        if (booking.user_id !== user_id && booking.Room?.owner_id !== user_id && role !== Role.SUPER_ADMIN) {
            return res.status(403).json({ message: "Unauthorized" });
        }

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

export const getItinerary = async (req: Request, res: Response) => {
    const { id } = req.params;
    const user_id = (req as any).user.id;

    try {
        const booking = await prisma.booking.findFirst({
            where: { id: parseInt(id), user_id },
            include: {
                Room: true,
                Itinerary: true
            }
        });

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        // If itinerary exists, return it
        if (booking.Itinerary) {
            return res.json(booking.Itinerary);
        }

        // Generate AI-powered itinerary based on room features
        const room = booking.Room;
        if (!room) {
            return res.status(404).json({ message: "Room not found for this booking" });
        }

        const checkIn = new Date(booking.check_in);
        const checkOut = new Date(booking.check_out);
        const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

        // Generate itinerary plan based on experience tags and room features
        let plan: any[] = [];
        for (let day = 1; day <= nights; day++) {
            const activities = [];

            // Morning activity based on room features
            if (room.experience_tags?.includes('safari') || room.experience_tags?.includes('wildlife')) {
                activities.push({
                    time: '06:00',
                    activity: 'Sunrise Safari Drive',
                    location: room.address || 'Local Reserve',
                    description: 'Experience the golden hour with wildlife viewing in the reserve.'
                });
            } else if (room.experience_tags?.includes('beach') || room.experience_tags?.includes('seaside')) {
                activities.push({
                    time: '07:00',
                    activity: 'Beach Yoga Session',
                    location: 'Private Beach',
                    description: 'Start your day with mindful yoga overlooking the ocean.'
                });
            } else {
                activities.push({
                    time: '08:00',
                    activity: 'Local Breakfast Experience',
                    location: room.name,
                    description: 'Enjoy a traditional breakfast prepared with local ingredients.'
                });
            }

            // Afternoon activity
            if (room.self_check_in) {
                activities.push({
                    time: '14:00',
                    activity: 'Self-Guided Exploration',
                    location: 'Surrounding Area',
                    description: 'Use the smart lock to explore nearby attractions at your own pace.'
                });
            } else {
                activities.push({
                    time: '15:00',
                    activity: 'Cultural Immersion',
                    location: 'Local Village',
                    description: 'Visit nearby communities and learn about local traditions.'
                });
            }

            // Evening activity
            activities.push({
                time: '19:00',
                activity: 'Sunset Relaxation',
                location: room.name,
                description: 'Unwind with a spectacular sunset view from your accommodation.'
            });

            plan.push({ day, activities });
        }

        // Create and save the itinerary
        const itinerary = await prisma.itinerary.create({
            data: {
                booking_id: booking.id,
                user_id: booking.user_id,
                plan: plan
            }
        });

        res.json(itinerary);
    } catch (error: any) {
        logger.error('Get itinerary error:', error);
        res.status(500).json({ message: error.message });
    }
};
