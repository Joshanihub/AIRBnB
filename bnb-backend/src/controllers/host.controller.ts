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
            prisma.payment.aggregate({ where: { status: PaymentStatus.paid, Booking: { room_id: { in: propertyIds } } }, _sum: { amount: true } }),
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
        const payments = await prisma.payment.findMany({ where: { status: PaymentStatus.paid, paid_at: { gte: thirtyDaysAgo }, Booking: { room_id: { in: propertyIds } } }, select: { paid_at: true, amount: true } });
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
                        Booking: {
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
                users: {
                    select: { id: true, name: true, email: true, phone: true }
                },
                Payment: {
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
            include: { Room: { select: { owner_id: true } } }
        });

        if (!blockedDate) {
            return res.status(404).json({ message: "Date block not found." });
        }

        if (blockedDate.Room.owner_id !== hostId) {
            return res.status(403).json({ message: "You are not authorized to remove this block." });
        }

        await prisma.blockedDate.delete({ where: { id } });

        res.status(204).send();
    } catch (error) {
        console.error('Unblock date error:', error);
        res.status(500).json({ message: 'Failed to unblock date' });
    }
};

// --- EXPENSE MANAGEMENT ---
export const getExpenses = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const { category, startDate, endDate, sort = 'newest' } = req.query;

        const where: any = { owner_id: hostId };
        if (category && category !== 'all') where.category = category;
        if (startDate && endDate) {
            where.expense_date = {
                gte: new Date(String(startDate)),
                lte: new Date(String(endDate))
            };
        }

        let orderBy: any = { expense_date: 'desc' };
        if (sort === 'oldest') orderBy = { expense_date: 'asc' };
        else if (sort === 'amount_high') orderBy = { amount: 'desc' };
        else if (sort === 'amount_low') orderBy = { amount: 'asc' };

        const expenses = await prisma.expense.findMany({
            where,
            orderBy
        });

        res.json(expenses);
    } catch (error) {
        console.error('Get expenses error:', error);
        res.status(500).json({ message: 'Failed to fetch expenses' });
    }
};

export const getExpenseCategories = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const categories = await prisma.outcomeCategory.findMany({
            where: { is_active: true },
            orderBy: { label: 'asc' }
        });

        res.json(categories);
    } catch (error) {
        console.error('Get expense categories error:', error);
        res.status(500).json({ message: 'Failed to fetch expense categories' });
    }
};

export const createExpense = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const { category, amount, expense_date, notes } = req.body;

        // Validate category exists
        const validCategory = await prisma.outcomeCategory.findFirst({
            where: { name: category, is_active: true }
        });

        if (!validCategory) {
            return res.status(400).json({ message: 'Invalid expense category' });
        }

        const expense = await prisma.expense.create({
            data: {
                owner_id: hostId,
                category,
                amount: parseInt(amount),
                expense_date: new Date(expense_date),
                notes
            }
        });

        res.status(201).json(expense);
    } catch (error) {
        console.error('Create expense error:', error);
        res.status(500).json({ message: 'Failed to create expense' });
    }
};

export const deleteExpense = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const expenseId = parseInt(id);
        const hostId = req.user!.id;

        const expense = await prisma.expense.findFirst({
            where: { id: expenseId, owner_id: hostId }
        });

        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        await prisma.expense.delete({ where: { id: expenseId } });

        res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
        console.error('Delete expense error:', error);
        res.status(500).json({ message: 'Failed to delete expense' });
    }
};

// --- PAYMENTS MANAGEMENT ---
export const getPayments = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const { status, search, page = 1, limit = 10 } = req.query;

        const hostProperties = await prisma.room.findMany({ where: { owner_id: hostId }, select: { id: true } });
        const propertyIds = hostProperties.map(p => p.id);

        if (propertyIds.length === 0) {
            return res.json({ payments: [], total: 0, page: 1, totalPages: 1 });
        }

        const where: any = {
            Booking: { room_id: { in: propertyIds } }
        };

        if (status && status !== 'all') where.status = status;
        if (search) {
            where.OR = [
                { mpesa_transaction_id: { contains: String(search), mode: 'insensitive' } },
                { Booking: { users: { name: { contains: String(search), mode: 'insensitive' } } } },
                { Booking: { id: { equals: parseInt(String(search)) || 0 } } }
            ];
        }

        const [payments, total] = await Promise.all([
            prisma.payment.findMany({
                where,
                include: {
                    Booking: {
                        include: {
                            users: { select: { id: true, name: true, email: true } },
                            Room: { select: { id: true, name: true } }
                        }
                    }
                },
                orderBy: { paid_at: 'desc' },
                skip: (Number(page) - 1) * Number(limit),
                take: Number(limit)
            }),
            prisma.payment.count({ where })
        ]);

        res.json({
            payments,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit))
        });
    } catch (error) {
        console.error('Get payments error:', error);
        res.status(500).json({ message: 'Failed to fetch payments' });
    }
};

