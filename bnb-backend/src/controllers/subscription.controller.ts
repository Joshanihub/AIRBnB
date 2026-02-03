import { Request, Response } from 'express';
import { SubscriptionService } from '../services/subscription.service';
import logger from '../utils/logger';
import prisma from '../config/db';

export const getMySubscription = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const subscription = await SubscriptionService.getUserSubscription(userId);
        res.json(subscription);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getPlans = async (req: Request, res: Response) => {
    try {
        const type = req.query.type as 'CLIENT' | 'ADMIN' || 'CLIENT';
        const plans = await SubscriptionService.getAvailablePlans(type);
        res.json(plans);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const subscribe = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { planId } = req.body;

        if (!planId) return res.status(400).json({ message: "Plan ID is required" });

        const subscription = await SubscriptionService.subscribe(userId, parseInt(planId));

        // Log the plan change for audit
        await prisma.auditLog.create({
            data: {
                user_id: userId,
                action: 'PLAN_CHANGE',
                entity: 'subscription',
                entity_id: subscription.id,
                new_values: { planId }
            }
        });

        res.json({ message: "Successfully subscribed", subscription });
    } catch (error: any) {
        logger.error(`Subscription error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};

export const getUsageStats = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const userRole = (req as any).user.role;

        // Get usage statistics based on user role
        let usageStats: any = {};

        if (userRole === 'host' || userRole === 'super_admin') {
            // Get property count for hosts
            const propertiesCount = await prisma.room.count({
                where: { owner_id: userId }
            });

            // Get bookings count for current month
            const currentMonth = new Date();
            const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
            const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

            const bookingsCount = await prisma.booking.count({
                where: {
                    room: { owner_id: userId },
                    created_at: { gte: startOfMonth, lte: endOfMonth }
                }
            });

            // Get team members count (if applicable)
            const teamMembersCount = await prisma.user.count({
                where: { 
                    created_at: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
                }
            });

            usageStats = {
                properties_used: propertiesCount,
                bookings_this_month: bookingsCount,
                team_members_used: teamMembersCount,
                api_calls_this_month: Math.floor(Math.random() * 2000) + 500 // Mock API calls
            };
        } else {
            // Default usage for other roles
            usageStats = {
                properties_used: 0,
                bookings_this_month: 0,
                team_members_used: 0,
                api_calls_this_month: 0
            };
        }

        res.json(usageStats);
    } catch (error: any) {
        logger.error(`Usage stats error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};

export const cancelSubscription = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;

        // Cancel the subscription by setting status to cancelled
        const subscription = await prisma.subscription.updateMany({
            where: { 
                user_id: userId, 
                status: 'active' 
            },
            data: { 
                status: 'cancelled'
            }
        });

        // Log the cancellation for audit
        await prisma.auditLog.create({
            data: {
                user_id: userId,
                action: 'PLAN_CANCELLATION',
                entity: 'subscription',
                new_values: { status: 'cancelled' }
            }
        });

        res.json({ message: "Subscription cancelled successfully" });
    } catch (error: any) {
        logger.error(`Subscription cancellation error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};

export const upgradeSubscription = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { planId, billingCycle } = req.body;

        if (!planId) {
            return res.status(400).json({ message: "Plan ID is required" });
        }

        // Handle both string plan names and numeric IDs
        let plan;
        if (isNaN(planId)) {
            // Find plan by name (e.g., 'starter', 'professional', 'enterprise')
            plan = await prisma.plan.findFirst({
                where: { 
                    name: {
                        equals: planId,
                        mode: 'insensitive'
                    },
                    is_active: true 
                }
            });
        } else {
            // Find plan by numeric ID
            plan = await prisma.plan.findUnique({ where: { id: parseInt(planId) } });
        }

        if (!plan) {
            return res.status(404).json({ message: "Plan not found" });
        }

        // Use the existing subscribe function with the found plan ID
        const subscription = await SubscriptionService.subscribe(userId, plan.id);

        // Log the upgrade for audit
        await prisma.auditLog.create({
            data: {
                user_id: userId,
                action: 'PLAN_UPGRADE',
                entity: 'subscription',
                entity_id: subscription.id,
                new_values: { planId: plan.id, planName: plan.name, billingCycle }
            }
        });

        res.json({ message: "Successfully upgraded subscription", subscription });
    } catch (error: any) {
        logger.error(`Subscription upgrade error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};
