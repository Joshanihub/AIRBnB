import { Request, Response } from 'express';
import { PrismaClient, Role, PaymentStatus, BookingStatus } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const UserUpdateSchema = z.object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    role: z.nativeEnum(Role).optional(),
    is_active: z.boolean().optional(),
    trust_score: z.number().min(0).max(100).optional(),
});

// --- PLATFORM OVERVIEW ---
export const getPlatformOverview = async (req: Request, res: Response) => {
    try {
        const [totalUsers, totalHosts, totalProperties, totalRevenue] = await Promise.all([
            prisma.user.count({ where: { role: Role.CLIENT } }),
            prisma.user.count({ where: { role: Role.HOST } }),
            prisma.room.count({ where: { is_published: true } }),
            prisma.payment.aggregate({ where: { status: PaymentStatus.paid }, _sum: { amount: true } })
        ]);

        // Get current period stats (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const [currentPeriodRevenue, currentPeriodUsers, currentPeriodHosts, currentPeriodBookings, currentPeriodSubscriptions] = await Promise.all([
            prisma.payment.aggregate({
                where: { status: PaymentStatus.paid, paid_at: { gte: thirtyDaysAgo } },
                _sum: { amount: true }
            }),
            prisma.user.count({ where: { role: Role.CLIENT, created_at: { gte: thirtyDaysAgo } } }),
            prisma.user.count({ where: { role: Role.HOST, created_at: { gte: thirtyDaysAgo } } }),
            prisma.booking.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
            prisma.subscription.count({ where: { created_at: { gte: thirtyDaysAgo } } })
        ]);

        // Get previous period stats for comparison
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const [previousPeriodRevenue, previousPeriodUsers, previousPeriodHosts, previousPeriodBookings, previousPeriodSubscriptions] = await Promise.all([
            prisma.payment.aggregate({
                where: { status: PaymentStatus.paid, paid_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
                _sum: { amount: true }
            }),
            prisma.user.count({ where: { role: Role.CLIENT, created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
            prisma.user.count({ where: { role: Role.HOST, created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
            prisma.booking.count({ where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
            prisma.subscription.count({ where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } })
        ]);

        // Calculate change percentages
        const calculateChange = (current: number, previous: number) => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return ((current - previous) / previous) * 100;
        };

        const currentRevenue = currentPeriodRevenue._sum.amount || 0;
        const previousRevenue = previousPeriodRevenue._sum.amount || 0;

        // Get active subscriptions count
        const activeSubscriptions = await prisma.subscription.count({
            where: { status: 'active' }
        });

        // Calculate booking conversion rate
        const totalBookings = await prisma.booking.count();
        const confirmedBookings = await prisma.booking.count({
            where: { status: BookingStatus.confirmed }
        });
        const bookingConversionRate = totalBookings > 0 ? (confirmedBookings / totalBookings) * 100 : 0;

        res.json({
            totals: {
                totalUsers,
                totalHosts,
                totalProperties,
                totalActiveSubscriptions: activeSubscriptions,
                totalRevenue: totalRevenue._sum.amount || 0,
                bookingConversionRate: Math.round(bookingConversionRate * 100) / 100
            },
            currentPeriod: {
                revenue: currentRevenue,
                newUsers: currentPeriodUsers,
                newHosts: currentPeriodHosts,
                bookings: currentPeriodBookings,
                newSubscriptions: currentPeriodSubscriptions
            },
            change: {
                revenueChange: Math.round(calculateChange(currentRevenue, previousRevenue) * 100) / 100,
                userGrowth: Math.round(calculateChange(currentPeriodUsers, previousPeriodUsers) * 100) / 100,
                hostGrowth: Math.round(calculateChange(currentPeriodHosts, previousPeriodHosts) * 100) / 100,
                bookingVelocity: Math.round(calculateChange(currentPeriodBookings, previousPeriodBookings) * 100) / 100,
                subscriptionGrowth: Math.round(calculateChange(currentPeriodSubscriptions, previousPeriodSubscriptions) * 100) / 100
            }
        });
    } catch (error) {
        console.error('Get platform overview error:', error);
        res.status(500).json({ message: 'Failed to fetch platform overview' });
    }
};

// --- USER MANAGEMENT ---
export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const { role: userRole, search } = req.query;

        const where: any = {};
        if (userRole) where.role = userRole;
        if (search) {
            where.OR = [
                { name: { contains: String(search), mode: 'insensitive' } },
                { email: { contains: String(search), mode: 'insensitive' } },
                { phone: { contains: String(search), mode: 'insensitive' } }
            ];
        }

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                is_active: true,
                trust_score: true,
                created_at: true,
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(users);
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: 'Failed to fetch users' });
    }
};

export const updateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validation = UserUpdateSchema.safeParse(req.body);
        
        if (!validation.success) {
            return res.status(400).json({ message: "Invalid user data", errors: validation.error.errors });
        }

        const user = await prisma.user.findUnique({ where: { id: parseInt(id) } });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: validation.data,
        });

        res.json({ message: 'User updated successfully', user: updatedUser });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: 'Failed to update user' });
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.role === Role.SUPER_ADMIN) return res.status(403).json({ message: 'Cannot delete Super Admin' });

        await prisma.user.delete({ where: { id: userId } });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ message: 'Failed to delete user' });
    }
};

