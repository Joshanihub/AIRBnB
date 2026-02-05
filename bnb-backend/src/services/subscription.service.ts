import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export class SubscriptionService {
  /**
   * Checks if a user has access to a specific feature.
   */
  static async checkFeatureAccess(userId: number, featureCode: string): Promise<boolean> {
    try {
      const activeSubscription = await this.getActiveSubscription(userId);

      if (!activeSubscription) {
        return this.checkDefaultAccess(userId, featureCode);
      }

      const featureEntry = activeSubscription.plan.features.find(f => f.feature.code === featureCode);
      if (!featureEntry) return false;

      // Check for usage limits
      if (featureEntry.limit !== null) {
          const currentUsage = await this.getFeatureUsage(userId, featureEntry.feature.id, activeSubscription.current_period_start, activeSubscription.current_period_end);
          if (currentUsage >= featureEntry.limit) {
              logger.warn(`User ${userId} reached limit for feature ${featureCode}`);
              return false;
          }
      }

      return true;
    } catch (error: any) {
      logger.error(`Feature access check failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Increments usage for a specific feature.
   */
  static async recordFeatureUsage(userId: number, featureCode: string) {
      try {
          const sub = await this.getActiveSubscription(userId);
          const feature = await prisma.feature.findUnique({ where: { code: featureCode } });

          if (!sub || !feature) return;

          await prisma.usageRecord.upsert({
              where: {
                  user_id_feature_id_period_start: {
                      user_id: userId,
                      feature_id: feature.id,
                      period_start: sub.current_period_start
                  }
              },
              update: { count: { increment: 1 } },
              create: {
                  user_id: userId,
                  feature_id: feature.id,
                  period_start: sub.current_period_start,
                  period_end: sub.current_period_end,
                  count: 1
              }
          });
      } catch (error: any) {
          logger.error(`Usage recording failed: ${error.message}`);
      }
  }

  private static async getActiveSubscription(userId: number) {
      return prisma.subscription.findFirst({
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
  }

  private static async getFeatureUsage(userId: number, featureId: number, start: Date, end: Date) {
      const record = await prisma.usageRecord.findFirst({
          where: {
              user_id: userId,
              feature_id: featureId,
              period_start: start
          }
      });
      return record?.count || 0;
  }

  private static async checkDefaultAccess(userId: number, featureCode: string): Promise<boolean> {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return false;

      const defaultPlanName = (user.role as any) === 'super_admin' ? 'Starter' : 'Free';
      const defaultPlan = await prisma.plan.findFirst({
          where: { name: defaultPlanName, is_active: true },
          include: { features: { include: { feature: true } } }
      });

      return defaultPlan?.features.some(f => f.feature.code === featureCode) || false;
  }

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
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const defaultPlanName = (user?.role as any) === 'super_admin' ? 'Starter' : 'Free';
        const plan = await prisma.plan.findFirst({
            where: { name: defaultPlanName },
            include: { features: { include: { feature: true } } }
        });
        return { plan, status: 'none', is_default: true, current_period_end: new Date(Date.now() + 365*24*60*60*1000) };
    }

    return sub;
  }

  static async getAvailablePlans(type: 'CLIENT' | 'ADMIN') {
      return prisma.plan.findMany({
          where: { type: 'HOST' as any, is_active: true },
          include: { features: { include: { feature: true } } }
      });
  }

  static async subscribe(userId: number, planId: number) {
      const plan = await prisma.plan.findUnique({ where: { id: planId } });
      if (!plan) throw new Error('Plan not found');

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
