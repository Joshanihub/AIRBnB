import { useState, useEffect, useContext } from 'react';
import { subscriptionService } from '../services/subscriptionService';
import { useAuth } from './useAuth';

export const useSubscription = () => {
  const { token } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadSubscriptionData();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadSubscriptionData = async () => {
    try {
      const [subscriptionRes, plansRes, usageRes] = await Promise.all([
        subscriptionService.getCurrentPlan(token),
        subscriptionService.getPlans(),
        subscriptionService.getUsage(token)
      ]);

      setSubscription(subscriptionRes);
      setPlans(plansRes);
      setUsage(usageRes);
    } catch (error) {
      console.error('Error loading subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const canAccessFeature = (feature) => {
    return subscriptionService.canAccessFeature(subscription, feature);
  };

  const hasReachedLimit = (resourceType) => {
    return subscriptionService.hasReachedLimit(subscription, usage, resourceType);
  };

  const subscribe = async (planId) => {
    try {
      const result = await subscriptionService.subscribe(planId, token);
      await loadSubscriptionData(); // Refresh subscription data
      return result;
    } catch (error) {
      throw error;
    }
  };

  const cancelSubscription = async () => {
    try {
      const result = await subscriptionService.cancelSubscription(token);
      await loadSubscriptionData(); // Refresh subscription data
      return result;
    } catch (error) {
      throw error;
    }
  };

  const getStatus = () => {
    return subscriptionService.getStatus(subscription);
  };

  const getCurrentPlan = () => {
    return plans.find(plan => plan.id === subscription?.plan_id) || null;
  };

  return {
    subscription,
    plans,
    usage,
    loading,
    canAccessFeature,
    hasReachedLimit,
    subscribe,
    cancelSubscription,
    getStatus,
    getCurrentPlan,
    refreshData: loadSubscriptionData
  };
};
