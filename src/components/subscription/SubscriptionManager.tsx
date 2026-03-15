'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  ArrowUp, 
  ArrowDown, 
  Crown, 
  Zap, 
  Shield, 
  Check, 
  X, 
  Calendar,
  CreditCard,
  AlertTriangle,
  Info,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';
import api from '@/services/api';

interface Plan {
  id: number;
  name: string;
  type: string;
  price: number;
  currency: string;
  interval: string;
  description?: string;
  PlanFeature: {
    limit: number | null;
    Feature: {
      code: string;
      name: string;
      description?: string;
      category?: string;
    };
  }[];
}

interface SubscriptionManagerProps {
  className?: string;
}

export default function SubscriptionManager({ className = '' }: SubscriptionManagerProps) {
  const { user } = useAuth();
  const { subscription, refreshSubscription } = useSubscription();
  const [availableUpgrades, setAvailableUpgrades] = useState<Plan[]>([]);
  const [availableDowngrades, setAvailableDowngrades] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchAvailablePlans = useCallback(async () => {
    if (!subscription) return;

    try {
      setIsLoading(true);
      const [upgradesRes, downgradesRes] = await Promise.all([
        api.get('/subscriptions/upgrades'),
        api.get('/subscriptions/downgrades')
      ]);

      setAvailableUpgrades(upgradesRes.data.availableUpgrades || []);
      setAvailableDowngrades(downgradesRes.data.availableDowngrades || []);
    } catch (error) {
      console.error('Failed to fetch available plans:', error);
    } finally {
      setIsLoading(false);
    }
  }, [subscription]);

  useEffect(() => {
    fetchAvailablePlans();
  }, [fetchAvailablePlans]);

  const handleUpgrade = async (planId: number) => {
    try {
      setActionLoading(`upgrade-${planId}`);
      setError(null);
      setSuccess(null);

      const response = await api.post('/subscriptions/upgrade', { plan_id: planId });
      
      if (response.data.payment_required) {
        // Redirect to payment or show payment modal
        setSuccess('Upgrade initiated! Please complete payment to activate.');
        // Here you would typically redirect to a payment page
      } else {
        setSuccess('Successfully upgraded your subscription!');
        await refreshSubscription();
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to upgrade subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDowngrade = async (planId: number) => {
    try {
      setActionLoading(`downgrade-${planId}`);
      setError(null);
      setSuccess(null);

      const response = await api.post('/subscriptions/downgrade', { plan_id: planId });
      setSuccess(`Downgrade scheduled! Changes will take effect on ${new Date(response.data.effectiveDate).toLocaleDateString()}`);
      await refreshSubscription();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to downgrade subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return;
    }

    try {
      setActionLoading('cancel');
      setError(null);
      setSuccess(null);

      await api.post('/subscriptions/cancel');
      setSuccess('Subscription cancelled. You will have access until the end of your current billing period.');
      await refreshSubscription();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to cancel subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleResume = async () => {
    try {
      setActionLoading('resume');
      setError(null);
      setSuccess(null);

      await api.post('/subscriptions/resume');
      setSuccess('Subscription resumed! Your cancellation has been cancelled.');
      await refreshSubscription();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to resume subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'starter':
        return <Shield className="w-6 h-6" />;
      case 'professional':
        return <Zap className="w-6 h-6" />;
      case 'enterprise':
        return <Crown className="w-6 h-6" />;
      default:
        return <Shield className="w-6 h-6" />;
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(price);
  };

  const getFeatureLimit = (plan: Plan, featureCode: string) => {
    const feature = plan.PlanFeature.find(f => f.Feature.code === featureCode);
    return feature?.limit;
  };

  if (!subscription) {
    return (
      <div className={`glass-panel rounded-2xl p-6 ${className}`}>
        <div className="text-center">
          <Crown className="w-12 h-12 text-bnb-accent mx-auto mb-4" />
          <h3 className="text-xl font-bold text-bnb-cream mb-2">No Active Subscription</h3>
          <p className="text-bnb-silver/60 mb-4">Choose a plan to get started with premium features</p>
          <Button variant="primary" onClick={() => window.location.href = '/pricing'}>
            View Plans
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Current Subscription Status */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-bnb-accent/20 text-bnb-accent">
              {getPlanIcon(subscription.Plan.name)}
            </div>
            <div>
              <h3 className="text-2xl font-bold text-bnb-cream">{subscription.Plan.name}</h3>
              <p className="text-bnb-silver/60">{subscription.Plan.description}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-lg font-semibold text-bnb-cream">
                  {formatPrice(subscription.Plan.price, subscription.Plan.currency)}/{subscription.Plan.interval}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  subscription.status === 'active' 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {subscription.status}
                </span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-bnb-silver/60 mb-1">Next billing date</div>
            <div className="text-bnb-cream font-medium">
              {new Date(subscription.current_period_end).toLocaleDateString()}
            </div>
            {subscription.cancel_at_period_end && (
              <div className="text-xs text-red-400 mt-1">Cancels on this date</div>
            )}
          </div>
        </div>

        {/* Subscription Actions */}
        <div className="flex flex-wrap gap-3">
          {subscription.cancel_at_period_end ? (
            <Button
              variant="primary"
              onClick={handleResume}
              disabled={actionLoading === 'resume'}
              className="flex items-center gap-2"
            >
              {actionLoading === 'resume' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
              Resume Subscription
            </Button>
          ) : (
            <Button
              variant="glass"
              onClick={handleCancel}
              disabled={actionLoading === 'cancel'}
              className="flex items-center gap-2 text-red-400 hover:text-red-300"
            >
              {actionLoading === 'cancel' ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
              Cancel Subscription
            </Button>
          )}
        </div>
      </div>

      {/* Available Upgrades */}
      {availableUpgrades.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <h4 className="text-xl font-bold text-bnb-cream mb-4 flex items-center gap-2">
            <ArrowUp className="w-5 h-5 text-green-400" />
            Available Upgrades
          </h4>
          <div className="grid md:grid-cols-2 gap-4">
            {availableUpgrades.map((plan) => (
              <div key={plan.id} className="border border-white/10 rounded-xl p-4 hover:border-bnb-accent/30 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-bnb-accent/20 text-bnb-accent">
                      {getPlanIcon(plan.name)}
                    </div>
                    <div>
                      <h5 className="font-semibold text-bnb-cream">{plan.name}</h5>
                      <p className="text-sm text-bnb-silver/60">{plan.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-bnb-cream">
                      {formatPrice(plan.price, plan.currency)}
                    </div>
                    <div className="text-xs text-bnb-silver/60">/{plan.interval}</div>
                  </div>
                </div>
                
                {/* Key Features */}
                <div className="space-y-2 mb-4">
                  {plan.PlanFeature.slice(0, 3).map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                      <span className="text-bnb-silver/80">
                        {feature.Feature.name}
                        {feature.limit && ` (${feature.limit})`}
                      </span>
                    </div>
                  ))}
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={actionLoading === `upgrade-${plan.id}`}
                >
                  {actionLoading === `upgrade-${plan.id}` ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowUp className="w-4 h-4" />
                  )}
                  Upgrade Now
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Downgrades */}
      {availableDowngrades.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <h4 className="text-xl font-bold text-bnb-cream mb-4 flex items-center gap-2">
            <ArrowDown className="w-5 h-5 text-yellow-400" />
            Available Downgrades
          </h4>
          <div className="grid md:grid-cols-2 gap-4">
            {availableDowngrades.map((plan) => {
              const canDowngrade = (plan as any).canDowngrade !== false;
              const restriction = (plan as any).restriction;
              
              return (
                <div key={plan.id} className={`border rounded-xl p-4 transition-colors ${
                  canDowngrade 
                    ? 'border-white/10 hover:border-yellow-400/30' 
                    : 'border-red-400/20 bg-red-400/5'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        canDowngrade 
                          ? 'bg-yellow-400/20 text-yellow-400' 
                          : 'bg-red-400/20 text-red-400'
                      }`}>
                        {getPlanIcon(plan.name)}
                      </div>
                      <div>
                        <h5 className="font-semibold text-bnb-cream">{plan.name}</h5>
                        <p className="text-sm text-bnb-silver/60">{plan.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-bnb-cream">
                        {formatPrice(plan.price, plan.currency)}
                      </div>
                      <div className="text-xs text-bnb-silver/60">/{plan.interval}</div>
                    </div>
                  </div>

                  {restriction && (
                    <div className="mb-3 p-2 rounded-lg bg-red-400/10 border border-red-400/20">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-red-400">{restriction}</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Key Features */}
                  <div className="space-y-2 mb-4">
                    {plan.PlanFeature.slice(0, 3).map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                        <span className="text-bnb-silver/80">
                          {feature.Feature.name}
                          {feature.limit && ` (${feature.limit})`}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant={canDowngrade ? "glass" : "glass"}
                    size="sm"
                    className="w-full"
                    onClick={() => handleDowngrade(plan.id)}
                    disabled={!canDowngrade || actionLoading === `downgrade-${plan.id}`}
                  >
                    {actionLoading === `downgrade-${plan.id}` ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowDown className="w-4 h-4" />
                    )}
                    {canDowngrade ? 'Schedule Downgrade' : 'Not Available'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Alerts */}
      {error && (
        <div className="glass-panel rounded-xl p-4 border border-red-400/20 bg-red-400/5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="glass-panel rounded-xl p-4 border border-green-400/20 bg-green-400/5">
          <div className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <p className="text-green-400 text-sm">{success}</p>
          </div>
        </div>
      )}
    </div>
  );
}
