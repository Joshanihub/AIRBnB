import { Request, Response } from 'express';
import { PrismaClient, Role, BookingStatus, PaymentStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { z } from 'zod';

const prisma = new PrismaClient();

// Schema for date blocking validation
const BlockDatesSchema = z.object({
  start_date: z.string().datetime(),
  end_date: z.string().datetime(),
  notes: z.string().optional(),
});

// --- DASHBOARD ---
export const getDashboardStats = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const hostProperties = await prisma.room.findMany({ where: { owner_id: hostId }, select: { id: true } });
        const propertyIds = hostProperties.map(p => p.id);

        if (propertyIds.length === 0) {
            return res.json({ totalRevenue: 0, upcomingCheckins: 0, activeListings: 0, averageRating: 0, occupancyRate: 0, totalBookings: 0, revenueData: [] });
        }

        const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

        const [totalRevenueResult, upcomingCheckinsCount, totalBookingsCount, reviewStats] = await Promise.all([
            prisma.payment.aggregate({ where: { status: PaymentStatus.paid, booking: { room_id: { in: propertyIds } } }, _sum: { amount: true } }),
            prisma.booking.count({ where: { room_id: { in: propertyIds }, status: BookingStatus.confirmed, check_in: { gte: todayStart, lte: todayEnd } } }),
            prisma.booking.count({ where: { room_id: { in: propertyIds }, status: { notIn: [BookingStatus.cancelled] } } }),
            prisma.review.aggregate({ where: { room_id: { in: propertyIds } }, _avg: { rating: true }, _count: true })
        ]);

        const thirtyDaysFromNow = new Date(); thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        const bookingsInNext30Days = await prisma.booking.findMany({ where: { room_id: { in: propertyIds }, status: { in: [BookingStatus.confirmed, BookingStatus.checked_in] }, check_in: { lt: thirtyDaysFromNow }, check_out: { gt: new Date() } }, select: { check_in: true, check_out: true } });

        const totalRoomNightsAvailable = propertyIds.length * 30;
        let bookedNights = 0;
        bookingsInNext30Days.forEach(booking => {
            const start = new Date() > booking.check_in ? new Date() : booking.check_in;
            const end = thirtyDaysFromNow < booking.check_out ? thirtyDaysFromNow : booking.check_out;
            bookedNights += (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        });
        const occupancyRate = totalRoomNightsAvailable > 0 ? Math.round((bookedNights / totalRoomNightsAvailable) * 100) : 0;

        const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const payments = await prisma.payment.findMany({ where: { status: PaymentStatus.paid, paid_at: { gte: thirtyDaysAgo }, booking: { room_id: { in: propertyIds } } }, select: { paid_at: true, amount: true } });
        const dailyRevenue = new Map<string, number>();
        payments.forEach(p => {
            const day = p.paid_at!.toISOString().split('T')[0];
            dailyRevenue.set(day, (dailyRevenue.get(day) || 0) + p.amount);
        });
        const revenueData = Array.from({ length: 30 }, (_, i) => {
            const date = new Date(); date.setDate(date.getDate() - i);
            const dayString = date.toISOString().split('T')[0];
            return { date: dayString, revenue: dailyRevenue.get(dayString) || 0 };
        }).reverse();

        res.json({ totalRevenue: totalRevenueResult._sum.amount || 0, upcomingCheckins: upcomingCheckinsCount, activeListings: propertyIds.length, averageRating: reviewStats._avg.rating ? parseFloat(reviewStats._avg.rating.toFixed(2)) : 0, occupancyRate, totalBookings: totalBookingsCount, revenueData });
    } catch (error) {
        console.error('Get host dashboard stats error:', error);
        res.status(500).json({ message: 'Failed to fetch dashboard stats' });
    }
};