// --- CLIENTS MANAGEMENT ---
export const getClients = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const { search, filter = 'all' } = req.query;

        const hostProperties = await prisma.room.findMany({ where: { owner_id: hostId }, select: { id: true } });
        const propertyIds = hostProperties.map(p => p.id);

        if (propertyIds.length === 0) {
            return res.json([]);
        }

        // Get unique clients from bookings
        const bookings = await prisma.booking.findMany({
            where: {
                room_id: { in: propertyIds },
                status: { notIn: [BookingStatus.cancelled] }
            },
            include: {
                users: true,
                Payment: { select: { status: true, amount: true, paid_at: true } }
            },
            orderBy: { created_at: 'desc' }
        });

        // Group by user and get latest booking info
        const clientMap = new Map();

        bookings.forEach(booking => {
            const user = booking.users;
            if (!clientMap.has(user.id)) {
                clientMap.set(user.id, {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    created_at: user.createdAt,
                    last_booking: booking.created_at,
                    total_bookings: 0,
                    total_spent: 0,
                    last_payment_status: null
                });
            }

            const client = clientMap.get(user.id);
            client.total_bookings += 1;
            if (booking.Payment && booking.Payment.status === PaymentStatus.paid) {
                client.total_spent += booking.Payment.amount;
                if (booking.Payment.paid_at && (!client.last_payment_status || booking.Payment.paid_at > client.last_payment_status)) {
                    client.last_payment_status = booking.Payment.paid_at;
                }
            }
        });

        let clients = Array.from(clientMap.values());

        // Apply filters
        if (filter === 'new') {
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            clients = clients.filter(c => new Date(c.created_at) > oneWeekAgo);
        }

        // Apply search
        if (search) {
            const searchTerm = String(search).toLowerCase();
            clients = clients.filter(c =>
                c.name?.toLowerCase().includes(searchTerm) ||
                c.email?.toLowerCase().includes(searchTerm) ||
                c.phone?.includes(searchTerm)
            );
        }

        res.json(clients);
    } catch (error) {
        console.error('Get clients error:', error);
        res.status(500).json({ message: 'Failed to fetch clients' });
    }
};

export const createClient = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { name, email, phone } = req.body;

        // Check for existing user
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: email },
                    { phone: phone }
                ]
            }
        });

        if (existingUser) {
            return res.status(409).json({ message: 'Client with this email or phone already exists', user: existingUser });
        }

        // Create new user with CLIENT role
        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                phone,
                role: Role.CLIENT,
                is_verified: true // Mark as verified since manually added by host
            }
        });

        res.status(201).json(newUser);
    } catch (error) {
        console.error('Create client error:', error);
        res.status(500).json({ message: 'Failed to create client' });
    }
};

// --- CO-HOST MANAGEMENT ---
// Using AuditLog as lightweight storage for co-host relationships
// Format: action='COHOST_INVITE', entity='COHOST', entity_id=propertyId, new_values={email, permissions, cohostUserId, status}

export const getCohosts = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const hostId = req.user!.id;
    // Find co-host records stored as audit logs
    const records = await prisma.auditLog.findMany({
      where: { user_id: hostId, action: 'COHOST_INVITE', entity: 'COHOST' },
      orderBy: { created_at: 'desc' },
      take: 50
    });

    const cohosts = await Promise.all(records.map(async (r) => {
      const vals = r.new_values as any || {};
      let user = null;
      if (vals.cohostUserId) {
        try {
          user = await prisma.user.findUnique({
            where: { id: vals.cohostUserId },
            select: { id: true, name: true, email: true, phone: true, profile_picture_url: true, trust_score: true }
          });
        } catch {}
      }
      let property = null;
      if (r.entity_id) {
        try {
          property = await prisma.room.findUnique({
            where: { id: r.entity_id },
            select: { id: true, name: true }
          });
        } catch {}
      }
      return {
        id: r.id,
        user_id: vals.cohostUserId,
        property_id: r.entity_id,
        permissions: vals.permissions || [],
        status: vals.status || 'pending',
        created_at: r.created_at,
        user,
        property
      };
    }));

    res.json({ cohosts });
  } catch (error) {
    console.error('Get cohosts error:', error);
    res.status(500).json({ cohosts: [], message: 'Failed to fetch co-hosts' });
  }
};

