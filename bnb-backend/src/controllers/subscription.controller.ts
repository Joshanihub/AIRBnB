import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { z } from 'zod';
import prisma from '../config/db.js';
import { SubscriptionPaymentService } from '../services/subscription-payment.service.js';
import * as crypto from 'crypto';

const SubscribeSchema = z.object({
  plan_id: z.number().int().positive(),
});
const subscriptionPaymentService = new SubscriptionPaymentService();

function getHeaderValue(req: Request, names: string[]): string | undefined {
  const headerBag = req.headers as Record<string, string | string[] | undefined>;
  for (const name of names) {
    const direct = req.header(name);
    if (direct) return direct;
    const lower = headerBag[name.toLowerCase()];
    if (Array.isArray(lower)) return lower[0];
    if (typeof lower === 'string') return lower;
  }
  return undefined;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isTrustedMpesaCallback(req: Request): boolean {
  if (process.env.NODE_ENV !== 'production') return true;

  const expectedToken = process.env.MPESA_CALLBACK_TOKEN;
  const providedToken = getHeaderValue(req, ['x-callback-token', 'x-mpesa-callback-token']);
  if (expectedToken && providedToken && safeEqual(providedToken, expectedToken)) {
    return true;
  }

  const secret = process.env.MPESA_WEBHOOK_SECRET;
  const signature = getHeaderValue(req, ['x-mpesa-signature']);
  if (secret && signature) {
    const digest = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body || {})).digest('hex');
    if (safeEqual(digest, signature)) {
      return true;
    }
  }

  const allowlist = (process.env.MPESA_ALLOWED_IPS || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);
  if (allowlist.length > 0) {
    return allowlist.includes(req.ip || '');
  }

  return false;
}

// Helper functions for subscription management
async function validateSubscriptionChange(currentPlanId: number, newPlanId: number, userId: number) {
  try {
    // Check if user has exceeded current plan limits that would be restricted in new plan
    const currentPlan = await prisma.plan.findUnique({
      where: { id: currentPlanId },
      include: { PlanFeature: { include: { Feature: true } } }
    });

    const newPlan = await prisma.plan.findUnique({
      where: { id: newPlanId },
      include: { PlanFeature: { include: { Feature: true } } }
    });

    if (!currentPlan || !newPlan) {
      return { valid: false, message: "Invalid plan comparison" };
    }

    // Check property limits for downgrades
    const currentPropertyLimit = currentPlan.PlanFeature.find(f => f.Feature.code === 'properties_limit')?.limit;
    const newPropertyLimit = newPlan.PlanFeature.find(f => f.Feature.code === 'properties_limit')?.limit;
    
    if (newPropertyLimit !== null && newPropertyLimit !== undefined && 
        currentPropertyLimit !== null && currentPropertyLimit !== undefined && 
        newPropertyLimit < currentPropertyLimit) {
      const currentPropertyCount = await prisma.room.count({
        where: { owner_id: userId }
      });
      
      if (currentPropertyCount > newPropertyLimit) {
        return { 
          valid: false, 
          message: `Cannot downgrade: You have ${currentPropertyCount} properties but the new plan only allows ${newPropertyLimit}. Please remove some properties first.` 
        };
      }
    }

    return { valid: true };
  } catch (error) {
    console.error('Validation error:', error);
    return { valid: false, message: "Validation failed" };
  }
}

