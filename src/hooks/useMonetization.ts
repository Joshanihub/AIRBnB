"use client";

import { useState, useEffect, useCallback } from 'react';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  currency: string;
  features: {
    maxProperties: number;
    maxBookings: number;
    apiCalls: number;
    teamMembers: number;
    advancedAnalytics: boolean;
    aiFeatures: boolean;
    prioritySupport: boolean;
    customBranding: boolean;
    whiteLabel: boolean;
    dedicatedSupport: boolean;
  };
  popular?: boolean;
  recommended?: boolean;
  trialDays?: number;
  discount?: {
    percentage: number;
    code?: string;
    validUntil?: Date;
  };
}

interface RevenueMetrics {
  totalRevenue: number;
  monthlyRevenue: number;
  revenueByPlan: Record<string, number>;
  revenueBySource: {
    subscriptions: number;
    bookings: number;
    commissions: number;
    addOns: number;
  };
  revenueGrowth: {
    monthly: number;
    yearly: number;
  };
  churnRate: number;
  customerLifetimeValue: number;
  averageRevenuePerUser: number;
}

interface GrowthMetric {
  metric: string;
  value: number;
  previousValue: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  period: string;
}

interface ReferralProgram {
  id: string;
  name: string;
  commissionRate: number;
  commissionType: 'percentage' | 'fixed';
  payoutMethod: 'bank' | 'paypal' | 'crypto';
  minimumPayout: number;
  trackingDays: number;
  cookieDuration: number;
  tiers: {
    tier: string;
    minReferrals: number;
    maxReferrals: number;
    bonus: number;
  }[];
}

interface AffiliateSettings {
  enabled: boolean;
  commissionRate: number;
  cookieDuration: number;
  trackingPixel: string;
  conversionTracking: boolean;
  payoutSchedule: 'weekly' | 'monthly' | 'biweekly';
  minimumPayout: number;
}

const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    billingCycle: 'monthly',
    currency: 'USD',
    features: {
      maxProperties: 1,
      maxBookings: 10,
      apiCalls: 1000,
      teamMembers: 1,
      advancedAnalytics: false,
      aiFeatures: false,
      prioritySupport: false,
      customBranding: false,
      whiteLabel: false,
      dedicatedSupport: false
    },
    popular: true,
    recommended: true
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 29,
    billingCycle: 'monthly',
    currency: 'USD',
    features: {
      maxProperties: 5,
      maxBookings: 100,
      apiCalls: 10000,
      teamMembers: 5,
      advancedAnalytics: true,
      aiFeatures: true,
      prioritySupport: true,
      customBranding: false,
      whiteLabel: false,
      dedicatedSupport: false
    },
    popular: true,
    discount: {
      percentage: 20,
      code: 'PROFESSIONAL20',
      validUntil: new Date('2024-12-31')
    }
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    billingCycle: 'monthly',
    currency: 'USD',
    features: {
      maxProperties: -1, // unlimited
      maxBookings: -1, // unlimited
      apiCalls: 100000,
      teamMembers: -1, // unlimited
      advancedAnalytics: true,
      aiFeatures: true,
      prioritySupport: true,
      customBranding: true,
      whiteLabel: true,
      dedicatedSupport: true
    },
    recommended: false,
    discount: {
      percentage: 15,
      code: 'ENTERPRISE15',
      validUntil: new Date('2024-11-30')
    }
  },
  {
    id: 'custom',
    name: 'Custom',
    price: 199,
    billingCycle: 'monthly',
    currency: 'USD',
    features: {
      maxProperties: -1,
      maxBookings: -1,
      apiCalls: -1,
      teamMembers: -1,
      advancedAnalytics: true,
      aiFeatures: true,
      prioritySupport: true,
      customBranding: true,
      whiteLabel: true,
      dedicatedSupport: true
    },
    recommended: false
  }
];

const referralProgram: ReferralProgram = {
  id: 'mira_referral',
  name: 'Mira Referral Program',
  commissionRate: 15,
  commissionType: 'percentage',
  payoutMethod: 'paypal',
  minimumPayout: 50,
  trackingDays: 90,
  cookieDuration: 30,
  tiers: [
    {
      tier: 'Bronze',
      minReferrals: 1,
      maxReferrals: 10,
      bonus: 0
    },
    {
      tier: 'Silver',
      minReferrals: 11,
      maxReferrals: 25,
      bonus: 50
    },
    {
      tier: 'Gold',
      minReferrals: 26,
      maxReferrals: 50,
      bonus: 100
    },
    {
      tier: 'Platinum',
      minReferrals: 51,
      maxReferrals: -1,
      bonus: 250
    }
  ]
};

