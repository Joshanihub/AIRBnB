'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { 
  Check, 
  X, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  CreditCard, 
  AlertCircle,
  Crown,
  Zap,
  Shield,
  ArrowRight,
  Star,
  Users,
  BarChart3
} from 'lucide-react';
import api from '@/services/api';
import { Toast, ToastType } from '@/components/ui/Toast';

interface Plan {
  id: number;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  trial_days: number;
  is_active: boolean;
  PlanFeature: Array<{
    Feature: {
      id: number;
      name: string;
      code: string;
      description?: string;
    };
    limit: number | null;
  }>;
}

interface UsageStats {
  feature: string;
  name: string;
  limit: number;
  current: number;
  remaining: number;
  percentage: number;
}

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { subscription, refreshSubscription, hasFeature } = useSubscription();
  const { t, formatPrice } = useTranslation();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [usageStats, setUsageStats] = useState<UsageStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [toast, setToast] = useState<{id: string, message: string, type: ToastType, visible: boolean}>({
    id: '', message: '', type: 'info', visible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ id: Math.random().toString(36).substr(2, 9), message, type, visible: true });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, usageRes] = await Promise.all([
          api.get('/subscriptions/plans'),
          api.get('/subscriptions/usage')
        ]);
        
        setPlans(plansRes.data || []);
        setUsageStats(usageRes.data?.usage || []);
      } catch (error) {
        console.error('Failed to fetch subscription data:', error);
        showToast('Failed to load subscription data', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const handleSubscribe = async (planId: number) => {
    setActionLoading(planId);
    try {
      const response = await api.post('/subscriptions/subscribe', { plan_id: planId });
      showToast(response.data.message, 'success');
      await refreshSubscription();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Subscription failed', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpgrade = async (planId: number) => {
    setActionLoading(planId);
    try {
      const response = await api.post('/subscriptions/upgrade', { plan_id: planId });
      showToast(response.data.message, 'success');
      await refreshSubscription();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Upgrade failed', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDowngrade = async (planId: number) => {
    setActionLoading(planId);
    try {
      const response = await api.post('/subscriptions/downgrade', { plan_id: planId });
      showToast(response.data.message, 'success');
      await refreshSubscription();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Downgrade failed', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will continue to have access until the end of your billing period.')) {
      return;
    }

    try {
      const response = await api.post('/subscriptions/cancel');
      showToast(response.data.message, 'success');
      await refreshSubscription();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Cancellation failed', 'error');
    }
  };

  const handleResume = async () => {
    try {
      const response = await api.post('/subscriptions/resume');
      showToast(response.data.message, 'success');
      await refreshSubscription();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Resume failed', 'error');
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

  const getActionForPlan = (plan: Plan) => {
    if (!subscription) return { text: 'Subscribe', action: () => handleSubscribe(plan.id), variant: 'primary' as const };
    
    const currentPlanId = subscription.Plan?.id;
    if (currentPlanId === plan.id) {
      return { text: 'Current Plan', action: () => {}, variant: 'secondary' as const, disabled: true };
    }

    if (plan.price > subscription.Plan.price) {
      return { text: 'Upgrade', action: () => handleUpgrade(plan.id), variant: 'primary' as const };
    } else {
      return { text: 'Downgrade', action: () => handleDowngrade(plan.id), variant: 'glass' as const };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-bnb-cream">Loading subscription data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6">
      <Toast id={toast.id} isVisible={toast.visible} message={toast.message} type={toast.type} onClose={() => setToast({...toast, visible: false})} />
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-bnb-cream tracking-tighter mb-4">
            Subscription Management
          </h1>
          <p className="text-bnb-silver/60 text-lg max-w-2xl mx-auto">
            Manage your subscription, monitor usage, and upgrade or downgrade your plan as needed.
          </p>
        </div>

        {/* Current Subscription Status */}
        {subscription && (
          <div className="mb-16">
            <Card className="p-8 border-bnb-accent/20 bg-bnb-accent/5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-bnb-accent/20 rounded-xl text-bnb-accent">
                      {getPlanIcon(subscription.Plan.name)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-bnb-cream">{subscription.Plan.name}</h2>
                      <div className="flex items-center gap-3">
                        <Badge variant={subscription.status === 'active' ? 'success' : 'warning'}>
                          {subscription.status}
                        </Badge>
                        <span className="text-bnb-silver/60 text-sm">
                          {formatPrice(subscription.Plan.price)}/{subscription.Plan.interval}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-bnb-silver/60" />
                      <div>
                        <p className="text-bnb-silver/60 text-sm">Next Billing</p>
                        <p className="text-bnb-cream font-medium">
                          {new Date(subscription.current_period_end || subscription.current_period_start).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    {subscription.trial_end && (
                      <div className="flex items-center gap-3">
                        <Star className="w-5 h-5 text-bnb-accent" />
                        <div>
                          <p className="text-bnb-silver/60 text-sm">Trial Ends</p>
                          <p className="text-bnb-cream font-medium">
                            {new Date(subscription.trial_end).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {subscription.cancel_at_period_end && (
                      <div className="flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <div>
                          <p className="text-red-400 text-sm">Cancels On</p>
                          <p className="text-bnb-cream font-medium">
                            {new Date(subscription.current_period_end).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {subscription.cancel_at_period_end ? (
                    <Button onClick={handleResume} variant="primary">
                      Resume Subscription
                    </Button>
                  ) : (
                    <Button onClick={handleCancel} variant="glass">
                      Cancel Subscription
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Usage Statistics */}
        {usageStats.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-bnb-cream mb-8">Usage Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {usageStats.map((stat, index) => (
                <Card key={index} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-bnb-cream">{stat.name}</h3>
                    <BarChart3 className="w-5 h-5 text-bnb-silver/60" />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-bnb-silver/60">Used</span>
                      <span className="text-bnb-cream font-medium">{stat.current}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-bnb-silver/60">Limit</span>
                      <span className="text-bnb-cream font-medium">
                        {stat.limit === null ? 'Unlimited' : stat.limit}
                      </span>
                    </div>
                    
                    {stat.limit !== null && (
                      <div className="w-full bg-bnb-silver/20 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all ${
                            stat.percentage > 90 ? 'bg-red-500' : 
                            stat.percentage > 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(stat.percentage, 100)}%` }}
                        />
                      </div>
                    )}
                    
                    <div className="text-right">
                      <span className={`text-sm font-medium ${
                        stat.remaining <= 0 ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {stat.remaining} remaining
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Available Plans */}
        <div>
          <h2 className="text-2xl font-bold text-bnb-cream mb-8">Available Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plans.map((plan) => {
              const action = getActionForPlan(plan);
              const isCurrent = subscription?.Plan?.id === plan.id;
              const isPopular = plan.name === 'Professional';
              
              return (
                <Card 
                  key={plan.id} 
                  className={`relative p-8 transition-all hover:scale-[1.02] ${
                    isCurrent 
                      ? 'border-bnb-accent/50 bg-bnb-accent/5' 
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  {isPopular && !isCurrent && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-bnb-accent text-bnb-cream px-4 py-1">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  
                  {isCurrent && (
                    <div className="absolute -top-4 right-4">
                      <Badge variant="success">
                        Current Plan
                      </Badge>
                    </div>
                  )}

                  <div className="flex items-center gap-4 mb-6">
                    <div className={`p-3 rounded-xl ${
                      isPopular ? 'bg-bnb-accent text-bnb-cream' : 'bg-white/10 text-bnb-accent'
                    }`}>
                      {getPlanIcon(plan.name)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-bnb-cream">{plan.name}</h3>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-bnb-cream">
                          {formatPrice(plan.price)}
                        </span>
                        <span className="text-bnb-silver/60 text-sm">
                          /{plan.interval}
                        </span>
                      </div>
                      {plan.trial_days > 0 && !subscription && (
                        <p className="text-bnb-accent text-sm font-medium mt-1">
                          {plan.trial_days} days free trial
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    {plan.PlanFeature.map(({ Feature, limit }) => (
                      <div key={Feature.id} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-bnb-cream text-sm">
                            {limit ? `${limit} ` : ''}{Feature.name}
                          </p>
                          {Feature.description && (
                            <p className="text-bnb-silver/60 text-xs mt-1">{Feature.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button
                    onClick={action.action}
                    disabled={action.disabled || actionLoading === plan.id}
                    isLoading={actionLoading === plan.id}
                    variant={action.variant}
                    className="w-full"
                  >
                    {action.text}
                    {!action.disabled && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
