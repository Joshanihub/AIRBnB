import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import { useAuth } from './useUnifiedAuth';

export interface Feature {
  id: number;
  code: string;
  name: string;
  description: string;
  category: string;
}

export interface PlanFeature {
  Feature: Feature;
  limit: number | null;
}

export interface Plan {
  id: number;
  name: string;
  type: string;
  price: number;
  currency: string;
  interval: string;
  description?: string;
  PlanFeature: PlanFeature[];
  trial_days: number;
}

export interface Subscription {
  id: number;
  status: string;
  current_period_start: string;
  current_period_end: string;
  trial_end?: string | null;
  cancel_at_period_end: boolean;
  Plan: Plan;
  pending_plan_id?: number | null;
  usage?: { listings: number };
}

export const useSubscription = () => {
  const { user, token } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubscription = useCallback(async () => {
    if (!user || !token) {
      setIsLoading(false);
      setSubscription(null);
      return;
    }

    try {
      const { data } = await api.get('/subscriptions/me');
      setSubscription(data);
    } catch (err: any) {
      if (err.response?.status !== 404) {
        console.error('Failed to fetch subscription', err);
      }
      // 404 is expected for users without subscription
      setSubscription(null);
    } finally {
      setIsLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const hasFeature = (featureCode: string): boolean => {
    if (!subscription?.Plan?.PlanFeature) return false;
    return subscription.Plan.PlanFeature.some(pf => pf.Feature.code === featureCode);
  };

  return {
    subscription,
    isLoading,
    hasFeature,
    refreshSubscription: fetchSubscription,
  };
};