export const useMonetization = () => {
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>(subscriptionPlans[0]);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [revenueMetrics, setRevenueMetrics] = useState<RevenueMetrics>({
    totalRevenue: 0,
    monthlyRevenue: 0,
    revenueByPlan: {},
    revenueBySource: {
      subscriptions: 0,
      bookings: 0,
      commissions: 0,
      addOns: 0
    },
    revenueGrowth: {
      monthly: 0,
      yearly: 0
    },
    churnRate: 0,
    customerLifetimeValue: 0,
    averageRevenuePerUser: 0
  });

  const [growthMetrics, setGrowthMetrics] = useState<GrowthMetric[]>([]);
  const [referralStats, setReferralStats] = useState({
    totalReferrals: 0,
    activeReferrals: 0,
    totalEarnings: 0,
    pendingPayouts: 0
  });

  const [affiliateSettings, setAffiliateSettings] = useState<AffiliateSettings>({
    enabled: false,
    commissionRate: 10,
    cookieDuration: 30,
    trackingPixel: '',
    conversionTracking: true,
    payoutSchedule: 'monthly',
    minimumPayout: 100
  });

  // Calculate yearly price
  const getYearlyPrice = useCallback((plan: SubscriptionPlan): number => {
    return plan.price * 12 * 0.8; // 20% discount for yearly
  }, []);

  // Calculate monthly equivalent for yearly price
  const getMonthlyEquivalent = useCallback((plan: SubscriptionPlan): number => {
    return getYearlyPrice(plan) / 12;
  }, [getYearlyPrice]);

  // Calculate plan savings
  const calculateSavings = useCallback((plan: SubscriptionPlan): number => {
    const monthlyPrice = billingCycle === 'yearly' ? getMonthlyEquivalent(plan) : plan.price;
    const monthlyEquivalent = billingCycle === 'yearly' ? getMonthlyEquivalent(currentPlan) : currentPlan.price;
    return monthlyEquivalent - monthlyPrice;
  }, [billingCycle, currentPlan, getMonthlyEquivalent]);

  // Upgrade plan
  const upgradePlan = useCallback((planId: string) => {
    const plan = subscriptionPlans.find(p => p.id === planId);
    if (plan) {
      setCurrentPlan(plan);
      // In real app, this would call subscription API
      console.log('Upgrading to plan:', plan.name);
    }
  }, []);

  // Downgrade plan
  const downgradePlan = useCallback((planId: string) => {
    const plan = subscriptionPlans.find(p => p.id === planId);
    if (plan) {
      setCurrentPlan(plan);
      // In real app, this would call subscription API
      console.log('Downgrading to plan:', plan.name);
    }
  }, []);

  // Cancel subscription
  const cancelSubscription = useCallback(() => {
    // In real app, this would call subscription API
    console.log('Cancelling subscription');
    setCurrentPlan(subscriptionPlans[0]); // Move to free plan
  }, []);

  // Generate referral link
  const generateReferralLink = useCallback((userId: string): string => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/referral?ref=${userId}`;
  }, []);

  // Track referral conversion
  const trackReferralConversion = useCallback((referralCode: string, conversionValue: number) => {
    // In real app, this would call analytics API
    console.log('Tracking referral conversion:', { referralCode, conversionValue });
    
    // Update referral stats
    setReferralStats(prev => ({
      ...prev,
      totalReferrals: prev.totalReferrals + 1,
      totalEarnings: prev.totalEarnings + (conversionValue * referralProgram.commissionRate / 100)
    }));
  }, []);

  // Calculate revenue metrics
  const calculateRevenueMetrics = useCallback(() => {
    // Mock calculation - in real app, this would come from analytics API
    const mockMetrics: RevenueMetrics = {
      totalRevenue: 245678,
      monthlyRevenue: 45678,
      revenueByPlan: {
        starter: 5000,
        professional: 15000,
        enterprise: 25678
      },
      revenueBySource: {
        subscriptions: 35000,
        bookings: 8000,
        commissions: 2000,
        addOns: 678
      },
      revenueGrowth: {
        monthly: 12.5,
        yearly: 15.2
      },
      churnRate: 3.2,
      customerLifetimeValue: 1250,
      averageRevenuePerUser: 89
    };
    
    setRevenueMetrics(mockMetrics);
  }, []);

  // Calculate growth metrics
  const calculateGrowthMetrics = useCallback(() => {
    const mockGrowth: GrowthMetric[] = [
      {
        metric: 'Active Users',
        value: 15420,
        previousValue: 14200,
        change: 1220,
        changePercent: 8.6,
        trend: 'up',
        period: 'Last 30 days'
      },
      {
        metric: 'New Properties',
        value: 342,
        previousValue: 298,
        change: 44,
        changePercent: 14.8,
        trend: 'up',
        period: 'Last 30 days'
      },
      {
        metric: 'Total Bookings',
        value: 12890,
        previousValue: 11500,
        change: 1390,
        changePercent: 12.1,
        trend: 'up',
        period: 'Last 30 days'
      },
      {
        metric: 'Conversion Rate',
        value: 3.2,
        previousValue: 3.5,
        change: -0.3,
        changePercent: -8.6,
        trend: 'down',
        period: 'Last 30 days'
      },
      {
        metric: 'Revenue Growth',
        value: 15.2,
        previousValue: 12.8,
        change: 2.4,
        changePercent: 18.8,
        trend: 'up',
        period: 'Last 30 days'
      }
    ];
    
    setGrowthMetrics(mockGrowth);
  }, []);

  // Update affiliate settings
  const updateAffiliateSettings = useCallback((newSettings: Partial<AffiliateSettings>) => {
    const updated = { ...affiliateSettings, ...newSettings };
    setAffiliateSettings(updated);
    localStorage.setItem('affiliate_settings', JSON.stringify(updated));
  }, [affiliateSettings]);

  // Get feature comparison
  const getFeatureComparison = useCallback(() => {
    return subscriptionPlans.map(plan => ({
      plan: plan.name,
      features: Object.entries(plan.features).map(([key, value]) => ({
        feature: key.replace(/([A-Z])/g, ' $1'),
        value: typeof value === 'boolean' ? (value ? '✅' : '❌') : 
                value === -1 ? '✅' : value.toString(),
        included: value !== 0
      }))
    }));
  }, []);

  // Calculate upgrade price
  const getUpgradePrice = useCallback((targetPlanId: string): { price: number; savings: number } => {
    const targetPlan = subscriptionPlans.find(p => p.id === targetPlanId);
    if (!targetPlan) return { price: 0, savings: 0 };
    
    const currentMonthlyPrice = billingCycle === 'yearly' ? getMonthlyEquivalent(currentPlan) : currentPlan.price;
    const targetMonthlyPrice = billingCycle === 'yearly' ? getMonthlyEquivalent(targetPlan) : targetPlan.price;
    
    return {
      price: targetMonthlyPrice,
      savings: Math.max(0, currentMonthlyPrice - targetMonthlyPrice)
    };
  }, [billingCycle, currentPlan, getMonthlyEquivalent]);

  // Load saved settings
  useEffect(() => {
    const savedPlan = localStorage.getItem('subscription_plan');
    const savedBillingCycle = localStorage.getItem('billing_cycle');
    const savedAffiliateSettings = localStorage.getItem('affiliate_settings');
    
    // Load all settings in a single effect to avoid multiple setState calls
    const updates: { plan?: SubscriptionPlan; billingCycle?: 'monthly' | 'yearly'; affiliateSettings?: AffiliateSettings } = {};
    
    if (savedPlan) {
      const plan = subscriptionPlans.find(p => p.id === savedPlan);
      if (plan) {
        updates.plan = plan;
      }
    }
    
    if (savedBillingCycle) {
      updates.billingCycle = savedBillingCycle as 'monthly' | 'yearly';
    }
    
    if (savedAffiliateSettings) {
      updates.affiliateSettings = JSON.parse(savedAffiliateSettings);
    }
    
    // Apply all updates in a single batch using flushSync to avoid cascading renders
    import('react-dom').then(({ flushSync }) => {
      if (updates.plan) flushSync(() => setCurrentPlan(updates.plan!));
      if (updates.billingCycle) flushSync(() => setBillingCycle(updates.billingCycle!));
      if (updates.affiliateSettings) flushSync(() => setAffiliateSettings(updates.affiliateSettings!));
    });
    
    // Calculate metrics on load
    calculateRevenueMetrics();
    calculateGrowthMetrics();
  }, [calculateRevenueMetrics, calculateGrowthMetrics]);

  return {
    // State
    currentPlan,
    billingCycle,
    revenueMetrics,
    growthMetrics,
    referralStats,
    affiliateSettings,
    subscriptionPlans,
    
    // Actions
    upgradePlan,
    downgradePlan,
    cancelSubscription,
    setBillingCycle,
    updateAffiliateSettings,
    
    // Utilities
    getYearlyPrice,
    getMonthlyEquivalent,
    calculateSavings,
    generateReferralLink,
    trackReferralConversion,
    calculateRevenueMetrics,
    calculateGrowthMetrics,
    getFeatureComparison,
    getUpgradePrice,
    
    // Programs
    referralProgram
  };
};

export default useMonetization;
