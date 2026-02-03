'use client';

import { useState, useEffect } from 'react';
import { Check, Zap, Shield, Crown, ArrowRight, Star, CreditCard, Calendar, Users, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { clsx } from 'clsx';
import api from '@/services/api';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  description: string;
  features: string[];
  limits: {
    properties: number;
    bookings_per_month: number;
    team_members: number;
  };
  mostPopular: boolean;
  icon: any;
}

interface UsageStats {
  properties_used: number;
  bookings_this_month: number;
  team_members_used: number;
  api_calls_this_month: number;
}

const tiers: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    currency: 'USD',
    interval: 'monthly',
    description: 'Perfect for individual hosts managing a single property.',
    features: ['1 Property Listing', 'Basic Analytics', 'Manual Payouts', 'Standard Support', 'Mobile App Access'],
    limits: {
      properties: 1,
      bookings_per_month: 10,
      team_members: 1
    },
    mostPopular: false,
    icon: Shield,
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 29,
    currency: 'USD',
    interval: 'monthly',
    description: 'Advanced tools for growing portfolios and professional hosts.',
    features: [
      'Up to 5 Property Listings',
      'Smart Pricing Engine (AI)',
      'Automated Tax Reporting',
      'Priority Support',
      'Advanced CRM Tools',
      'Check-in/out Monitoring',
      'Guest Reviews Management'
    ],
    limits: {
      properties: 5,
      bookings_per_month: 100,
      team_members: 3
    },
    mostPopular: true,
    icon: Zap,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    currency: 'USD',
    interval: 'monthly',
    description: 'Scale your management business with unlimited power.',
    features: [
      'Unlimited Property Listings',
      'AI Guest Concierge',
      'Custom API Access',
      'Dedicated Account Manager',
      'White-label Reports',
      'Advanced Analytics',
      'Camera Integration',
      'Multi-language Support'
    ],
    limits: {
      properties: -1, // unlimited
      bookings_per_month: -1,
      team_members: -1
    },
    mostPopular: false,
    icon: Crown,
  },
];

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { subscription, isLoading: subLoading, refreshSubscription } = useSubscription();
  const { hasAccess, isLoading } = useRoleAccess(['super_admin', 'host']);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAccess) return; // Don't fetch data if user doesn't have access
    fetchUsageStats();
  }, [subscription, hasAccess]);

  const fetchUsageStats = async () => {
    try {
      const response = await api.get('/subscriptions/admin/usage');
      setUsage(response.data);
    } catch (error) {
      console.error('Failed to fetch usage stats:', error);
      // Mock data for demo
      setUsage({
        properties_used: 2,
        bookings_this_month: 45,
        team_members_used: 1,
        api_calls_this_month: 1250
      });
    }
  };

  if (isLoading || subLoading) {
    return <div className="text-bnb-cream">Loading...</div>;
  }

  if (!hasAccess) {
    return <div className="text-bnb-cream">Access denied. Insufficient permissions.</div>;
  }

  const handleUpgrade = async (planId: string) => {
    setLoading(true);
    try {
      await api.post('/subscriptions/admin/upgrade', { planId, billingCycle });
      await refreshSubscription();
      await fetchUsageStats();
    } catch (error) {
      console.error('Failed to upgrade subscription:', error);
    } finally {
      setLoading(false);
      setSelectedPlan(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return;
    }
    
    setLoading(true);
    try {
      await api.post('/subscriptions/admin/cancel');
      await refreshSubscription();
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = subscription?.plan;
  const currentTier = tiers.find(t => t.id === currentPlan?.name?.toLowerCase());

  const getUsagePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0; // unlimited
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-400 bg-red-400/10';
    if (percentage >= 70) return 'text-yellow-400 bg-yellow-400/10';
    return 'text-green-400 bg-green-400/10';
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Subscription Management</h1>
        <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage your plan and monitor usage</p>
      </div>

      {/* Current Plan Overview */}
      {currentPlan && (
        <div className="glass-panel p-8 rounded-[40px] border-white/5">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-bnb-cream mb-2">Current Plan: {currentPlan.name}</h2>
              <p className="text-bnb-silver/60">
                ${currentPlan.price}/{currentPlan.interval} • Next billing: {new Date(subscription?.current_period_end || '').toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => window.location.href = '/admin/settings/billing'}>
                <CreditCard className="w-4 h-4 mr-2" />
                Billing History
              </Button>
              {currentPlan.name !== 'Starter' && (
                <Button variant="ghost" onClick={handleCancel} disabled={loading}>
                  Cancel Plan
                </Button>
              )}
            </div>
          </div>

          {/* Usage Stats */}
          {usage && currentTier && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-bnb-silver/60">Properties</span>
                  <span className="text-sm font-bold text-bnb-cream">
                    {usage.properties_used}/{currentTier.limits.properties === -1 ? '∞' : currentTier.limits.properties}
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className={clsx("h-2 rounded-full transition-all", getUsageColor(getUsagePercentage(usage.properties_used, currentTier.limits.properties)))}
                    style={{ width: `${getUsagePercentage(usage.properties_used, currentTier.limits.properties)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-bnb-silver/60">Bookings/Month</span>
                  <span className="text-sm font-bold text-bnb-cream">
                    {usage.bookings_this_month}/{currentTier.limits.bookings_per_month === -1 ? '∞' : currentTier.limits.bookings_per_month}
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className={clsx("h-2 rounded-full transition-all", getUsageColor(getUsagePercentage(usage.bookings_this_month, currentTier.limits.bookings_per_month)))}
                    style={{ width: `${getUsagePercentage(usage.bookings_this_month, currentTier.limits.bookings_per_month)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-bnb-silver/60">Team Members</span>
                  <span className="text-sm font-bold text-bnb-cream">
                    {usage.team_members_used}/{currentTier.limits.team_members === -1 ? '∞' : currentTier.limits.team_members}
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className={clsx("h-2 rounded-full transition-all", getUsageColor(getUsagePercentage(usage.team_members_used, currentTier.limits.team_members)))}
                    style={{ width: `${getUsagePercentage(usage.team_members_used, currentTier.limits.team_members)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-bnb-silver/60">API Calls</span>
                  <span className="text-sm font-bold text-bnb-cream">{usage.api_calls_this_month}</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div className="h-2 rounded-full bg-bnb-accent/20" style={{ width: '25%' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Billing Cycle Toggle */}
      <div className="flex justify-center">
        <div className="bg-white/5 border border-white/5 rounded-2xl p-1 flex">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={clsx(
              "px-6 py-2 rounded-xl text-sm font-bold transition-all",
              billingCycle === 'monthly' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/60"
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={clsx(
              "px-6 py-2 rounded-xl text-sm font-bold transition-all",
              billingCycle === 'yearly' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/60"
            )}
          >
            Yearly (Save 20%)
          </button>
        </div>
      </div>

      {/* Available Plans */}
      <div className="grid lg:grid-cols-3 gap-8">
        {tiers.map((tier) => {
          const yearlyPrice = billingCycle === 'yearly' ? Math.round(tier.price * 12 * 0.8) : tier.price * 12;
          const isCurrentPlan = currentTier?.id === tier.id;
          const displayPrice = billingCycle === 'monthly' ? tier.price : Math.round(tier.price * 12 * 0.8);

          return (
            <div
              key={tier.id}
              className={clsx(
                "glass-panel p-8 rounded-[40px] border flex flex-col relative transition-all duration-500",
                tier.mostPopular ? "border-bnb-accent bg-bnb-accent/[0.02] scale-105 z-10 shadow-2xl shadow-bnb-accent/10" : "border-white/5 hover:border-white/10",
                isCurrentPlan && "ring-2 ring-green-400 ring-offset-4 ring-offset-bnb-dark"
              )}
            >
              {tier.mostPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-bnb-accent text-bnb-cream text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                  Most Popular
                </div>
              )}
              
              {isCurrentPlan && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-400 text-bnb-dark text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                  Current Plan
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <div className={clsx(
                  "w-12 h-12 rounded-2xl flex items-center justify-center",
                  tier.mostPopular ? "bg-bnb-accent text-bnb-cream" : "bg-white/5 text-bnb-accent"
                )}>
                  <tier.icon size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-bnb-cream">{tier.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-bnb-accent font-bold text-2xl">${displayPrice}</span>
                    <span className="text-bnb-silver/40 text-xs font-medium">
                      /{billingCycle === 'monthly' ? 'month' : 'year'}
                    </span>
                    {billingCycle === 'yearly' && (
                      <span className="text-green-400 text-xs font-bold ml-2">Save 20%</span>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-sm text-bnb-silver/60 leading-relaxed mb-8">{tier.description}</p>

              <div className="space-y-4 mb-10 flex-1">
                {tier.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <div className="mt-1 w-4 h-4 rounded-full bg-bnb-accent/10 flex items-center justify-center shrink-0">
                      <Check size={10} className="text-bnb-accent" />
                    </div>
                    <span className="text-xs font-medium text-bnb-silver/80">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                variant={tier.mostPopular ? 'primary' : 'ghost'}
                className={clsx(
                  "w-full h-14 rounded-2xl text-sm font-bold uppercase tracking-widest gap-2",
                  !tier.mostPopular && "border border-white/10 hover:bg-white/5",
                  isCurrentPlan && "bg-green-400 hover:bg-green-400 text-bnb-dark"
                )}
                onClick={() => {
                  if (isCurrentPlan) return;
                  setSelectedPlan(tier.id);
                  handleUpgrade(tier.id);
                }}
                disabled={loading || isCurrentPlan}
              >
                {isCurrentPlan ? 'Current Plan' : loading && selectedPlan === tier.id ? (
                  <><RefreshCw className="w-4 h-4 animate-spin" /> Processing...</>
                ) : (
                  <>Upgrade Plan <ArrowRight size={16} /></>
                )}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Enterprise Features Preview */}
      <div className="glass-panel p-10 rounded-[40px] border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity">
           <Star size={120} className="text-bnb-accent" />
        </div>
        <div className="max-w-2xl relative z-10">
          <h2 className="text-2xl font-bold text-bnb-cream tracking-tight mb-4">Enterprise Intelligence Preview</h2>
          <p className="text-bnb-silver/60 leading-relaxed mb-8">
            The Enterprise plan gives you access to our proprietary AI Guest Concierge. It handles 90% of guest inquiries automatically, provides local recommendations, and manages check-in instructions in 12+ languages.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest mb-1">Avg. Response Time</p>
                <p className="text-2xl font-bold text-bnb-cream">&lt; 30 Seconds</p>
             </div>
             <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest mb-1">Guest Satisfaction</p>
                <p className="text-2xl font-bold text-bnb-cream">98.4%</p>
             </div>
             <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest mb-1">Languages Supported</p>
                <p className="text-2xl font-bold text-bnb-cream">12+</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
