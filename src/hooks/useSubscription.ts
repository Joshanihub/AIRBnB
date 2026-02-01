import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import { useAuth } from './useAuth';

export interface Feature {
  id: number;
  code: string;
  name: string;
  category: string;
}

export interface Plan {
  id: number;
  name: string;
  type: 'CLIENT' | 'ADMIN';
  price: number;
  currency: string;
  interval: string;
  features: { feature: Feature }[];
}

export interface Subscription {
  id: number;
  status: string;
  current_period_end: string;
  plan: Plan;
  is_default?: boolean;
}

export const useSubscription = () => {
  const { user, token } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubscription = useCallback(async () => {
    if (!token) {
        setSubscription(null);
        setIsLoading(false);
        return;
    }
    try {
      const res = await api.get('/subscriptions/me');
      setSubscription(res.data);
    } catch (err) {
      console.error('Failed to fetch subscription', err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const hasFeature = (featureCode: string) => {
    if (!subscription) return false;
    return subscription.plan.features.some(f => f.feature.code === featureCode);
  };

  return {
    subscription,
    isLoading,
    hasFeature,
    refreshSubscription: fetchSubscription
  };
};