// --- HOST MANAGEMENT ---
export const getAllHosts = async (req: Request, res: Response) => {
    try {
        const { search } = req.query;

        const where: any = { role: Role.HOST };
        if (search) {
            where.OR = [
                { name: { contains: String(search), mode: 'insensitive' } },
                { email: { contains: String(search), mode: 'insensitive' } },
                { phone: { contains: String(search), mode: 'insensitive' } }
            ];
        }

        const hosts = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                is_active: true,
                host_approved: true,
                host_approved_at: true,
                trust_score: true,
                created_at: true,
                _count: { select: { rooms: true } }
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(hosts);
    } catch (error) {
        console.error('Get all hosts error:', error);
        res.status(500).json({ message: 'Failed to fetch hosts' });
    }
};

export const getPendingHosts = async (req: Request, res: Response) => {
    try {
        const hosts = await prisma.user.findMany({
            where: {
                role: Role.HOST,
                host_approved: false
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                business_name: true,
                business_phone: true,
                created_at: true,
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(hosts);
    } catch (error) {
        console.error('Get pending hosts error:', error);
        res.status(500).json({ message: 'Failed to fetch pending hosts' });
    }
};

export const approveHost = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const hostId = parseInt(id);

        const host = await prisma.user.findUnique({ where: { id: hostId } });
        if (!host || host.role !== Role.HOST) return res.status(404).json({ message: 'Host not found' });

        const updatedHost = await prisma.user.update({
            where: { id: hostId },
            data: {
                host_approved: true,
                host_approved_at: new Date(),
                host_approved_by: (req as any).user.id
            }
        });

        res.json({ message: 'Host approved successfully', host: updatedHost });
    } catch (error) {
        console.error('Approve host error:', error);
        res.status(500).json({ message: 'Failed to approve host' });
    }
};

export const rejectHost = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const hostId = parseInt(id);

        const host = await prisma.user.findUnique({ where: { id: hostId } });
        if (!host || host.role !== Role.HOST) return res.status(404).json({ message: 'Host not found' });

        // Optionally deactivate the user or just mark as not approved
        const updatedHost = await prisma.user.update({
            where: { id: hostId },
            data: {
                host_approved: false,
                is_active: false // Deactivate rejected hosts
            }
        });

        res.json({ message: 'Host rejected successfully', host: updatedHost });
    } catch (error) {
        console.error('Reject host error:', error);
        res.status(500).json({ message: 'Failed to reject host' });
    }
};

export const suspendHost = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const hostId = parseInt(id);

        const host = await prisma.user.findUnique({ where: { id: hostId } });
        if (!host || host.role !== Role.HOST) return res.status(404).json({ message: 'Host not found' });

        const updatedHost = await prisma.user.update({
            where: { id: hostId },
            data: { is_active: false }
        });

        res.json({ message: 'Host suspended successfully', host: updatedHost });
    } catch (error) {
        console.error('Suspend host error:', error);
        res.status(500).json({ message: 'Failed to suspend host' });
    }
};

