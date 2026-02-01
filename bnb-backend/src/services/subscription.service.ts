import prisma from '../config/db';
import logger from '../utils/logger';

export class SubscriptionService {
  /**
   * Checks if a user has access to a specific feature based on their current active subscription.
   */
  static async checkFeatureAccess(userId: number, featureCode: string): Promise<boolean> {
    try {
      const activeSubscription = await prisma.subscription.findFirst({
        where: {
          user_id: userId,
          status: 'active',
          current_period_end: { gte: new Date() }
        },
        include: {
          plan: {
            include: {
              features: {
                include: {
                  feature: true
                }
              }
            }
          }
        }
      });

      if (!activeSubscription) {
        // Fallback to "Free" or "Starter" defaults if no subscription exists
        // This logic assumes we auto-create free subscriptions or handle them as 'null'
        return this.checkDefaultAccess(userId, featureCode);
      }

      return activeSubscription.plan.features.some(f => f.feature.code === featureCode);
    } catch (error: any) {
      logger.error(`Feature access check failed: ${error.message}`);
      return false;
    }
  }

  private static async checkDefaultAccess(userId: number, featureCode: string): Promise<boolean> {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return false;

      const defaultPlanName = user.role === 'admin' ? 'Starter' : 'Free';
      const defaultPlan = await prisma.plan.findFirst({
          where: { name: defaultPlanName, is_active: true },
          include: { features: { include: { feature: true } } }
      });

      return defaultPlan?.features.some(f => f.feature.code === featureCode) || false;
  }

  /**
   * Gets current user subscription details with full feature map.
   */
  static async getUserSubscription(userId: number) {
    const sub = await prisma.subscription.findFirst({
      where: { user_id: userId, status: 'active' },
      include: {
        plan: {
          include: {
            features: { include: { feature: true } }
          }
        }
      }
    });

    if (!sub) {
        // Return default plan details
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const defaultPlanName = user?.role === 'admin' ? 'Starter' : 'Free';
        const plan = await prisma.plan.findFirst({
            where: { name: defaultPlanName },
            include: { features: { include: { feature: true } } }
        });
        return { plan, status: 'none', is_default: true };
    }

    return sub;
  }

  static async getAvailablePlans(type: 'CLIENT' | 'ADMIN') {
      return prisma.plan.findMany({
          where: { type, is_active: true },
          include: { features: { include: { feature: true } } }
      });
  }

  /**
   * Processes a plan upgrade/purchase.
   */
  static async subscribe(userId: number, planId: number) {
      const plan = await prisma.plan.findUnique({ where: { id: planId } });
      if (!plan) throw new Error('Plan not found');

      // In a real app, this would integrate with a payment provider (Stripe/MPESA)
      // Here we simulate successful payment and activation

      const expiration = new Date();
      if (plan.interval === 'monthly') expiration.setMonth(expiration.getMonth() + 1);
      else expiration.setFullYear(expiration.getFullYear() + 1);

      return prisma.subscription.upsert({
          where: { id: (await prisma.subscription.findFirst({ where: { user_id: userId } }))?.id || 0 },
          update: {
              plan_id: planId,
              status: 'active',
              current_period_start: new Date(),
              current_period_end: expiration
          },
          create: {
              user_id: userId,
              plan_id: planId,
              status: 'active',
              current_period_start: new Date(),
              current_period_end: expiration
          }
      });
  }
}
