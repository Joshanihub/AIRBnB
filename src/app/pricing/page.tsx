'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription, Plan } from '@/hooks/useSubscription';
import { useTranslation } from '@/hooks/useTranslation';
import api from '@/services/api';
import { Check, Zap, Shield, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonCard, SkeletonText } from '@/components/ui/Skeleton';
import { clsx } from 'clsx';
import { Toast, ToastType } from '@/components/ui/Toast';

export default function PricingPage() {
  const { user } = useAuth();
  const { t, formatPrice } = useTranslation();
  const { subscription, refreshSubscription } = useSubscription();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubscribing, setIsSubscribing] = useState<number | null>(null);
  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean, id?: string}>({
    message: '', type: 'info', visible: false, id: 'pricing-toast'
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data } = await api.get('/subscriptions/plans');
        setPlans(data);
      } catch (err: any) {
        console.error('Failed to fetch plans', err);
        showToast("Failed to load subscription plans", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const handleAction = async (plan: Plan) => {
    if (!user) {
        window.location.href = `/login?redirect=/pricing`;
        return;
    }

    const currentPlanId = subscription?.Plan?.id;
    const isCurrent = currentPlanId === plan.id;

    if (isCurrent) return;

    setIsSubscribing(plan.id);
    try {
      let endpoint = '/subscriptions/subscribe';
      let payload = { plan_id: plan.id };

      if (currentPlanId) {
        // Handle upgrade/downgrade logic
        if (plan.price > subscription.Plan.price) {
          endpoint = '/subscriptions/upgrade';
        } else {
          endpoint = '/subscriptions/downgrade';
        }
      }

      const { data } = await api.post(endpoint, payload);

      showToast(data.message || "Action successful!", "success");
      refreshSubscription();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Operation failed. Please try again.", "error");
    } finally {
      setIsSubscribing(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
          <Skeleton className="mx-auto h-9 w-36 rounded-full" />
          <SkeletonText className="mx-auto h-12 w-full max-w-xl" />
          <SkeletonText className="mx-auto h-5 w-full max-w-2xl" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} className="min-h-[420px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <Toast id={toast.id || 'pricing-toast'} isVisible={toast.visible} message={toast.message} type={toast.type} />

      <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-bold uppercase tracking-widest">
            <Zap size={14} className="fill-bnb-accent" /> Host Plans
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Scale your hosting business
        </h1>
        <p className="text-bnb-silver/40 text-lg font-medium">
            Choose the right plan to manage your properties, maximize revenue, and automate your operations.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const isCurrent = subscription?.Plan?.id === plan.id;
          const isUpgrade = subscription?.Plan && plan.price > subscription.Plan.price;
          const isDowngrade = subscription?.Plan && plan.price < subscription.Plan.price;

          let btnText = "Subscribe";
          if (isCurrent) btnText = "Current Plan";
          else if (isUpgrade) btnText = "Upgrade";
          else if (isDowngrade) btnText = "Downgrade";
          else if (plan.trial_days > 0 && !subscription) btnText = "Start Free Trial";

          return (
            <div
                key={plan.id}
                className={clsx(
                    "relative flex flex-col p-8 rounded-[40px] border transition-all duration-500",
                    isCurrent ? "bg-bnb-accent/[0.03] border-bnb-accent/30 shadow-[0_0_40px_rgba(235,94,40,0.1)]" : "glass-panel border-white/5 hover:border-white/10"
                )}
            >
              {plan.name === 'Professional' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-bnb-accent rounded-full text-[10px] font-black text-bnb-cream uppercase tracking-[0.2em] shadow-2xl">
                    Popular choice
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xl font-bold text-bnb-cream mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-bnb-cream tracking-tighter">{formatPrice(plan.price)}</span>
                    <span className="text-bnb-silver/40 font-bold uppercase tracking-widest text-[10px]">/ {plan.interval}</span>
                </div>
                {plan.trial_days > 0 && !subscription && (
                    <p className="mt-2 text-bnb-accent text-[10px] font-bold uppercase tracking-widest">
                        {plan.trial_days} day free trial
                    </p>
                )}
              </div>

              <div className="space-y-4 mb-10 flex-1">
                {plan.PlanFeature?.map(({ Feature, limit }) => (
                  <div key={Feature.id} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-lg bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0 mt-0.5">
                        <Check size={12} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-bnb-cream">
                            {limit ? `${limit} ` : ''}{Feature.name}
                        </p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => handleAction(plan)}
                isLoading={isSubscribing === plan.id}
                disabled={isCurrent || (isDowngrade && !!subscription?.pending_plan_id)}
                className={clsx(
                    "w-full h-14 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                    isCurrent ? "bg-white/5 text-bnb-silver/40 cursor-default" :
                    plan.name === 'Professional' ? "btn-primary" : "btn-glass"
                )}
              >
                {subscription?.pending_plan_id === plan.id ? "Pending Switch" : btnText}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-32 p-12 rounded-[56px] glass-panel border-white/5 space-y-10 bg-white/[0.01]">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-4">
                <p className="text-bnb-silver/40 font-bold uppercase tracking-widest text-[10px]">Your Support</p>
                <h2 className="text-3xl font-bold text-bnb-cream tracking-tight">Need a custom solution?</h2>
                <p className="text-bnb-silver/60 max-w-xl">
                    For multi-national operations or specific regulatory requirements, contact our enterprise team for a tailored hosting framework.
                </p>
            </div>
            <Button variant="glass" className="h-16 px-10 rounded-2xl text-xs uppercase font-black tracking-widest">
                Contact Enterprise
            </Button>
         </div>
      </div>
    </div>
  );
}