export const reinstateHost = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const hostId = parseInt(id);

        const host = await prisma.user.findUnique({ where: { id: hostId } });
        if (!host || host.role !== Role.HOST) return res.status(404).json({ message: 'Host not found' });

        const updatedHost = await prisma.user.update({
            where: { id: hostId },
            data: { is_active: true }
        });

        res.json({ message: 'Host reinstated successfully', host: updatedHost });
    } catch (error) {
        console.error('Reinstate host error:', error);
        res.status(500).json({ message: 'Failed to reinstate host' });
    }
};

// --- USER MANAGEMENT ---
export const getUserById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                is_active: true,
                trust_score: true,
                created_at: true,
                host_approved: true,
                business_name: true,
                _count: { select: { rooms: true, bookings: true } }
            }
        });

        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json(user);
    } catch (error) {
        console.error('Get user by ID error:', error);
        res.status(500).json({ message: 'Failed to fetch user' });
    }
};

export const suspendUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.role === Role.SUPER_ADMIN) return res.status(403).json({ message: 'Cannot suspend Super Admin' });

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { is_active: false }
        });

        res.json({ message: 'User suspended successfully', user: updatedUser });
    } catch (error) {
        console.error('Suspend user error:', error);
        res.status(500).json({ message: 'Failed to suspend user' });
    }
};

// --- PROPERTY MANAGEMENT ---
export const getAllProperties = async (req: Request, res: Response) => {
    try {
        const { search, status } = req.query;

        const where: any = {};
        if (search) {
            where.OR = [
                { name: { contains: String(search), mode: 'insensitive' } },
                { owner: { name: { contains: String(search), mode: 'insensitive' } } }
            ];
        }
        if (status === 'published') where.is_published = true;
        else if (status === 'unpublished') where.is_published = false;

        const properties = await prisma.room.findMany({
            where,
            include: {
                owner: { select: { id: true, name: true, email: true } },
                _count: { select: { bookings: true } }
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(properties);
    } catch (error) {
        console.error('Get all properties error:', error);
        res.status(500).json({ message: 'Failed to fetch properties' });
    }
};

export const unpublishProperty = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);

        const property = await prisma.room.findUnique({ where: { id: propertyId } });
        if (!property) return res.status(404).json({ message: 'Property not found' });

        const updatedProperty = await prisma.room.update({
            where: { id: propertyId },
            data: { is_published: false, published_at: null }
        });

        res.json({ message: 'Property unpublished successfully', property: updatedProperty });
    } catch (error) {
        console.error('Unpublish property error:', error);
        res.status(500).json({ message: 'Failed to unpublish property' });
    }
};

export const deleteProperty = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);

        const property = await prisma.room.findUnique({ where: { id: propertyId } });
        if (!property) return res.status(404).json({ message: 'Property not found' });

        await prisma.room.delete({ where: { id: propertyId } });

        res.json({ message: 'Property deleted successfully' });
    } catch (error) {
        console.error('Delete property error:', error);
        res.status(500).json({ message: 'Failed to delete property' });
    }
};

// --- BOOKING MANAGEMENT ---
export const getAllBookings = async (req: Request, res: Response) => {
    try {
        const { status, search } = req.query;

        const where: any = {};
        if (status) where.status = status;
        if (search) {
            where.OR = [
                { user: { name: { contains: String(search), mode: 'insensitive' } } },
                { room: { name: { contains: String(search), mode: 'insensitive' } } }
            ];
        }

        const bookings = await prisma.booking.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true } },
                room: { select: { id: true, name: true, owner: { select: { name: true } } } },
                payment: { select: { status: true, amount: true } }
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(bookings);
    } catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({ message: 'Failed to fetch bookings' });
    }
};

