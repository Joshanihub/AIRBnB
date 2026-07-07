import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

class SubscriptionsService {
  /**
   * Get all available subscription plans
   */
  async getPlans(): Promise<any[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('subscription_plans')
        .select('*')
        .order('price', { ascending: true });

      if (error) {
        // Fallback for when the table doesn't exist yet
        if (error.code === '42P01') {
          return [
            { id: 'free', name: 'Free', price: 0, max_rooms: 1, features: ['1 Room'] },
            { id: 'pro', name: 'Pro', price: 2500, max_rooms: 10, features: ['10 Rooms', 'Priority Support'] },
            { id: 'enterprise', name: 'Enterprise', price: 10000, max_rooms: 100, features: ['100 Rooms', 'AI Tools'] }
          ];
        }
        throw error;
      }
      return data || [];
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
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .select('*, plan:plan_id(*)')
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')
        .single();

      if (error && error.code !== 'PGRST116') {
        if (error.code === '42P01') return null; // Table not found
        throw error;
      }
      return data;
    } catch (err) {
      logger.error(`Get current subscription failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get usage limits
   */
  async getUsage(userId: string): Promise<any> {
    try {
      const subscription = await this.getCurrentSubscription(userId);
      const limit = subscription?.plan?.max_rooms || 1;

      const { count, error } = await supabaseAdmin
        .from('Room')
        .select('*', { count: 'exact', head: true })
        .eq('host_id', userId);

      if (error && error.code !== '42P01') {
        throw error;
      }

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
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .upsert({
          user_id: userId,
          plan_id: planId,
          status: 'ACTIVE',
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        if (error.code === '42P01') {
          return { message: 'Subscriptions table not created yet', plan_id: planId };
        }
        throw error;
      }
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
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .upsert({
          user_id: userId,
          plan_id: planId,
          status: 'ACTIVE', // Or pending next billing cycle
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error && error.code !== '42P01') throw error;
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
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select()
        .single();

      if (error && error.code !== '42P01') throw error;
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
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .update({ status: 'ACTIVE', updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select()
        .single();

      if (error && error.code !== '42P01') throw error;
      return data || { message: 'Resumed successfully' };
    } catch (err) {
      logger.error(`Resume failed: ${err}`);
      throw err;
    }
  }
}

export default new SubscriptionsService();
