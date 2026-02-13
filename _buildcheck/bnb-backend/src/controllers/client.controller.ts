import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';

const prisma = new PrismaClient();

export const searchProperties = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      q,
      outcomes,
      minPrice,
      maxPrice,
      capacity,
      checkIn,
      checkOut,
      page = 1,
      limit = 20
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    
    // Build where clause
    const where: any = {
      is_active: true,
      is_published: true,
      owner: {
        host_approved: true
      }
    };

    // Search query
    if (q) {
      where.OR = [
        { name: { contains: q as string, mode: 'insensitive' } },
        { description: { contains: q as string, mode: 'insensitive' } },
        { address: { contains: q as string, mode: 'insensitive' } }
      ];
    }

    // Price range
    if (minPrice || maxPrice) {
      where.price_per_night = {};
      if (minPrice) where.price_per_night.gte = Number(minPrice);
      if (maxPrice) where.price_per_night.lte = Number(maxPrice);
    }

    // Capacity
    if (capacity) {
      where.capacity = { gte: Number(capacity) };
    }

    // Outcomes/experience tags
    if (outcomes) {
      const outcomeArray = (outcomes as string).split(',');
      where.experience_tags = { hasSome: outcomeArray };
    }

    // Availability check (simplified)
    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn as string);
      const checkOutDate = new Date(checkOut as string);
      
      where.bookings = {
        none: {
          status: { in: ['confirmed', 'checked_in'] },
          OR: [
            {
              check_in: { lt: checkOutDate },
              check_out: { gt: checkInDate }
            }
          ]
        }
      };
    }

    const [properties, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          RoomImage: {
            where: { is_primary: true },
            take: 1
          },
          users: {
            select: {
              id: true,
              name: true,
              is_superhost: true
            }
          },
          _count: {
            select: {
              Review: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.room.count({ where })
    ]);

    res.json({
      data: properties,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Search properties error:', error);
    res.status(500).json({ message: 'Failed to search properties' });
  }
};

export const getPropertyDetails = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const propertyId = parseInt(id);

    const property = await prisma.room.findUnique({
      where: { 
        id: propertyId,
        is_active: true,
        is_published: true
      },
      include: {
        RoomImage: {
          orderBy: { is_primary: 'desc' }
        },
        users: {
          select: {
            id: true,
            name: true,
            is_superhost: true,
            business_name: true,
            createdAt: true
          }
        },
        Review: {
          take: 10,
          include: {
            users: {
              select: { name: true }
            }
          },
          orderBy: { created_at: 'desc' }
        },
        _count: {
          select: {
            Review: true,
            Booking: true
          }
        }
      }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if host is approved
    const owner = await prisma.user.findUnique({
      where: { id: property.owner_id },
      select: {
        id: true,
        name: true,
        is_superhost: true,
        createdAt: true
      }
    });

    if (!owner || (!owner.is_superhost && owner.createdAt > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))) {
      // New hosts need approval, but we'll allow viewing their properties
    }

    res.json(property);
  } catch (error) {
    console.error('Get property details error:', error);
    res.status(500).json({ message: 'Failed to fetch property details' });
  }
};

export const createBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== Role.CLIENT) {
      return res.status(403).json({ message: 'Only clients can create bookings' });
    }

    const {
      room_id,
      check_in,
      check_out,
      total_amount,
      currency = 'USD',
      is_insured = false
    } = req.body;

    // Validate dates
    const checkInDate = new Date(check_in);
    const checkOutDate = new Date(check_out);
    
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }

    if (checkInDate.getTime() < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ message: 'Check-in cannot be in the past' });
    }

    // Check property availability
    const property = await prisma.room.findUnique({
      where: { id: room_id },
      select: { 
        id: true, 
        is_active: true, 
        is_published: true,
        price_per_night: true,
        owner_id: true
      }
    });

    if (!property || !property.is_active || !property.is_published) {
      return res.status(404).json({ message: 'Property not available' });
    }

    // Check for booking conflicts
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        room_id,
        status: { in: ['confirmed', 'checked_in'] },
        OR: [
          {
            check_in: { lt: checkOutDate },
            check_out: { gt: checkInDate }
          }
        ]
      }
    });

    if (conflictingBooking) {
      return res.status(409).json({ message: 'Property is not available for selected dates' });
    }

    // Calculate nights
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    const expectedAmount = property.price_per_night * nights;

    // Validate amount (allow small variations for fees)
    if (Math.abs(total_amount - expectedAmount) > expectedAmount * 0.2) {
      return res.status(400).json({ message: 'Invalid booking amount' });
    }

    const booking = await prisma.booking.create({
      data: {
        user_id: req.user.id,
        room_id,
        check_in: checkInDate,
        check_out: checkOutDate,
        total_amount,
        currency,
        is_insured,
        status: 'pending'
      },
      include: {
        Room: {
          select: {
            name: true,
            RoomImage: {
              where: { is_primary: true },
              take: 1
            }
          }
        }
      }
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Failed to create booking' });
  }
};

export const getMyBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== Role.CLIENT) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const bookings = await prisma.booking.findMany({
      where: { user_id: req.user.id },
      include: {
        Room: {
          select: {
            name: true,
            address: true,
            RoomImage: {
              where: { is_primary: true },
              take: 1
            },
            users: {
              select: { name: true }
            }
          }
        },
        Payment: {
          select: { status: true, amount: true, paid_at: true }
        },
        Review: {
          select: { rating: true, comment: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

export const cancelBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== Role.CLIENT) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const bookingId = parseInt(id);

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { 
        id: true, 
        user_id: true, 
        status: true, 
        check_in: true,
        Room: {
          select: { cancellation_policy: true }
        }
      }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Booking cannot be cancelled' });
    }

    // Check cancellation policy (simplified)
    const now = new Date();
    const checkIn = new Date(booking.check_in);
    const hoursUntilCheckIn = (checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilCheckIn < 24) {
      return res.status(400).json({ message: 'Cannot cancel within 24 hours of check-in' });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'cancelled' }
    });

    res.json(updatedBooking);
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking' });
  }
};

export const createReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== Role.CLIENT) {
      return res.status(403).json({ message: 'Only clients can create reviews' });
    }

    const { booking_id, rating, comment } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Verify booking exists and belongs to user
    const booking = await prisma.booking.findUnique({
      where: { id: booking_id },
      select: {
        id: true,
        user_id: true,
        room_id: true,
        status: true,
        check_out: true,
        Review: { select: { id: true } }
      }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (booking.status !== 'checked_out') {
      return res.status(400).json({ message: 'Can only review completed stays' });
    }

    if (new Date(booking.check_out) > new Date()) {
      return res.status(400).json({ message: 'Cannot review before check-out' });
    }

    if (booking.Review) {
      return res.status(400).json({ message: 'Review already exists for this booking' });
    }

    const review = await prisma.review.create({
      data: {
        booking_id,
        room_id: booking.room_id,
        user_id: req.user.id,
        rating,
        comment
      }
    });

    // Update property rating
    if (booking.room_id) {
      await updatePropertyRating(booking.room_id);
    }

    res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Failed to create review' });
  }
};

async function updatePropertyRating(roomId: number) {
  const reviews = await prisma.review.aggregate({
    where: { room_id: roomId },
    _avg: { rating: true },
    _count: { rating: true }
  });

  await prisma.room.update({
    where: { id: roomId },
    data: {
      avg_rating: reviews._avg.rating || 0,
      review_count: reviews._count.rating || 0
    }
  });
}