// --- PROPERTY CRUD ---
export const createProperty = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const {
            name,
            description,
            address,
            price_per_night,
            capacity,
            bedrooms,
            beds,
            baths,
            house_rules,
            cancellation_policy,
            self_check_in,
            latitude,
            longitude
        } = req.body;

        const property = await prisma.room.create({
            data: {
                name,
                description,
                address,
                price_per_night,
                capacity,
                bedrooms,
                beds,
                baths,
                house_rules,
                cancellation_policy,
                self_check_in,
                latitude,
                longitude,
                owner_id: hostId
            }
        });

        res.status(201).json(property);
    } catch (error) {
        console.error('Create property error:', error);
        res.status(500).json({ message: 'Failed to create property' });
    }
};

export const getMyProperties = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const { status, search } = req.query;

        const where: any = { owner_id: hostId };
        if (status === 'published') where.is_published = true;
        else if (status === 'unpublished') where.is_published = false;
        if (search) {
            where.OR = [
                { name: { contains: String(search), mode: 'insensitive' } },
                { address: { contains: String(search), mode: 'insensitive' } }
            ];
        }

        const properties = await prisma.room.findMany({
            where,
            include: {
                _count: {
                    select: {
                        bookings: {
                            where: { status: { notIn: ['cancelled'] } }
                        }
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        res.json(properties);
    } catch (error) {
        console.error('Get properties error:', error);
        res.status(500).json({ message: 'Failed to fetch properties' });
    }
};

export const updateProperty = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);
        const hostId = req.user!.id;

        const property = await prisma.room.findFirst({
            where: { id: propertyId, owner_id: hostId }
        });

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        const {
            name,
            description,
            address,
            price_per_night,
            capacity,
            bedrooms,
            beds,
            baths,
            house_rules,
            cancellation_policy,
            self_check_in,
            latitude,
            longitude
        } = req.body;

        const updatedProperty = await prisma.room.update({
            where: { id: propertyId },
            data: {
                name,
                description,
                address,
                price_per_night,
                capacity,
                bedrooms,
                beds,
                baths,
                house_rules,
                cancellation_policy,
                self_check_in,
                latitude,
                longitude
            }
        });

        res.json(updatedProperty);
    } catch (error) {
        console.error('Update property error:', error);
        res.status(500).json({ message: 'Failed to update property' });
    }
};

export const deleteProperty = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);
        const hostId = req.user!.id;

        const property = await prisma.room.findFirst({
            where: { id: propertyId, owner_id: hostId }
        });

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // Check for active bookings
        const activeBookings = await prisma.booking.count({
            where: {
                room_id: propertyId,
                status: { in: ['pending', 'confirmed', 'checked_in'] }
            }
        });

        if (activeBookings > 0) {
            return res.status(400).json({ 
                message: 'Cannot delete property with active bookings' 
            });
        }

        await prisma.room.delete({ where: { id: propertyId } });

        res.json({ message: 'Property deleted successfully' });
    } catch (error) {
        console.error('Delete property error:', error);
        res.status(500).json({ message: 'Failed to delete property' });
    }
};

export const getPropertyBookings = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);
        const hostId = req.user!.id;
        const { status, startDate, endDate } = req.query;

        const property = await prisma.room.findFirst({
            where: { id: propertyId, owner_id: hostId }
        });

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        const where: any = { room_id: propertyId };
        if (status) where.status = status;
        if (startDate && endDate) {
            where.check_in = { gte: new Date(String(startDate)) };
            where.check_out = { lte: new Date(String(endDate)) };
        }

        const bookings = await prisma.booking.findMany({
            where,
            include: {
                user: {
                    select: { id: true, name: true, email: true, phone: true }
                },
                payment: {
                    select: { status: true, amount: true, paid_at: true }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        res.json(bookings);
    } catch (error) {
        console.error('Get property bookings error:', error);
        res.status(500).json({ message: 'Failed to fetch property bookings' });
    }
};

export const publishProperty = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);
        const hostId = req.user!.id;

        const property = await prisma.room.findFirst({
            where: { id: propertyId, owner_id: hostId }
        });

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // Validate required fields before publishing
        if (!property.name || !property.description || !property.address || 
            !property.price_per_night || !property.capacity) {
            return res.status(400).json({ 
                message: 'Property must have all required fields before publishing' 
            });
        }

        const updatedProperty = await prisma.room.update({
            where: { id: propertyId },
            data: {
                is_published: true,
                published_at: new Date()
            }
        });

        res.json({ message: 'Property published successfully', property: updatedProperty });
    } catch (error) {
        console.error('Publish property error:', error);
        res.status(500).json({ message: 'Failed to publish property' });
    }
};

