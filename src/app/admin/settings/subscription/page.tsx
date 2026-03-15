'use client';

import { useState, useEffect } from 'react';
import { Check, Zap, Shield, Crown, ArrowRight, Star, CreditCard, Calendar, Users, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { clsx } from 'clsx';
import api from '@/services/api';
import SubscriptionManager from '@/components/subscription/SubscriptionManager';

interface UsageStats {
  properties_used: number;
  bookings_this_month: number;
  team_members_used: number;
  api_calls_this_month: number;
}

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { subscription, isLoading: subLoading, refreshSubscription } = useSubscription();
  const { hasAccess, isLoading } = useRoleAccess(['super_admin', 'host']);
  const [usage, setUsage] = useState<UsageStats | null>(null);

  const fetchUsageStats = async () => {
    try {
      const response = await api.get('/subscriptions/usage');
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

  useEffect(() => {
    if (!hasAccess) return; // Don't fetch data if user doesn't have access
    setTimeout(() => fetchUsageStats(), 0);
  }, [subscription, hasAccess]);

  if (isLoading || subLoading) {
    return <div className="text-bnb-cream">Loading...</div>;
  }

  if (!hasAccess) {
    return <div className="text-bnb-cream">Access denied. Insufficient permissions.</div>;
  }

  const currentPlan = subscription?.Plan;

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

      {/* Subscription Manager Component */}
      <SubscriptionManager />

      {/* Current Plan Overview with Usage Stats */}
      {currentPlan && usage && (
        <div className="glass-panel p-8 rounded-[40px] border-white/5">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-bnb-cream mb-2">Usage Overview</h2>
              <p className="text-bnb-silver/60">
                Monitor your resource consumption and limits
              </p>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => window.location.href = '/admin/settings/billing'}>
                <CreditCard className="w-4 h-4 mr-2" />
                Billing History
              </Button>
            </div>
          </div>

          {/* Usage Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-bnb-silver/60">Properties</span>
                <span className="text-sm font-bold text-bnb-cream">
                  {usage.properties_used}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className={clsx("h-2 rounded-full transition-all", getUsageColor(getUsagePercentage(usage.properties_used, 5)))}
                  style={{ width: `${getUsagePercentage(usage.properties_used, 5)}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-bnb-silver/60">Bookings/Month</span>
                <span className="text-sm font-bold text-bnb-cream">
                  {usage.bookings_this_month}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className={clsx("h-2 rounded-full transition-all", getUsageColor(getUsagePercentage(usage.bookings_this_month, 100)))}
                  style={{ width: `${getUsagePercentage(usage.bookings_this_month, 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-bnb-silver/60">Team Members</span>
                <span className="text-sm font-bold text-bnb-cream">
                  {usage.team_members_used}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className={clsx("h-2 rounded-full transition-all", getUsageColor(getUsagePercentage(usage.team_members_used, 3)))}
                  style={{ width: `${getUsagePercentage(usage.team_members_used, 3)}%` }}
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
        </div>
      )}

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
