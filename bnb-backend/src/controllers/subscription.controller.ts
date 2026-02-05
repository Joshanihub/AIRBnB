import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { z } from 'zod';
import prisma from '../config/db.js';

const SubscribeSchema = z.object({
  plan_id: z.number().int().positive(),
});

// For Hosts: Get all available subscription plans
export const getPlans = async (req: Request, res: Response) => {
  try {
    const plans = await prisma.plan.findMany({
      where: { is_active: true }, // Only show active plans to users
      include: {
        features: {
          include: { feature: true }
        }
      },
      orderBy: { price: 'asc' }
    });
    res.json(plans);
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ message: 'Failed to fetch plans' });
  }
};

// For Hosts: Subscribe to a new plan
export const subscribe = async (req: AuthenticatedRequest, res: Response) => {
  const validation = SubscribeSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: "Invalid input", errors: validation.error.errors });
  }

  const { plan_id } = validation.data;
  const hostId = req.user!.id;

  try {
    const plan = await prisma.plan.findUnique({ where: { id: plan_id } });
    if (!plan || !plan.is_active) {
      return res.status(404).json({ message: "Plan not found or is not active." });
    }

    // Check if user already has an active subscription
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        user_id: hostId,
        status: 'active'
      }
    });

    if (existingSubscription) {
      // Here you would handle upgrades/downgrades. For now, we prevent multiple subscriptions.
      return res.status(409).json({ message: "You already have an active subscription. Please manage it from your dashboard." });
    }

    // Handle subscription creation
    const periodEnd = new Date();
    if (plan.interval === 'monthly') {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else if (plan.interval === 'yearly') {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    }

    const subscription = await prisma.subscription.create({
      data: {
        user_id: hostId,
        plan_id: plan.id,
        status: plan.price > 0 ? 'pending_payment' : 'active', // Free plans are active immediately
        current_period_end: periodEnd,
      }
    });

    if (plan.price > 0) {
      // For a paid plan, the next step for the frontend is to initiate payment.
      // The payment flow would then update the subscription status to 'active'.
      return res.status(201).json({
        message: "Subscription created. Please complete payment.",
        subscription,
        payment_required: true
      });
    }

    // For a free plan, the subscription is active immediately.
    res.status(201).json({
      message: "Successfully subscribed to the free plan!",
      subscription,
      payment_required: false
    });

  } catch (error) {
    console.error('Subscription error:', error);
    res.status(500).json({ message: 'Failed to create subscription.' });
  }
};

// For Hosts: Get their current subscription details
export const getMySubscription = async (req: AuthenticatedRequest, res: Response) => {
  const hostId = req.user!.id;

  try {
    const subscription = await prisma.subscription.findFirst({
      where: { user_id: hostId },
      include: {
        plan: {
          include: {
            features: {
              include: { feature: true }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' } // Get the most recent one
    });

    if (!subscription) {
      return res.status(404).json({ message: "No subscription found." });
    }

    // Optional: Add usage stats here, e.g., how many listings they've created
    const listingCount = await prisma.room.count({
        where: { owner_id: hostId }
    });

    res.json({ ...subscription, usage: { listings: listingCount } });
  } catch (error) {
    console.error('Get my subscription error:', error);
    res.status(500).json({ message: 'Failed to fetch subscription details.' });
  }
};


// --- Placeholder functions for routes that already existed ---
export const getUsageStats = async (req: AuthenticatedRequest, res: Response) => {
    const hostId = req.user!.id;

    try {
        // Get current subscription with plan details
        const subscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' },
            include: {
                plan: {
                    include: {
                        features: {
                            include: { feature: true }
                        }
                    }
                }
            }
        });

        if (!subscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        // Get current usage for each feature
        const usageStats = await Promise.all(
            subscription.plan.features.map(async (planFeature) => {
                const feature = planFeature.feature;
                let currentUsage = 0;

                switch (feature.code) {
                    case 'MAX_LISTINGS':
                        currentUsage = await prisma.room.count({
                            where: { owner_id: hostId }
                        });
                        break;
                    case 'MAX_TEAM_MEMBERS':
                        currentUsage = await prisma.user.count({
                            where: { 
                                role: Role.HOST
                            }
                        });
                        break;
                    case 'API_CALLS_PER_MONTH':
                        // This would require API logging implementation
                        currentUsage = 0;
                        break;
                    default:
                        currentUsage = 0;
                }

                return {
                    feature: feature.code,
                    name: feature.name,
                    limit: planFeature.limit || 0,
                    current: currentUsage,
                    remaining: Math.max(0, (planFeature.limit || 0) - currentUsage),
                    percentage: planFeature.limit && planFeature.limit > 0 ? (currentUsage / planFeature.limit) * 100 : 0
                };
            })
        );

        res.json({
            subscription: {
                id: subscription.id,
                plan: subscription.plan,
                status: subscription.status,
                current_period_end: subscription.current_period_end
            },
            usage: usageStats
        });
    } catch (error) {
        console.error('Get usage stats error:', error);
        res.status(500).json({ message: 'Failed to fetch usage stats.' });
    }
};

export const upgradeSubscription = async (req: AuthenticatedRequest, res: Response) => {
    const { plan_id } = req.body;
    const hostId = req.user!.id;

    if (!plan_id) {
        return res.status(400).json({ message: "Plan ID is required." });
    }

    try {
        const newPlan = await prisma.plan.findUnique({ 
            where: { id: plan_id, is_active: true } 
        });

        if (!newPlan) {
            return res.status(404).json({ message: "Plan not found or is not active." });
        }

        const currentSubscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' }
        });

        if (!currentSubscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        // Calculate proration if upgrading mid-cycle
        const now = new Date();
        const periodEnd = new Date();
        if (newPlan.interval === 'monthly') {
            periodEnd.setMonth(periodEnd.getMonth() + 1);
        } else if (newPlan.interval === 'yearly') {
            periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        }

        const updatedSubscription = await prisma.subscription.update({
            where: { id: currentSubscription.id },
            data: {
                plan_id: newPlan.id,
                status: newPlan.price > 0 ? 'pending_payment' : 'active',
                current_period_end: periodEnd,
                updated_at: now
            }
        });

        res.json({
            message: "Subscription upgrade initiated.",
            subscription: updatedSubscription,
            payment_required: newPlan.price > 0
        });
    } catch (error) {
        console.error('Upgrade subscription error:', error);
        res.status(500).json({ message: 'Failed to upgrade subscription.' });
    }
};

export const cancelSubscription = async (req: AuthenticatedRequest, res: Response) => {
    const hostId = req.user!.id;

    try {
        const subscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' }
        });

        if (!subscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        // Set cancel_at_period_end to true - subscription remains active until period end
        const updatedSubscription = await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                cancel_at_period_end: true
            }
        });

        res.json({
            message: "Subscription will be cancelled at the end of the current billing period.",
            subscription: updatedSubscription
        });
    } catch (error) {
        console.error('Cancel subscription error:', error);
        res.status(500).json({ message: 'Failed to cancel subscription.' });
    }
};

export const getSubscriptionHistory = async (req: AuthenticatedRequest, res: Response) => {
    const hostId = req.user!.id;

    try {
        const subscriptions = await prisma.subscription.findMany({
            where: { user_id: hostId },
            include: {
                plan: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        price: true,
                        currency: true,
                        interval: true
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        res.json(subscriptions);
    } catch (error) {
        console.error('Get subscription history error:', error);
        res.status(500).json({ message: 'Failed to fetch subscription history.' });
    }
};
