import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

class SubscriptionsService {
  /**
   * Get all available subscription plans
   */
  async getPlans(): Promise<any[]> {
    try {
      // For now return hardcoded plans - can be extended to use a DB table
      return [
        { id: 'free', name: 'Free', price: 0, max_rooms: 1, features: ['1 Room'] },
        { id: 'pro', name: 'Pro', price: 2500, max_rooms: 10, features: ['10 Rooms', 'Priority Support'] },
        { id: 'enterprise', name: 'Enterprise', price: 10000, max_rooms: 100, features: ['100 Rooms', 'AI Tools'] }
      ];
    } catch (err) {
      logger.error(`Get plans failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get current user's subscription
   */
  async getCurrentSubscription(userId: string): Promise<any> {
    try {
      const data = await prisma.subscription.findUnique({
        where: {
          userId,
          status: 'ACTIVE'
        }
      });

      return data;
    } catch (err) {
      logger.error(`Get current subscription failed: ${err}`);
      return null;
    }
  }

  /**
   * Get usage limits
   */
  async getUsage(userId: string): Promise<any> {
    try {
      const subscription = await this.getCurrentSubscription(userId);

      // Map planId to limits (hardcoded for now)
      const planLimits: Record<string, number> = {
        'free': 1,
        'pro': 10,
        'enterprise': 100
      };

      const limit = subscription?.planId ? planLimits[subscription.planId] || 1 : 1;

      const count = await prisma.room.count({
        where: { hostId: userId }
      });

      return {
        used: count || 0,
        limit,
        percentage: limit > 0 ? ((count || 0) / limit) * 100 : 0
      };
    } catch (err) {
      logger.error(`Get usage failed: ${err}`);
      throw err;
    }
  }

  /**
   * Upgrade subscription
   */
  async upgrade(userId: string, planId: string): Promise<any> {
    try {
      // In a real M-Pesa flow, this would trigger STK Push
      // For now, we do a direct ledger update
      const data = await prisma.subscription.upsert({
        where: { userId },
        update: {
          plan: planId as any,
          status: 'ACTIVE',
          updatedAt: new Date()
        },
        create: {
          userId,
          plan: planId as any,
          status: 'ACTIVE',
          startDate: new Date()
        }
      });

      return data;
    } catch (err) {
      logger.error(`Upgrade failed: ${err}`);
      throw err;
    }
  }

  /**
   * Downgrade subscription
   */
  async downgrade(userId: string, planId: string): Promise<any> {
    try {
      const data = await prisma.subscription.upsert({
        where: { userId },
        update: {
          plan: planId as any,
          status: 'ACTIVE', // Or pending next billing cycle
          updatedAt: new Date()
        },
        create: {
          userId,
          plan: planId as any,
          status: 'ACTIVE',
          startDate: new Date()
        }
      });

      return data || { message: 'Downgraded successfully', plan_id: planId };
    } catch (err) {
      logger.error(`Downgrade failed: ${err}`);
      throw err;
    }
  }

  /**
   * Cancel subscription
   */
  async cancel(userId: string): Promise<any> {
    try {
      const data = await prisma.subscription.update({
        where: { userId },
        data: {
          status: 'CANCELLED',
          updatedAt: new Date()
        }
      });

      return data || { message: 'Cancelled successfully' };
    } catch (err) {
      logger.error(`Cancel failed: ${err}`);
      throw err;
    }
  }

  /**
   * Resume subscription
   */
  async resume(userId: string): Promise<any> {
    try {
      const data = await prisma.subscription.update({
        where: { userId },
        data: {
          status: 'ACTIVE',
          updatedAt: new Date()
        }
      });

      return data || { message: 'Resumed successfully' };
    } catch (err) {
      logger.error(`Resume failed: ${err}`);
      throw err;
    }
  }
}

export default new SubscriptionsService();