async function calculateProration(currentSubscription: any, newPlan: any, userId: number) {
  try {
    const now = new Date();
    const periodEnd = new Date(currentSubscription.current_period_end);
    const daysRemaining = Math.ceil((periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const totalDaysInPeriod = Math.ceil((periodEnd.getTime() - new Date(currentSubscription.current_period_start).getTime()) / (1000 * 60 * 60 * 24));
    
    const currentPlan = currentSubscription.Plan;
    const dailyRateCurrent = currentPlan.price / totalDaysInPeriod;
    const dailyRateNew = newPlan.price / totalDaysInPeriod;
    
    const creditForUnusedTime = dailyRateCurrent * daysRemaining;
    const costForRemainingTime = dailyRateNew * daysRemaining;
    const prorationAmount = costForRemainingTime - creditForUnusedTime;

    return {
      daysRemaining,
      creditForUnusedTime,
      costForRemainingTime,
      prorationAmount,
      immediatePaymentRequired: prorationAmount > 0 ? prorationAmount : 0
    };
  } catch (error) {
    console.error('Proration calculation error:', error);
    return null;
  }
}

async function logSubscriptionChange(userId: number, oldPlanId: number | null, newPlanId: number, changeType: string) {
  try {
    await prisma.auditLog.create({
      data: {
        user_id: userId,
        action: `subscription_${changeType}`,
        entity: 'subscription',
        old_values: oldPlanId ? { plan_id: oldPlanId } : undefined,
        new_values: { plan_id: newPlanId },
        ip_address: null, // Would be populated from request
        user_agent: null // Would be populated from request
      }
    });
  } catch (error) {
    console.error('Failed to log subscription change:', error);
  }
}

// For Hosts: Get all available subscription plans
export const getPlans = async (req: Request, res: Response) => {
  try {
    const plans = await prisma.plan.findMany({
      where: { is_active: true }, // Only show active plans to users
      include: {
        PlanFeature: {
          include: { Feature: true }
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
        status: { in: ['active', 'trialing'] }
      }
    });

    if (existingSubscription) {
      // Here you would handle upgrades/downgrades. For now, we prevent multiple subscriptions.
      return res.status(409).json({ message: "You already have an active subscription. Please manage it from your dashboard." });
    }

    // Check if user has ever had a subscription (for trial eligibility)
    const hasHadSubscription = await prisma.subscription.findFirst({
      where: { user_id: hostId }
    });

    const isEligibleForTrial = !hasHadSubscription && plan.trial_days > 0;
    const now = new Date();

    // Calculate period end based on trial or paid
    let periodEnd = new Date(now);
    let status: string;
    let trialEnd: Date | null = null;

    if (isEligibleForTrial) {
      // Give free trial
      trialEnd = new Date(now);
      trialEnd.setDate(trialEnd.getDate() + plan.trial_days);
      periodEnd = new Date(trialEnd); // Trial period becomes the first billing period
      status = 'trialing';
    } else {
      // No trial, go straight to payment required
      if (plan.interval === 'monthly') {
        periodEnd.setMonth(periodEnd.getMonth() + 1);
      } else if (plan.interval === 'yearly') {
        periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      }
      status = plan.price > 0 ? 'pending_payment' : 'active';
    }

    const subscription = await prisma.subscription.create({
      data: {
        user_id: hostId,
        plan_id: plan.id,
        status,
        current_period_start: now,
        current_period_end: periodEnd,
        trial_end: trialEnd,
        updated_at: new Date()
      }
    });

    // Log subscription creation
    await logSubscriptionChange(hostId, null, plan.id, 'subscribe');

    if (isEligibleForTrial) {
      return res.status(201).json({
        message: `Successfully started ${plan.trial_days}-day free trial!`,
        subscription,
        payment_required: false,
        trial_ends_at: trialEnd
      });
    }

    if (plan.price > 0) {
      // For a paid plan without trial, require immediate payment
      return res.status(201).json({
        message: "Subscription created. Please complete payment.",
        subscription,
        payment_required: true
      });
    }

    // For a free plan without trial, activate immediately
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
      where: { 
        user_id: hostId,
        status: { in: ['active', 'trialing', 'pending_payment'] }
      },
      include: {
        Plan: {
          include: {
            PlanFeature: {
              include: { Feature: true }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    if (!subscription) {
      return res.status(404).json({ message: "No subscription found." });
    }

    // Add usage stats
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
            where: { user_id: hostId, status: { in: ['active', 'trialing'] } },
            include: {
                Plan: {
                    include: {
                        PlanFeature: {
                            include: { Feature: true }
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
            subscription.Plan.PlanFeature.map(async (planFeature: any) => {
                const feature = planFeature.Feature;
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
                plan: subscription.Plan,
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
            where: { id: plan_id, is_active: true },
            include: {
                PlanFeature: {
                    include: { Feature: true }
                }
            }
        });

        if (!newPlan) {
            return res.status(404).json({ message: "Plan not found or is not active." });
        }

        const currentSubscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' },
            include: {
                Plan: {
                    include: {
                        PlanFeature: {
                            include: { Feature: true }
                        }
                    }
                }
            }
        });

        if (!currentSubscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        // Prevent downgrades through upgrade endpoint
        if (newPlan.price < currentSubscription.Plan.price) {
            return res.status(400).json({ 
                message: "Cannot downgrade through upgrade endpoint. Use downgrade endpoint instead." 
            });
        }

        // Validate upgrade is allowed
        const validationResult = await validateSubscriptionChange(
            currentSubscription.Plan.id, 
            newPlan.id, 
            hostId
        );
        
        if (!validationResult.valid) {
            return res.status(400).json({ message: validationResult.message });
        }

        // Calculate proration for mid-cycle upgrades
        const prorationData = await calculateProration(
            currentSubscription, 
            newPlan, 
            hostId
        );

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
                updated_at: new Date()
            }
        });

        // Log the subscription change
        await logSubscriptionChange(hostId, currentSubscription.plan_id, newPlan.id, 'upgrade');

        res.json({
            message: "Subscription upgrade initiated.",
            subscription: updatedSubscription,
            payment_required: newPlan.price > 0,
            proration: prorationData
        });
    } catch (error) {
        console.error('Upgrade subscription error:', error);
        res.status(500).json({ message: 'Failed to upgrade subscription.' });
    }
};

export const downgradeSubscription = async (req: AuthenticatedRequest, res: Response) => {
    const { plan_id } = req.body;
    const hostId = req.user!.id;

    if (!plan_id) {
        return res.status(400).json({ message: "Plan ID is required." });
    }

    try {
        const newPlan = await prisma.plan.findUnique({ 
            where: { id: plan_id, is_active: true },
            include: {
                PlanFeature: {
                    include: { Feature: true }
                }
            }
        });

        if (!newPlan) {
            return res.status(404).json({ message: "Plan not found or is not active." });
        }

        const currentSubscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' },
            include: {
                Plan: {
                    include: {
                        PlanFeature: {
                            include: { Feature: true }
                        }
                    }
                }
            }
        });

        if (!currentSubscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        // Prevent upgrades through downgrade endpoint
        if (newPlan.price > currentSubscription.Plan.price) {
            return res.status(400).json({ 
                message: "Cannot upgrade through downgrade endpoint. Use upgrade endpoint instead." 
            });
        }

        // Validate downgrade is allowed
        const validationResult = await validateSubscriptionChange(
            currentSubscription.Plan.id, 
            newPlan.id, 
            hostId
        );
        
        if (!validationResult.valid) {
            return res.status(400).json({ message: validationResult.message });
        }

        // For downgrades, changes take effect at next billing cycle
        const updatedSubscription = await prisma.subscription.update({
            where: { id: currentSubscription.id },
            data: {
                // Store the pending plan change
                pending_plan_id: newPlan.id,
                updated_at: new Date()
            }
        });

        // Log the subscription change
        await logSubscriptionChange(hostId, currentSubscription.plan_id, newPlan.id, 'downgrade');

        res.json({
            message: "Subscription downgrade scheduled. Changes will take effect at the next billing cycle.",
            subscription: updatedSubscription,
            effectiveDate: currentSubscription.current_period_end,
            newPlan: newPlan
        });
    } catch (error) {
        console.error('Downgrade subscription error:', error);
        res.status(500).json({ message: 'Failed to downgrade subscription.' });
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
                Plan: {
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

export const getAvailableUpgrades = async (req: AuthenticatedRequest, res: Response) => {
    const hostId = req.user!.id;

    try {
        const currentSubscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' },
            include: { Plan: true }
        });

        if (!currentSubscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        const availablePlans = await prisma.plan.findMany({
            where: { 
                is_active: true,
                price: { gt: currentSubscription.Plan.price },
                type: currentSubscription.Plan.type
            },
            include: {
                PlanFeature: {
                    include: { Feature: true }
                }
            },
            orderBy: { price: 'asc' }
        });

        res.json({
            currentPlan: currentSubscription.Plan,
            availableUpgrades: availablePlans
        });
    } catch (error) {
        console.error('Get available upgrades error:', error);
        res.status(500).json({ message: 'Failed to fetch available upgrades.' });
    }
};

export const getAvailableDowngrades = async (req: AuthenticatedRequest, res: Response) => {
    const hostId = req.user!.id;

    try {
        const currentSubscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, status: 'active' },
            include: { Plan: true }
        });

        if (!currentSubscription) {
            return res.status(404).json({ message: "No active subscription found." });
        }

        const availablePlans = await prisma.plan.findMany({
            where: { 
                is_active: true,
                price: { lt: currentSubscription.Plan.price },
                type: currentSubscription.Plan.type
            },
            include: {
                PlanFeature: {
                    include: { Feature: true }
                }
            },
            orderBy: { price: 'desc' }
        });

        // Validate each plan to check if downgrade is possible
        const validDowngrades: any[] = [];
        for (const plan of availablePlans) {
            const validation = await validateSubscriptionChange(
                currentSubscription.Plan.id,
                plan.id,
                hostId
            );
            
            validDowngrades.push({
                ...plan,
                canDowngrade: validation.valid,
                restriction: validation.valid ? null : validation.message
            });
        }

        res.json({
            currentPlan: currentSubscription.Plan,
            availableDowngrades: validDowngrades
        });
    } catch (error) {
        console.error('Get available downgrades error:', error);
        res.status(500).json({ message: 'Failed to fetch available downgrades.' });
    }
};

export const resumeSubscription = async (req: AuthenticatedRequest, res: Response) => {
    const hostId = req.user!.id;

    try {
        const subscription = await prisma.subscription.findFirst({
            where: { user_id: hostId, cancel_at_period_end: true }
        });

        if (!subscription) {
            return res.status(404).json({ message: "No subscription scheduled for cancellation found." });
        }

        const updatedSubscription = await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                cancel_at_period_end: false,
                pending_plan_id: null, // Clear any pending changes
                updated_at: new Date()
            }
        });

        await logSubscriptionChange(hostId, subscription.plan_id, subscription.plan_id, 'resume');

        res.json({
            message: "Subscription resumed. Cancellation has been cancelled.",
            subscription: updatedSubscription
        });
    } catch (error) {
        console.error('Resume subscription error:', error);
        res.status(500).json({ message: 'Failed to resume subscription.' });
    }
};

export const initiateSubscriptionPayment = async (req: AuthenticatedRequest, res: Response) => {
  const hostId = req.user!.id;
  const { subscription_id } = req.body || {};

  if (!subscription_id || !Number.isFinite(Number(subscription_id))) {
    return res.status(400).json({ message: 'subscription_id is required' });
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { id: Number(subscription_id) }
    });
    if (!subscription || subscription.user_id !== hostId) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    const result = await subscriptionPaymentService.initiateSubscriptionPayment(Number(subscription_id));
    return res.json({
      message: 'Subscription payment initiated',
      payment: result.payment,
      checkout_request_id: result.mpesaResponse?.CheckoutRequestID
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const retrySubscriptionPayment = async (req: AuthenticatedRequest, res: Response) => {
  const hostId = req.user!.id;
  const { subscription_id } = req.body || {};

  if (!subscription_id || !Number.isFinite(Number(subscription_id))) {
    return res.status(400).json({ message: 'subscription_id is required' });
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { id: Number(subscription_id) }
    });
    if (!subscription || subscription.user_id !== hostId) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    const result = await subscriptionPaymentService.retrySubscriptionPayment(Number(subscription_id));
    return res.json({
      message: 'Subscription payment retried',
      payment: result.payment,
      checkout_request_id: result.mpesaResponse?.CheckoutRequestID
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSubscriptionPayments = async (req: AuthenticatedRequest, res: Response) => {
  const hostId = req.user!.id;
  const subscriptionId = Number(req.params.subscription_id);

  if (!Number.isFinite(subscriptionId) || subscriptionId <= 0) {
    return res.status(400).json({ message: 'Invalid subscription_id' });
  }

  try {
    const payments = await subscriptionPaymentService.getSubscriptionPayments(subscriptionId, hostId);
    return res.json({ payments, total: payments.length });
  } catch (error: any) {
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const handleSubscriptionMpesaCallback = async (req: Request, res: Response) => {
  if (!isTrustedMpesaCallback(req)) {
    return res.status(403).json({ ResultCode: 'C2B00012', ResultDesc: 'Unauthorized callback source' });
  }

  const stk = req.body?.Body?.stkCallback;
  if (!stk || !stk.CheckoutRequestID) {
    return res.status(400).json({ ResultCode: 'C2B00011', ResultDesc: 'Invalid Body' });
  }

  // Immediate acknowledge to reduce provider retries.
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' });

  try {
    await subscriptionPaymentService.handleSubscriptionPaymentCallback(req.body);
  } catch (error: any) {
    console.error('Subscription callback error:', error.message);
  }
};