export const inviteCohost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const hostId = req.user!.id;
    const { email, property_id, permissions } = req.body;

    if (!email || !property_id || !permissions?.length) {
      return res.status(400).json({ message: 'Email, property_id, and permissions are required.' });
    }

    // Verify property belongs to host
    const property = await prisma.room.findFirst({
      where: { id: parseInt(property_id), owner_id: hostId }
    });
    if (!property) return res.status(404).json({ message: 'Property not found.' });

    // Find the user by email
    const coHostUser = await prisma.user.findUnique({ where: { email: String(email) } });
    if (!coHostUser) return res.status(404).json({ message: 'User not found. They must have an account first.' });
    if (coHostUser.id === hostId) return res.status(400).json({ message: 'You cannot add yourself as a co-host.' });

    // Record in audit log
    const record = await prisma.auditLog.create({
      data: {
        user_id: hostId,
        action: 'COHOST_INVITE',
        entity: 'COHOST',
        entity_id: parseInt(property_id),
        new_values: {
          email: coHostUser.email,
          cohostUserId: coHostUser.id,
          permissions,
          status: 'active'
        }
      }
    });

    res.status(201).json({
      message: 'Co-host added successfully',
      cohost: {
        id: record.id,
        user: { id: coHostUser.id, name: coHostUser.name, email: coHostUser.email },
        property: { id: property.id, name: property.name },
        permissions,
        status: 'active'
      }
    });
  } catch (error) {
    console.error('Invite cohost error:', error);
    res.status(500).json({ message: 'Failed to add co-host' });
  }
};

export const removeCohost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const hostId = req.user!.id;
    const { id } = req.params;

    const record = await prisma.auditLog.findFirst({
      where: { id: parseInt(id), user_id: hostId, action: 'COHOST_INVITE' }
    });

    if (!record) return res.status(404).json({ message: 'Co-host record not found.' });

    await prisma.auditLog.delete({ where: { id: parseInt(id) } });

    res.json({ message: 'Co-host removed successfully' });
  } catch (error) {
    console.error('Remove cohost error:', error);
    res.status(500).json({ message: 'Failed to remove co-host' });
  }
};

// --- REPORTS DATA ---
export const getReportsData = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const hostId = req.user!.id;
        const { timeframe = '30days' } = req.query;

        const hostProperties = await prisma.room.findMany({ where: { owner_id: hostId }, select: { id: true } });
        const propertyIds = hostProperties.map(p => p.id);

        if (propertyIds.length === 0) {
            return res.json({ revenueData: [], expenseData: [] });
        }

        // Calculate date range
        const now = new Date();
        let startDate: Date;
        if (timeframe === '30days') {
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        } else if (timeframe === 'quarterly') {
            startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        } else if (timeframe === 'yearly') {
            startDate = new Date(now.getFullYear() - 1, now.getMonth() + 1, 1);
        } else {
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }

        // Get revenue data (from payments)
        const payments = await prisma.payment.findMany({
            where: {
                status: PaymentStatus.paid,
                paid_at: { gte: startDate },
                Booking: { room_id: { in: propertyIds } }
            },
            select: { paid_at: true, amount: true }
        });

        // Get expense data
        const expenses = await prisma.expense.findMany({
            where: {
                owner_id: hostId,
                expense_date: { gte: startDate }
            },
            select: { expense_date: true, amount: true }
        });

        // Group by month
        const revenueByMonth: { [key: string]: number } = {};
        const expenseByMonth: { [key: string]: number } = {};

        payments.forEach(p => {
            if (p.paid_at) {
                const month = p.paid_at.toISOString().slice(0, 7); // YYYY-MM
                revenueByMonth[month] = (revenueByMonth[month] || 0) + p.amount;
            }
        });

        expenses.forEach(e => {
            const month = e.expense_date.toISOString().slice(0, 7);
            expenseByMonth[month] = (expenseByMonth[month] || 0) + e.amount;
        });

        // Generate months array
        const months: string[] = [];
        const current = new Date(startDate);
        while (current <= now) {
            months.push(current.toISOString().slice(0, 7));
            current.setMonth(current.getMonth() + 1);
        }

        // Handle leap year for Feb
        const revenueData = months.map(month => {
            const [year, mon] = month.split('-').map(Number);
            const daysInMonth = new Date(year, mon, 0).getDate(); // Handles leap year
            return {
                month: new Date(year, mon - 1).toLocaleDateString('en-US', { month: 'short' }),
                revenue: revenueByMonth[month] || 0,
                expenses: expenseByMonth[month] || 0
            };
        });

        res.json({ revenueData });
    } catch (error) {
        console.error('Get reports data error:', error);
        res.status(500).json({ message: 'Failed to fetch reports data' });
    }
};