export const unpublishProperty = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);
        const hostId = req.user!.id;

        const property = await prisma.room.findFirst({
            where: { id: propertyId, owner_id: hostId }
        });

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        const updatedProperty = await prisma.room.update({
            where: { id: propertyId },
            data: {
                is_published: false,
                published_at: null
            }
        });

        res.json({ message: 'Property unpublished successfully', property: updatedProperty });
    } catch (error) {
        console.error('Unpublish property error:', error);
        res.status(500).json({ message: 'Failed to unpublish property' });
    }
};

// --- AVAILABILITY MANAGEMENT ---
export const getAvailability = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const roomId = parseInt(id);

    try {
        const bookings = await prisma.booking.findMany({
            where: {
                room_id: roomId,
                status: { notIn: [BookingStatus.cancelled] }
            },
            select: {
                check_in: true,
                check_out: true,
                status: true,
            }
        });

        const blockedDates = await prisma.blockedDate.findMany({
            where: { room_id: roomId },
            select: {
                id: true,
                start_date: true,
                end_date: true,
            }
        });

        res.json({
            bookings: bookings.map(b => ({ start: b.check_in, end: b.check_out, type: 'booking', status: b.status })),
            blocked: blockedDates.map(b => ({ id: b.id, start: b.start_date, end: b.end_date, type: 'blocked' }))
        });
    } catch (error) {
        console.error('Get availability error:', error);
        res.status(500).json({ message: 'Failed to fetch availability' });
    }
};

export const blockDates = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const roomId = parseInt(id);

    const validation = BlockDatesSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ message: "Invalid date format", errors: validation.error.errors });
    }

    const { start_date, end_date, notes } = validation.data;
    const start = new Date(start_date);
    const end = new Date(end_date);

    if (start >= end) {
        return res.status(400).json({ message: "End date must be after start date." });
    }

    try {
        // Check for conflicting bookings before blocking dates
        const conflictingBooking = await prisma.booking.findFirst({
            where: {
                room_id: roomId,
                status: { notIn: [BookingStatus.cancelled] },
                check_in: { lt: end },
                check_out: { gt: start },
            }
        });

        if (conflictingBooking) {
            return res.status(409).json({ message: "Cannot block dates that have an existing booking." });
        }

        const blockedDate = await prisma.blockedDate.create({
            data: {
                room_id: roomId,
                start_date: start,
                end_date: end,
                notes: notes,
            }
        });

        res.status(201).json(blockedDate);
    } catch (error) {
        console.error('Block dates error:', error);
        res.status(500).json({ message: 'Failed to block dates' });
    }
};

export const unblockDate = async (req: AuthenticatedRequest, res: Response) => {
    const { blockedDateId } = req.params;
    const id = parseInt(blockedDateId);
    const hostId = req.user!.id;

    try {
        const blockedDate = await prisma.blockedDate.findUnique({
            where: { id },
            include: { room: { select: { owner_id: true } } }
        });

        if (!blockedDate) {
            return res.status(404).json({ message: "Date block not found." });
        }

        if (blockedDate.room.owner_id !== hostId) {
            return res.status(403).json({ message: "You are not authorized to remove this block." });
        }

        await prisma.blockedDate.delete({ where: { id } });

        res.status(204).send();
    } catch (error) {
        console.error('Unblock date error:', error);
        res.status(500).json({ message: 'Failed to unblock date' });
    }
};
