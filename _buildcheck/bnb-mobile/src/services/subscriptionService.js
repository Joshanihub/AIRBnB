import { subscriptionsAPI } from './api';

export const subscriptionService = {
  // Get available subscription plans
  getPlans: async () => {
    try {
      const response = await subscriptionsAPI.getPlans();
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get user's current subscription
  getCurrentPlan: async (token) => {
    try {
      const response = await subscriptionsAPI.getCurrentPlan(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Subscribe to a plan
  subscribe: async (planId, token) => {
    try {
      const response = await subscriptionsAPI.subscribe(planId, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Upgrade subscription
  upgradeSubscription: async (planId, token) => {
    try {
      const response = await subscriptionsAPI.upgrade(planId, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Downgrade subscription
  downgradeSubscription: async (planId, token) => {
    try {
      const response = await subscriptionsAPI.downgrade(planId, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get available upgrades
  getAvailableUpgrades: async (token) => {
    try {
      const response = await subscriptionsAPI.getUpgrades(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get available downgrades
  getAvailableDowngrades: async (token) => {
    try {
      const response = await subscriptionsAPI.getDowngrades(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Cancel subscription
  cancelSubscription: async (token) => {
    try {
      const response = await subscriptionsAPI.cancel(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Resume subscription
  resumeSubscription: async (token) => {
    try {
      const response = await subscriptionsAPI.resume(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get subscription history
  getSubscriptionHistory: async (token) => {
    try {
      const response = await subscriptionsAPI.getHistory(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get usage statistics
  getUsage: async (token) => {
    try {
      const response = await subscriptionsAPI.getUsage(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Check if user can access feature based on subscription
  canAccessFeature: (userSubscription, feature) => {
    if (!userSubscription) return false;
    
    const planFeatures = {
      starter: ['basic_search', 'profile_management', 'booking_history'],
      professional: ['basic_search', 'profile_management', 'booking_history', 'advanced_search', 'save_properties', 'messaging'],
      enterprise: ['basic_search', 'profile_management', 'booking_history', 'advanced_search', 'save_properties', 'messaging', 'analytics', 'bulk_operations', 'api_access']
    };

    return planFeatures[userSubscription.plan]?.includes(feature) || false;
  },

  // Check if user has reached usage limits
  hasReachedLimit: (userSubscription, usage, resourceType) => {
    if (!userSubscription) return true;
    
    const limits = {
      starter: { properties: 1, bookings: 10, team_members: 1 },
      professional: { properties: 5, bookings: 100, team_members: 5 },
      enterprise: { properties: -1, bookings: -1, team_members: -1 } // -1 means unlimited
    };

    const limit = limits[userSubscription.plan]?.[resourceType];
    if (limit === -1) return false; // Unlimited
    
    const currentUsage = usage[resourceType] || 0;
    return currentUsage >= limit;
  },

  // Get subscription status
  getStatus: (userSubscription) => {
    if (!userSubscription) return 'inactive';
    
    const now = new Date();
    const endDate = new Date(userSubscription.end_date);
    
    if (userSubscription.status === 'cancelled' && endDate < now) {
      return 'expired';
    }
    
    if (userSubscription.status === 'active' && endDate >= now) {
      return 'active';
    }
    
    return userSubscription.status;
  }
};
