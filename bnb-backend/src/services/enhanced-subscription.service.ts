/**
 * Enhanced Subscription Service
 * Advanced subscription management and monetization features
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { 
  User, 
  Plan, 
  Subscription, 
  AddOn, 
  UserAddOn, 
  SubscriptionPayment,
  Feature,
  PlanFeature,
  UsageRecord
} from '@prisma/client';

export interface SubscriptionAnalytics {
  totalSubscriptions: number;
  activeSubscriptions: number;
  churnRate: number;
  mrr: number;
  arpu: number;
  newSubscriptions: number;
  upgrades: number;
  downgrades: number;
  revenueByPlan: Array<{
    planId: number;
    planName: string;
    revenue: number;
    subscribers: number;
  }>;
}

export interface RevenueForecast {
  projectedRevenue: number;
  projectedSubscriptions: number;
  monthlyBreakdown: Array<{
    month: string;
    revenue: number;
    subscriptions: number;
  }>;
}

export interface UsageStats {
  feature: {
    id: number;
    code: string;
    name: string;
    description: string | null;
  };
  limit: number | null;
  currentUsage: number;
  usagePercentage: number;
  isNearLimit: boolean;
  usageDetails: any;
}

export interface ProrationCalculation {
  currentPlanPrice: number;
  newPlanPrice: number;
  remainingDays: number;
  prorationAmount: number;
  newAmount: number;
}

export class EnhancedSubscriptionService {
  /**
   * Get comprehensive subscription analytics (Admin only)
   */
  async getSubscriptionAnalytics(userId?: number): Promise<SubscriptionAnalytics> {
    try {
      const whereClause = userId ? { user_id: userId } : {};

      const [
        totalSubscriptions,
        activeSubscriptions,
        newSubscriptionsThisMonth,
        subscriptionsWithPlans
      ] = await Promise.all([
        prisma.subscription.count({ where: whereClause }),
        prisma.subscription.count({ 
          where: { 
            ...whereClause,
            status: 'active',
            current_period_end: { gte: new Date() }
          }
        }),
        prisma.subscription.count({
          where: {
            ...whereClause,
            created_at: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        }),
        prisma.subscription.findMany({
          where: whereClause,
          include: {
            Plan: true,
            SubscriptionPayment: {
              where: { status: 'completed' }
            }
          }
        })
      ]);

      // Calculate churn rate (simplified)
      const churnRate = 0.05; // 5% monthly churn rate placeholder

      // Calculate MRR (Monthly Recurring Revenue)
      const mrr = subscriptionsWithPlans.reduce((total, sub) => {
        return total + (sub.Plan.price || 0);
      }, 0);

      // Calculate ARPU (Average Revenue Per User)
      const arpu = activeSubscriptions > 0 ? mrr / activeSubscriptions : 0;

      // Count upgrades and downgrades (simplified)
      const upgrades = 0;
      const downgrades = 0;

      // Revenue by plan
      const revenueByPlan = subscriptionsWithPlans.reduce((acc: any[], sub) => {
        const existing = acc.find(item => item.planId === sub.plan_id);
        if (existing) {
          existing.revenue += sub.Plan.price || 0;
          existing.subscribers += 1;
        } else {
          acc.push({
            planId: sub.plan_id,
            planName: sub.Plan.name,
            revenue: sub.Plan.price || 0,
            subscribers: 1
          });
        }
        return acc;
      }, []);

      return {
        totalSubscriptions,
        activeSubscriptions,
        churnRate,
        mrr,
        arpu,
        newSubscriptions: newSubscriptionsThisMonth,
        upgrades,
        downgrades,
        revenueByPlan
      };
    } catch (error: any) {
      logger.error('Failed to get subscription analytics', { error: error.message, userId });
      throw new Error('Failed to get subscription analytics');
    }
  }

  /**
   * Get revenue forecast (Admin only)
   */
  async getRevenueForecast(months: number = 12): Promise<RevenueForecast> {
    try {
      const currentSubscriptions = await prisma.subscription.count({
        where: { status: 'active' }
      });

      const subscriptionsWithMRR = await prisma.subscription.findMany({
        where: { status: 'active' },
        include: { Plan: true }
      });

      const currentMRR = subscriptionsWithMRR.reduce((total, sub) => total + (sub.Plan?.price || 0), 0);

      const monthlyGrowthRate = 0.1; // 10% monthly growth assumption
      const monthlyBreakdown = [];
      let projectedRevenue = 0;
      let projectedSubscriptions = currentSubscriptions;

      for (let i = 0; i < months; i++) {
        const monthDate = new Date();
        monthDate.setMonth(monthDate.getMonth() + i);
        const monthName = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        projectedSubscriptions = Math.floor(projectedSubscriptions * (1 + monthlyGrowthRate));
        const monthRevenue = projectedSubscriptions * ((currentMRR || 0) / currentSubscriptions);
        projectedRevenue += monthRevenue;

        monthlyBreakdown.push({
          month: monthName,
          revenue: monthRevenue,
          subscriptions: projectedSubscriptions
        });
      }

      return {
        projectedRevenue,
        projectedSubscriptions,
        monthlyBreakdown
      };
    } catch (error: any) {
      logger.error('Failed to get revenue forecast', { error: error.message, months });
      throw new Error('Failed to get revenue forecast');
    }
  }

  /**
   * Create subscription plan (Admin only)
   */
  async createSubscriptionPlan(planData: Partial<Plan>): Promise<Plan> {
    try {
      const plan = await prisma.plan.create({
        data: {
          name: planData.name!,
          type: planData.type || 'HOST',
          price: planData.price || 0,
          currency: planData.currency || 'USD',
          interval: planData.interval || 'monthly',
          description: planData.description,
          trial_days: planData.trial_days || 0,
          is_active: planData.is_active !== false
        }
      });

      logger.info('Subscription plan created', { planId: plan.id, planName: plan.name });
      return plan;
    } catch (error: any) {
      logger.error('Failed to create subscription plan', { error: error.message, planData });
      throw new Error('Failed to create subscription plan');
    }
  }

  /**
   * Get subscription recommendations for a user
   */
  async getSubscriptionRecommendations(userId: number): Promise<any[]> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          Subscription: {
            include: { Plan: true }
          },
          Room: true
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      const currentPlan = user.Subscription?.[0]?.Plan;
      const propertyCount = user.Room.length;

      const allPlans = await prisma.plan.findMany({
        where: { is_active: true },
        include: {
          PlanFeature: {
            include: { Feature: true }
          }
        },
        orderBy: { price: 'asc' }
      });

      // Generate recommendations based on user's current usage and needs
      const recommendations = allPlans
        .filter(plan => !currentPlan || plan.price > currentPlan.price)
        .map(plan => ({
          plan,
          reason: this.getRecommendationReason(plan, propertyCount, currentPlan),
          upgradeBenefit: currentPlan ? plan.price - currentPlan.price : plan.price
        }))
        .slice(0, 3); // Top 3 recommendations

      return recommendations;
    } catch (error: any) {
      logger.error('Failed to get subscription recommendations', { error: error.message, userId });
      throw new Error('Failed to get subscription recommendations');
    }
  }

  private getRecommendationReason(plan: Plan & { PlanFeature: (PlanFeature & { Feature: Feature })[] }, propertyCount: number, currentPlan?: Plan): string {
    const propertiesLimit = plan.PlanFeature.find(pf => pf.Feature.code === 'properties_limit');
    
    if (propertiesLimit && propertyCount >= (propertiesLimit.limit || 0) * 0.8) {
      return `You're approaching your property limit. Upgrade to list more properties.`;
    }
    
    if (currentPlan && plan.price > currentPlan.price) {
      return `Get more features and higher limits with ${plan.name}.`;
    }
    
    return `Popular choice for hosts with your property count.`;
  }

  /**
   * Process subscription upgrade
   */
  async processSubscriptionUpgrade(userId: number, newPlanId: number): Promise<any> {
    try {
      const currentSubscription = await prisma.subscription.findFirst({
        where: { user_id: userId },
        include: { Plan: true }
      });

      const newPlan = await prisma.plan.findUnique({
        where: { id: newPlanId }
      });

      if (!newPlan) {
        throw new Error('New plan not found');
      }

      if (!currentSubscription) {
        // Create new subscription
        const subscription = await prisma.subscription.create({
          data: {
            user_id: userId,
            plan_id: newPlanId,
            status: 'pending_payment',
            current_period_start: new Date(),
            current_period_end: this.calculatePeriodEnd(newPlan.interval),
            trial_end: newPlan.trial_days > 0 ? new Date(Date.now() + newPlan.trial_days * 24 * 60 * 60 * 1000) : null
          }
        });

        return {
          subscription,
          isUpgrade: false,
          requiresPayment: newPlan.price > 0,
          amount: newPlan.price
        };
      }

      // Calculate proration for upgrade
      const proration = this.calculateProration(currentSubscription, newPlan);

      // Update existing subscription
      const updatedSubscription = await prisma.subscription.update({
        where: { id: currentSubscription.id },
        data: {
          pending_plan_id: newPlanId,
          status: 'pending_payment'
        }
      });

      return {
        subscription: updatedSubscription,
        isUpgrade: true,
        proration,
        requiresPayment: proration.newAmount > 0,
        amount: proration.newAmount
      };
    } catch (error: any) {
      logger.error('Failed to process subscription upgrade', { error: error.message, userId, newPlanId });
      throw new Error('Failed to process subscription upgrade');
    }
  }

  /**
   * Purchase add-on
   */
  async purchaseAddOn(userId: number, addonId: number): Promise<UserAddOn> {
    try {
      const addon = await prisma.addOn.findUnique({
        where: { id: addonId }
      });

      if (!addon) {
        throw new Error('Add-on not found');
      }

      // Check if user already has this add-on
      const existingUserAddOn = await prisma.userAddOn.findUnique({
        where: {
          user_id_addon_id: {
            user_id: userId,
            addon_id: addonId
          }
        }
      });

      if (existingUserAddOn && existingUserAddOn.status === 'active') {
        throw new Error('Add-on already purchased');
      }

      // Create user add-on
      const userAddOn = await prisma.userAddOn.create({
        data: {
          user_id: userId,
          addon_id: addonId,
          status: 'active',
          expires_at: addon.interval === 'once' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days for recurring
        }
      });

      logger.info('Add-on purchased', { userId, addonId, addonName: addon.name });
      return userAddOn;
    } catch (error: any) {
      logger.error('Failed to purchase add-on', { error: error.message, userId, addonId });
      throw new Error('Failed to purchase add-on');
    }
  }

  /**
   * Get user's add-ons
   */
  async getUserAddOns(userId: number): Promise<UserAddOn[]> {
    try {
      const userAddOns = await prisma.userAddOn.findMany({
        where: { user_id: userId },
        include: { AddOn: true },
        orderBy: { created_at: 'desc' }
      });

      return userAddOns;
    } catch (error: any) {
      logger.error('Failed to get user add-ons', { error: error.message, userId });
      throw new Error('Failed to get user add-ons');
    }
  }

  /**
   * Cancel add-on
   */
  async cancelAddOn(userId: number, addonId: number): Promise<void> {
    try {
      await prisma.userAddOn.updateMany({
        where: {
          user_id: userId,
          addon_id: addonId,
          status: 'active'
        },
        data: {
          status: 'cancelled',
          expires_at: new Date()
        }
      });

      logger.info('Add-on cancelled', { userId, addonId });
    } catch (error: any) {
      logger.error('Failed to cancel add-on', { error: error.message, userId, addonId });
      throw new Error('Failed to cancel add-on');
    }
  }

  /**
   * Get user usage statistics
   */
  async getUserUsage(userId: number): Promise<UsageStats[]> {
    try {
      const subscription = await prisma.subscription.findFirst({
        where: { 
          user_id: userId,
          status: { in: ['active', 'trialing'] }
        },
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
        throw new Error('No active subscription found');
      }

      const usageStats = await Promise.all(
        subscription.Plan.PlanFeature.map(async (planFeature) => {
          const feature = planFeature.Feature;
          let currentUsage = 0;
          let usageDetails: any = {};

          switch (feature.code) {
            case 'properties_limit':
              currentUsage = await prisma.room.count({
                where: { owner_id: userId }
              });
              break;
            case 'bookings_limit':
              currentUsage = await prisma.booking.count({
                where: { user_id: userId }
              });
              break;
            case 'team_members_limit':
              currentUsage = await prisma.user.count({
                where: { 
                  team_owner_id: userId,
                  role: 'HOST'
                }
              });
              break;
          }

          return {
            feature: {
              id: feature.id,
              code: feature.code,
              name: feature.name,
              description: feature.description
            },
            limit: planFeature.limit,
            currentUsage,
            usagePercentage: planFeature.limit ? (currentUsage / planFeature.limit) * 100 : 0,
            isNearLimit: planFeature.limit ? currentUsage >= planFeature.limit * 0.8 : false,
            usageDetails
          };
        })
      );

      return usageStats;
    } catch (error: any) {
      logger.error('Failed to get user usage', { error: error.message, userId });
      throw new Error('Failed to get user usage');
    }
  }

  /**
   * Calculate usage ratio for a feature
   */
  private calculateUsageRatio(currentUsage: number, limit: number | null): number {
    if (!limit) return 0;
    return currentUsage / limit;
  }

  /**
   * Check if user can downgrade to a plan
   */
  private canDowngrade(currentUsage: UsageStats[], newPlan: Plan & { PlanFeature: (PlanFeature & { Feature: Feature })[] }): boolean {
    return newPlan.PlanFeature.every(planFeature => {
      const usage = currentUsage.find(u => u.feature.code === planFeature.Feature.code);
      return !usage || (planFeature.limit && usage.currentUsage <= planFeature.limit);
    });
  }

  /**
   * Validate subscription change
   */
  private validateSubscriptionChange(currentSubscription: Subscription, newPlan: Plan): void {
    if (currentSubscription.plan_id === newPlan.id) {
      throw new Error('Already subscribed to this plan');
    }
  }

  /**
   * Calculate proration for plan changes
   */
  private calculateProration(currentSubscription: Subscription & { Plan: Plan }, newPlan: Plan): ProrationCalculation {
    const now = new Date();
    const periodEnd = new Date(currentSubscription.current_period_end);
    const totalDays = Math.ceil((periodEnd.getTime() - new Date(currentSubscription.current_period_start).getTime()) / (1000 * 60 * 60 * 24));
    const remainingDays = Math.ceil((periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const currentPlanPrice = currentSubscription.Plan.price || 0;
    const newPlanPrice = newPlan.price || 0;

    const dailyCurrentPrice = currentPlanPrice / totalDays;
    const dailyNewPrice = newPlanPrice / totalDays;

    const refundAmount = dailyCurrentPrice * remainingDays;
    const newAmount = dailyNewPrice * remainingDays;
    const prorationAmount = newAmount - refundAmount;

    return {
      currentPlanPrice,
      newPlanPrice,
      remainingDays,
      prorationAmount,
      newAmount
    };
  }

  /**
   * Complete subscription upgrade after payment
   */
  async completeSubscriptionUpgrade(userId: number, newPlanId: number): Promise<Subscription> {
    try {
      const subscription = await prisma.subscription.findFirst({
        where: { user_id: userId }
      });

      if (!subscription) {
        throw new Error('Subscription not found');
      }

      const updatedSubscription = await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          plan_id: newPlanId,
          pending_plan_id: null,
          status: 'active',
          current_period_start: new Date(),
          current_period_end: this.calculatePeriodEnd('monthly'), // Default to monthly
          updated_at: new Date()
        }
      });

      logger.info('Subscription upgrade completed', { userId, newPlanId });
      return updatedSubscription;
    } catch (error: any) {
      logger.error('Failed to complete subscription upgrade', { error: error.message, userId, newPlanId });
      throw new Error('Failed to complete subscription upgrade');
    }
  }

  /**
   * Calculate period end based on interval
   */
  private calculatePeriodEnd(interval: string): Date {
    const now = new Date();
    const periodEnd = new Date(now);
    
    switch (interval) {
      case 'monthly':
        periodEnd.setMonth(periodEnd.getMonth() + 1);
        break;
      case 'yearly':
        periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        break;
      default:
        periodEnd.setMonth(periodEnd.getMonth() + 1);
    }
    
    return periodEnd;
  }
}

export default EnhancedSubscriptionService;