// --- PAYMENTS & FINANCE ---
export const getAllPayments = async (req: Request, res: Response) => {
    try {
        const { status } = req.query;

        const where: any = {};
        if (status) where.status = status;

        const payments = await prisma.payment.findMany({
            where,
            include: {
                booking: {
                    include: {
                        user: { select: { name: true, email: true } },
                        room: { select: { name: true, owner: { select: { name: true } } } }
                    }
                }
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(payments);
    } catch (error) {
        console.error('Get all payments error:', error);
        res.status(500).json({ message: 'Failed to fetch payments' });
    }
};

export const getPaymentStats = async (req: Request, res: Response) => {
    try {
        const totalRevenue = await prisma.payment.aggregate({
            where: { status: PaymentStatus.paid },
            _sum: { amount: true }
        });

        const monthlyRevenue = await prisma.payment.aggregate({
            where: {
                status: PaymentStatus.paid,
                paid_at: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
            },
            _sum: { amount: true }
        });

        const pendingPayments = await prisma.payment.count({
            where: { status: PaymentStatus.pending }
        });

        const failedPayments = await prisma.payment.count({
            where: { status: PaymentStatus.failed }
        });

        res.json({
            totalRevenue: totalRevenue._sum.amount || 0,
            monthlyRevenue: monthlyRevenue._sum.amount || 0,
            pendingPayments,
            failedPayments
        });
    } catch (error) {
        console.error('Get payment stats error:', error);
        res.status(500).json({ message: 'Failed to fetch payment stats' });
    }
};

// --- SUBSCRIPTION MANAGEMENT ---
export const getSubscriptions = async (req: Request, res: Response) => {
    try {
        const subscriptions = await prisma.subscription.findMany({
            include: {
                user: { select: { id: true, name: true, email: true, role: true } },
                plan: { select: { id: true, name: true, type: true } }
            },
            orderBy: { created_at: 'desc' },
        });

        res.json(subscriptions);
    } catch (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({ message: 'Failed to fetch subscriptions' });
    }
};

// --- PLAN MANAGEMENT ---
export const getPlans = async (req: Request, res: Response) => {
    try {
        const plans = await prisma.plan.findMany({
            where: { is_active: true },
            orderBy: { created_at: 'desc' },
        });

        res.json(plans);
    } catch (error) {
        console.error('Get plans error:', error);
        res.status(500).json({ message: 'Failed to fetch plans' });
    }
};

export const getPlanById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const planId = parseInt(id);

        const plan = await prisma.plan.findUnique({
            where: { id: planId },
            include: { features: { include: { feature: true } } }
        });

        if (!plan) return res.status(404).json({ message: 'Plan not found' });

        res.json(plan);
    } catch (error) {
        console.error('Get plan by ID error:', error);
        res.status(500).json({ message: 'Failed to fetch plan' });
    }
};

export const createPlan = async (req: Request, res: Response) => {
    try {
        const { name, type, price, currency, interval, description } = req.body;

        const plan = await prisma.plan.create({
            data: {
                name,
                type,
                price,
                currency,
                interval,
                description
            }
        });

        res.status(201).json(plan);
    } catch (error) {
        console.error('Create plan error:', error);
        res.status(500).json({ message: 'Failed to create plan' });
    }
};

export const updatePlan = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const planId = parseInt(id);
        const { name, type, price, currency, interval, description, is_active } = req.body;

        const plan = await prisma.plan.update({
            where: { id: planId },
            data: {
                name,
                type,
                price,
                currency,
                interval,
                description,
                is_active
            }
        });

        res.json(plan);
    } catch (error) {
        console.error('Update plan error:', error);
        res.status(500).json({ message: 'Failed to update plan' });
    }
};

// --- AUDIT LOGS ---
export const getAuditLogs = async (req: Request, res: Response) => {
    try {
        const { userId, action, entity, page = 1, limit = 50 } = req.query;

        const where: any = {};
        if (userId) where.user_id = parseInt(String(userId));
        if (action) where.action = action;
        if (entity) where.entity = entity;

        const skip = (Number(page) - 1) * Number(limit);

        const [auditLogs, totalCount] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                include: {
                    user: { select: { id: true, name: true, email: true } }
                },
                orderBy: { created_at: 'desc' },
                skip,
                take: Number(limit)
            }),
            prisma.auditLog.count({ where })
        ]);

        res.json({
            logs: auditLogs,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: totalCount,
                pages: Math.ceil(totalCount / Number(limit))
            }
        });
    } catch (error) {
        console.error('Get audit logs error:', error);
        res.status(500).json({ message: 'Failed to fetch audit logs' });
    }
};

