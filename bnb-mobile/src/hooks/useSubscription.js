import { useState, useEffect, useCallback } from 'react';
import { subscriptionsAPI } from '../services/api';
import { useAuth } from './useAuth';

export const useSubscription = () => {
  const { token, user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [plansRes, subRes, usageRes] = await Promise.all([
        subscriptionsAPI.getPlans(),
        subscriptionsAPI.getCurrentPlan(token),
        subscriptionsAPI.getUsage(token),
      ]);
      setPlans(plansRes.data || []);
      setSubscription(subRes.data || null);
      setUsage(usageRes.data || null);
    } catch (error) {
      console.error("Failed to fetch subscription data:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const subscribe = async (planId) => {
    if (!token) throw new Error("Authentication required.");
    const res = await subscriptionsAPI.subscribe(planId, token);
    await fetchData(); // Refresh data after action
    return res.data;
  };

  const cancelSubscription = async () => {
    if (!token) throw new Error("Authentication required.");
    const res = await subscriptionsAPI.cancel(token);
    await fetchData(); // Refresh data after action
    return res.data;
  };

  const upgradeSubscription = async (planId) => {
    if (!token) throw new Error("Authentication required.");
    const res = await subscriptionsAPI.upgrade(planId, token);
    await fetchData();
    return res.data;
  };

  const downgradeSubscription = async (planId) => {
    if (!token) throw new Error("Authentication required.");
    const res = await subscriptionsAPI.downgrade(planId, token);
    await fetchData();
    return res.data;
  };

  const getAvailableUpgrades = async () => {
    if (!token) return [];
    const res = await subscriptionsAPI.getUpgrades(token);
    return res.data?.availableUpgrades || res.data || [];
  };

  const getAvailableDowngrades = async () => {
    if (!token) return [];
    const res = await subscriptionsAPI.getDowngrades(token);
    return res.data?.availableDowngrades || res.data || [];
  };

  const hasReachedLimit = useCallback((featureCode) => {
    if (!usage || !subscription) return false;
    const planFeature = plans
      .find(p => p.id === subscription.plan_id)?.features
      .find(f => f.feature.code === featureCode);

    if (!planFeature) return true; // Deny if feature not in plan

    const limit = planFeature.limit;
    const currentUsage = usage[featureCode] || 0;

    return limit !== null && currentUsage >= limit;
  }, [usage, subscription, plans]);

  const canAccessFeature = useCallback((featureCode) => {
    if (!subscription) return false;
    return plans
      .find(p => p.id === subscription.plan_id)?.features
      .some(f => f.feature.code === featureCode);
  }, [subscription, plans]);

  const getStatus = () => {
    if (!subscription) return "No Subscription";
    if (subscription.cancel_at_period_end) return `Cancels on ${new Date(subscription.current_period_end).toLocaleDateString()}`;
    return subscription.status;
  }

  const getCurrentPlan = () => {
     if (!subscription) return null;
     return plans.find(p => p.id === subscription.plan_id)
  }

  return {
    plans,
    subscription,
    usage,
    loading,
    subscribe,
    cancelSubscription,
    upgradeSubscription,
    downgradeSubscription,
    getAvailableUpgrades,
    getAvailableDowngrades,
    hasReachedLimit,
    canAccessFeature,
    getStatus,
    getCurrentPlan,
    refresh: fetchData,
  };
};
