'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription, Plan } from '@/hooks/useSubscription';
import { useTranslation } from '@/hooks/useTranslation';
import api from '@/services/api';
import { Check, Zap, Shield, Sparkles, Star, ChevronRight, Lock, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import { Toast, ToastType } from '@/components/ui/Toast';

export default function PricingPage() {
  const { user } = useAuth();
  const { t, formatPrice } = useTranslation();
  const { subscription, refreshSubscription } = useSubscription();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [addons, setAddons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubscribing, setIsSubscribing] = useState<number | null>(null);
  const [isPurchasing, setIsPurchasing] = useState<string | null>(null);
  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean}>({
    message: '', type: 'info', visible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      
      try {
        const type = user?.role === 'super_admin' ? 'ADMIN' : 'CLIENT';
        const [plansRes, addonsRes] = await Promise.all([
            api.get(`/subscriptions/plans?type=${type}`),
            api.get('/addons')
        ]);
        setPlans(plansRes.data);
        setAddons(addonsRes.data);
      } catch (err: any) {
        console.error('Failed to fetch data', err);
        // If 403 error, try with CLIENT type as fallback
        if (err.response?.status === 403) {
          try {
            const [plansRes, addonsRes] = await Promise.all([
                api.get('/subscriptions/plans?type=CLIENT'),
                api.get('/addons')
            ]);
            setPlans(plansRes.data);
            setAddons(addonsRes.data);
          } catch (fallbackErr) {
            console.error('Fallback also failed', fallbackErr);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleSubscribe = async (planId: number) => {
    if (!user) {
        window.location.href = `/login?redirect=/pricing`;
        return;
      }

    setIsSubscribing(planId);
    try {
      await api.post('/subscriptions/subscribe', { planId });
      showToast("Subscription updated successfully!", "success");
      refreshSubscription();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Payment failed", "error");
    } finally {
      setIsSubscribing(null);
    }
  };

  const handlePurchaseAddon = async (addonCode: string) => {
      if (!user) {
          window.location.href = `/login?redirect=/pricing`;
          return;
      }
      setIsPurchasing(addonCode);
      try {
          await api.post('/addons/purchase', { addonCode });
          showToast("Add-on activated successfully!", "success");
      } catch (err: any) {
          showToast(err.response?.data?.message || "Purchase failed", "error");
      } finally {
          setIsPurchasing(null);
      }
  };

  if (loading) return <div className="pt-40 text-center text-bnb-cream">Loading plans...</div>;

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <Toast isVisible={toast.visible} message={toast.message} type={toast.type} onClose={() => setToast({...toast, visible: false})} />

      <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-bold uppercase tracking-widest">
            <Zap size={14} className="fill-bnb-accent" /> {t('common.upgrade')}
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            {user?.role === 'super_admin' ? 'Scale your operations' : 'Unlock global experiences'}
        </h1>
        <p className="text-bnb-silver/40 text-lg font-medium">
            Choose a plan that fits your growth. Manage bookings, analytics, and smart hosting features.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const isCurrent = subscription?.plan?.id === plan.id;
          const isPremium = plan.name === 'Premium' || plan.name === 'Enterprise';

          return (
            <div
                key={plan.id}
                className={clsx(
                    "relative flex flex-col p-10 rounded-[48px] border transition-all duration-500",
                    isCurrent ? "bg-bnb-accent/[0.03] border-bnb-accent/30 shadow-[0_0_50px_rgba(235,94,40,0.1)]" : "glass-panel border-white/5 hover:border-white/10"
                )}
            >
              {isPremium && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-bnb-accent rounded-full text-[10px] font-black text-bnb-cream uppercase tracking-[0.2em] shadow-2xl">
                    Most Powerful
                </div>
              )}

              <div className="mb-10">
                <h3 className="text-2xl font-bold text-bnb-cream mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black text-bnb-cream tracking-tighter">{formatPrice(plan.price)}</span>
                    <span className="text-bnb-silver/40 font-bold uppercase tracking-widest text-[10px]">/ {plan.interval}</span>
                </div>
              </div>

              <div className="space-y-5 mb-12 flex-1">
                {plan.features.map(({ feature }) => (
                  <div key={feature.id} className="flex items-start gap-4">
                    <div className="w-6 h-6 rounded-lg bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0 mt-0.5">
                        <Check size={14} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-bnb-cream">{feature.name}</p>
                        <p className="text-[10px] text-bnb-silver/40 font-medium leading-relaxed">{feature.category}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => handleSubscribe(plan.id)}
                isLoading={isSubscribing === plan.id}
                disabled={isCurrent}
                className={clsx(
                    "w-full h-16 rounded-3xl text-xs font-black uppercase tracking-[0.2em] transition-all",
                    isCurrent ? "bg-white/5 text-bnb-silver/40 cursor-default" :
                    isPremium ? "btn-primary" : "btn-glass"
                )}
              >
                {isCurrent ? "Current Plan" : "Select Plan"}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-32 p-12 rounded-[56px] glass-panel border-white/5 text-center space-y-10 bg-white/[0.01]">
         <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl font-bold text-bnb-cream tracking-tight">Need more power?</h2>
            <p className="text-bnb-silver/40 font-medium uppercase tracking-widest text-xs">SaaS Add-ons</p>
         </div>

         <div className="grid md:grid-cols-3 gap-8 text-left">
            {addons.map(addon => {
                let Icon = Zap;
                let btnText = t('addons.purchase');
                if (addon.code === 'TEAM_EXPANSION') Icon = Users;
                if (addon.code === 'PREMIUM_INSURANCE') { Icon = Shield; btnText = t('addons.activate'); }
                if (addon.code === 'SPOTLIGHT_BOOST') { Icon = TrendingUp; btnText = t('addons.purchase_boost'); }

                return (
                    <div key={addon.code} className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5 space-y-4 flex flex-col h-full">
                        <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                            <Icon size={24} />
                        </div>
                        <h4 className="font-bold text-bnb-cream">{addon.name}</h4>
                        <p className="text-xs text-bnb-silver/60 flex-1">{addon.description}</p>
                        <div className="pt-4 border-t border-white/5">
                            <p className="text-sm font-black text-bnb-cream mb-4">{formatPrice(addon.price)} <span className="text-[10px] text-bnb-silver/40 uppercase">/ {addon.interval.replace('_', ' ')}</span></p>
                            <Button
                                variant="glass"
                                className="w-full text-[10px] font-black uppercase tracking-widest border-white/10"
                                isLoading={isPurchasing === addon.code}
                                onClick={() => handlePurchaseAddon(addon.code)}
                            >
                                {btnText}
                            </Button>
                        </div>
                    </div>
                );
            })}
         </div>
      </div>
    </div>
  );
}
