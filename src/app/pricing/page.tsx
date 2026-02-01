'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription, Plan } from '@/hooks/useSubscription';
import api from '@/services/api';
import { Check, Zap, Shield, Sparkles, Star, ChevronRight, Lock, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import { Toast, ToastType } from '@/components/ui/Toast';

export default function PricingPage() {
  const { user } = useAuth();
  const { subscription, refreshSubscription } = useSubscription();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubscribing, setIsSubscribing] = useState<number | null>(null);
  const [isFetchingPlans, setIsFetchingPlans] = useState(false);
  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean}>({
    message: '', type: 'info', visible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    const fetchPlans = async () => {
      if (isFetchingPlans) return;
      
      setIsFetchingPlans(true);
      try {
        const type = user?.role === 'admin' ? 'ADMIN' : 'CLIENT';
        const res = await api.get(`/subscriptions/plans?type=${type}`);
        setPlans(res.data);
      } catch (err) {
        console.error('Failed to fetch plans', err);
      } finally {
        setLoading(false);
        setIsFetchingPlans(false);
      }
    };
    fetchPlans();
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

  if (loading) return <div className="pt-40 text-center text-bnb-cream">Loading plans...</div>;

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <Toast isVisible={toast.visible} message={toast.message} type={toast.type} onClose={() => setToast({...toast, visible: false})} />

      <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-bold uppercase tracking-widest">
            <Zap size={14} className="fill-bnb-accent" /> Exclusive SaaS Benefits
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            {user?.role === 'admin' ? 'Scale your operations' : 'Unlock global experiences'}
        </h1>
        <p className="text-bnb-silver/40 text-lg font-medium">
            Choose a plan that fits your growth. Manage bookings, analytics, and smart hosting features with our industry-leading SaaS infrastructure.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const isCurrent = subscription?.plan?.id === plan.id;
          const isPremium = plan.name === 'Premium' || plan.name === 'Enterprise';
          const isPlus = plan.name === 'Plus' || plan.name === 'Pro';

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
                    <span className="text-5xl font-black text-bnb-cream tracking-tighter">${plan.price}</span>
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
                        <p className="text-[10px] text-bnb-silver/40 font-medium leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                ))}

                {/* Visual Lock for higher tier features */}
                {!isPremium && (
                    <div className="pt-4 space-y-4 opacity-30">
                        <div className="flex items-start gap-4">
                            <Lock size={14} className="text-bnb-silver/40 shrink-0 mt-1" />
                            <p className="text-xs text-bnb-silver/40 italic">Advanced Intelligence features locked</p>
                        </div>
                    </div>
                )}
              </div>

              <Button
                onClick={() => handleSubscribe(plan.id)}
                isLoading={isSubscribing === plan.id}
                disabled={isCurrent}
                className={clsx(
                    "w-full h-16 rounded-3xl text-xs font-black uppercase tracking-[0.2em] transition-all",
                    isCurrent ? "bg-white/5 text-bnb-silver/40 cursor-default" :
                    isPremium ? "btn-primary shadow-[0_20px_40px_rgba(235,94,40,0.2)]" : "btn-glass"
                )}
              >
                {isCurrent ? "Current Plan" : "Select Plan"}
                {!isCurrent && <ChevronRight size={14} className="ml-2" />}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Usage-Based Pricing / Add-ons Preview (Step 7) */}
      <div className="mt-32 p-12 rounded-[56px] glass-panel border-white/5 text-center space-y-10 bg-white/[0.01]">
         <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl font-bold text-bnb-cream tracking-tight">Need more power?</h2>
            <p className="text-bnb-silver/40 font-medium uppercase tracking-widest text-xs">Usage-based Add-ons & Enterprise Solutions</p>
         </div>

         <div className="grid md:grid-cols-3 gap-8 text-left">
            <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                    <Users size={24} />
                </div>
                <h4 className="font-bold text-bnb-cream">Team Expansion</h4>
                <p className="text-xs text-bnb-silver/60">Add up to 10 additional managers to your assets. $5/seat/mo.</p>
                <button className="text-[10px] font-black text-bnb-accent uppercase tracking-widest hover:underline">Purchase Add-on</button>
            </div>
            <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                    <Shield size={24} />
                </div>
                <h4 className="font-bold text-bnb-cream">Premium Insurance</h4>
                <p className="text-xs text-bnb-silver/60">Extra liability coverage for high-end properties. $1.5/booking.</p>
                <button className="text-[10px] font-black text-bnb-accent uppercase tracking-widest hover:underline">Activate Flow</button>
            </div>
            <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                    <Star size={24} />
                </div>
                <h4 className="font-bold text-bnb-cream">Spotlight Boost</h4>
                <p className="text-xs text-bnb-silver/60">Keep your listing in top 5 search results. $10/week.</p>
                <button className="text-[10px] font-black text-bnb-accent uppercase tracking-widest hover:underline">Purchase Boost</button>
            </div>
         </div>
      </div>
    </div>
  );
}
