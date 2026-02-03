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
  const [isFetching, setIsFetching] = useState(false);

  const fetchSubscription = useCallback(async () => {
    if (!token || isFetching) {
        if (!token) {
            setSubscription(null);
            setIsLoading(false);
        }
        return;
    }
    
    setIsFetching(true);
    try {
      const res = await api.get('/subscriptions/me');
      setSubscription(res.data);
    } catch (err) {
      console.error('Failed to fetch subscription', err);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const hasFeature = (featureCode: string) => {
    if (!subscription || !subscription.plan || !subscription.plan.features) return false;
    return subscription.plan.features.some(f => f.feature && f.feature.code === featureCode);
  };

  return {
    subscription,
    isLoading,
    hasFeature,
    refreshSubscription: fetchSubscription
  };
};