// --- SYSTEM HEALTH ---
export const getSystemHealth = async (req: Request, res: Response) => {
    try {
        const now = new Date();
        const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const [
            totalUsers,
            activeUsers24h,
            totalBookings,
            failedPayments24h,
            pendingHostApprovals,
            systemErrors24h,
            databaseConnections
        ] = await Promise.all([
            prisma.user.count(),
            prisma.user.count({ where: { updated_at: { gte: last24Hours } } }),
            prisma.booking.count(),
            prisma.payment.count({ where: { status: 'failed', created_at: { gte: last24Hours } } }),
            prisma.user.count({ where: { role: Role.HOST, host_approved: false } }),
            prisma.auditLog.count({ where: { action: 'error', created_at: { gte: last24Hours } } }),
            // This would require database connection monitoring implementation
            Promise.resolve(10) // Placeholder
        ]);

        // Get revenue trends
        const revenue7Days = await prisma.payment.aggregate({
            where: { status: PaymentStatus.paid, paid_at: { gte: last7Days } },
            _sum: { amount: true },
            _count: true
        });

        const healthStatus = {
            overall: 'healthy',
            issues: [] as string[]
        };

        // Check for potential issues
        if (failedPayments24h > 10) {
            healthStatus.issues.push('High payment failure rate detected');
            healthStatus.overall = 'warning';
        }

        if (pendingHostApprovals > 50) {
            healthStatus.issues.push('High number of pending host approvals');
            healthStatus.overall = 'warning';
        }

        if (systemErrors24h > 20) {
            healthStatus.issues.push('High system error rate detected');
            healthStatus.overall = 'critical';
        }

        res.json({
            status: healthStatus.overall,
            issues: healthStatus.issues,
            metrics: {
                users: {
                    total: totalUsers,
                    active24h: activeUsers24h
                },
                bookings: {
                    total: totalBookings
                },
                payments: {
                    failed24h: failedPayments24h,
                    revenue7days: revenue7Days._sum.amount || 0,
                    transactions7days: revenue7Days._count
                },
                system: {
                    pendingHostApprovals,
                    errors24h: systemErrors24h,
                    databaseConnections
                },
                timestamp: now.toISOString()
            }
        });
    } catch (error) {
        console.error('Get system health error:', error);
        res.status(500).json({ message: 'Failed to fetch system health' });
    }
};

// --- ANALYTICS ---
export const getPlatformAnalytics = async (req: Request, res: Response) => {
    try {
        const { period = '30' } = req.query;
        const days = parseInt(String(period));
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // User growth over time
        const userGrowth = await prisma.$queryRaw`
            SELECT 
                DATE_TRUNC('day', created_at) as date,
                COUNT(*) as count,
                role
            FROM users 
            WHERE created_at >= ${startDate}
            GROUP BY DATE_TRUNC('day', created_at), role
            ORDER BY date DESC
        `;

        // Revenue trends
        const revenueTrends = await prisma.$queryRaw`
            SELECT 
                DATE_TRUNC('day', paid_at) as date,
                SUM(amount) as revenue,
                COUNT(*) as transactions
            FROM payments 
            WHERE status = 'paid' AND paid_at >= ${startDate}
            GROUP BY DATE_TRUNC('day', paid_at)
            ORDER BY date DESC
        `;

        // Top performing properties
        const topProperties = await prisma.room.findMany({
            include: {
                _count: {
                    select: {
                        bookings: {
                            where: { status: { notIn: ['cancelled'] } }
                        }
                    }
                },
                owner: {
                    select: { name: true }
                }
            },
            orderBy: {
                bookings: {
                    _count: 'desc'
                }
            },
            take: 10
        });

        // Geographic distribution
        const geoDistribution = await prisma.$queryRaw`
            SELECT 
                CASE 
                    WHEN address LIKE '%United States%' THEN 'United States'
                    WHEN address LIKE '%United Kingdom%' THEN 'United Kingdom'
                    WHEN address LIKE '%Canada%' THEN 'Canada'
                    WHEN address LIKE '%Australia%' THEN 'Australia'
                    ELSE 'Other'
                END as country,
                COUNT(*) as properties
            FROM rooms 
            WHERE address IS NOT NULL AND is_published = true
            GROUP BY country
            ORDER BY properties DESC
        `;

        res.json({
            period: days,
            userGrowth,
            revenueTrends,
            topProperties: topProperties.map(p => ({
                id: p.id,
                name: p.name,
                owner: p.owner.name,
                bookings: p._count.bookings,
                rating: p.avg_rating
            })),
            geoDistribution
        });
    } catch (error) {
        console.error('Get platform analytics error:', error);
        res.status(500).json({ message: 'Failed to fetch platform analytics' });
    }
};
