'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Star, ArrowRight, Zap, Shield, Crown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';

interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
  cta?: string;
}

const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    interval: 'monthly',
    icon: <Shield className="w-6 h-6" />,
    features: [
      '1 property listing',
      'Basic booking management',
      'Standard notifications',
      'Basic analytics dashboard',
      'Mobile app access',
      'Email support'
    ],
    cta: 'Get Started'
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 29,
    interval: 'monthly',
    icon: <Zap className="w-6 h-6" />,
    popular: true,
    features: [
      '5 property listings',
      'AI-powered pricing suggestions',
      'Advanced analytics & reports',
      'Automated check-in/out notifications',
      'Seasonal offers management',
      'Priority support (24h response)',
      'Custom branding options',
      'API access (basic)'
    ],
    cta: 'Start Free Trial'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    interval: 'monthly',
    icon: <Crown className="w-6 h-6" />,
    features: [
      'Unlimited property listings',
      'AI concierge features',
      'Camera integration support',
      'Custom API access',
      'White-label options',
      'Dedicated account manager',
      'Advanced security features',
      'Custom integrations',
      'SLA guarantee'
    ],
    cta: 'Contact Sales'
  }
];

export default function SubscriptionPlans() {
  const { user } = useAuth();
  const { subscription, hasFeature } = useSubscription();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (redirectUrl) {
      // Defer router push and setState to avoid synchronous setState
      const timeoutId = setTimeout(() => {
        router.push(redirectUrl);
        setRedirectUrl(null);
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [redirectUrl, router]);

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      // Redirect to login
      setRedirectUrl('/login');
      return;
    }

    if (planId === 'enterprise') {
      // Redirect to contact sales or open modal
      setRedirectUrl('/contact-sales');
      return;
    }

    try {
      // API call to create subscription
      const response = await fetch('/api/v1/subscriptions/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          billingCycle
        })
      });

      if (response.ok) {
        // Redirect to payment or success page
        setRedirectUrl('/checkout/success');
      }
    } catch (error) {
      console.error('Subscription failed:', error);
    }
  };

  const getAdjustedPrice = (plan: Plan) => {
    if (billingCycle === 'yearly') {
      return Math.round(plan.price * 0.8 * 12); // 20% discount for yearly
    }
    return plan.price;
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="flex items-center justify-center gap-2 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
          <Star className="w-4 h-4" />
          Pricing Plans
        </div>
        <h2 className="text-4xl md:text-6xl font-bold text-bnb-cream tracking-tighter mb-6">
          Choose Your Plan
        </h2>
        <p className="text-lg text-bnb-silver/80 max-w-2xl mx-auto mb-8">
          Scale your BNB business with our flexible subscription plans. Start free and upgrade as you grow.
        </p>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-bnb-cream' : 'text-bnb-silver/60'}`}>
            Monthly
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className="relative w-14 h-7 bg-bnb-silver/20 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-bnb-accent"
          >
            <div
              className={`absolute top-1 left-1 w-5 h-5 bg-bnb-accent rounded-full transition-transform ${
                billingCycle === 'yearly' ? 'translate-x-7' : 'translate-x-0'
              }`}
            />
          </button>
          <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-bnb-cream' : 'text-bnb-silver/60'}`}>
            Yearly
            <span className="ml-1 text-xs text-green-400 font-bold">Save 20%</span>
          </span>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {plans.map((plan) => {
          const adjustedPrice = getAdjustedPrice(plan);
          const isCurrentPlan = subscription?.Plan?.name?.toLowerCase() === plan.name.toLowerCase();

          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-8 border transition-all hover:scale-105 ${
                plan.popular
                  ? 'bg-bnb-accent/10 border-bnb-accent/30 shadow-2xl shadow-bnb-accent/20'
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-bnb-accent text-bnb-cream px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                    Most Popular
                  </div>
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute -top-4 right-4">
                  <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    Current Plan
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <div className={`p-3 rounded-xl ${plan.popular ? 'bg-bnb-accent text-bnb-cream' : 'bg-white/10 text-bnb-accent'}`}>
                  {plan.icon}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-bnb-cream">{plan.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-bnb-cream">
                      ${adjustedPrice}
                    </span>
                    <span className="text-bnb-silver/60 text-sm">
                      /{billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-bnb-silver/80 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.popular ? 'primary' : 'glass'}
                size="lg"
                className="w-full group"
                onClick={() => handleSubscribe(plan.id)}
                disabled={isCurrentPlan}
              >
                {isCurrentPlan ? 'Current Plan' : plan.cta}
                {!isCurrentPlan && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison */}
      <div className="glass-panel rounded-3xl p-8 border-white/5">
        <h3 className="text-2xl font-bold text-bnb-cream mb-8 text-center">Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-4 text-bnb-silver/60 font-medium">Feature</th>
                <th className="text-center py-4 px-4 text-bnb-silver/60 font-medium">Starter</th>
                <th className="text-center py-4 px-4 text-bnb-silver/60 font-medium">Professional</th>
                <th className="text-center py-4 px-4 text-bnb-silver/60 font-medium">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/5">
                <td className="py-4 px-4 text-bnb-cream">Properties</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">1</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">5</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">Unlimited</td>
              </tr>
              <tr className="border-b border-white/5">
                <td className="py-4 px-4 text-bnb-cream">AI Pricing</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">—</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">✓</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">✓</td>
              </tr>
              <tr className="border-b border-white/5">
                <td className="py-4 px-4 text-bnb-cream">Camera Integration</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">—</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">—</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">✓</td>
              </tr>
              <tr className="border-b border-white/5">
                <td className="py-4 px-4 text-bnb-cream">API Access</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">—</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">Basic</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">Advanced</td>
              </tr>
              <tr className="border-b border-white/5">
                <td className="py-4 px-4 text-bnb-cream">Support</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">Email</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">Priority (24h)</td>
                <td className="text-center py-4 px-4 text-bnb-silver/80">Dedicated</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mt-16 text-center">
        <h3 className="text-2xl font-bold text-bnb-cream mb-8">Frequently Asked Questions</h3>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="text-left">
            <h4 className="font-semibold text-bnb-cream mb-2">Can I change plans anytime?</h4>
            <p className="text-bnb-silver/60 text-sm">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
          </div>
          <div className="text-left">
            <h4 className="font-semibold text-bnb-cream mb-2">Is there a free trial?</h4>
            <p className="text-bnb-silver/60 text-sm">Professional plan comes with a 14-day free trial. No credit card required.</p>
          </div>
          <div className="text-left">
            <h4 className="font-semibold text-bnb-cream mb-2">What payment methods do you accept?</h4>
            <p className="text-bnb-silver/60 text-sm">We accept credit cards, debit cards, and M-Pesa for local payments.</p>
          </div>
          <div className="text-left">
            <h4 className="font-semibold text-bnb-cream mb-2">Can I cancel anytime?</h4>
            <p className="text-bnb-silver/60 text-sm">Yes, you can cancel your subscription anytime. Your access continues until the end of the billing period.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
