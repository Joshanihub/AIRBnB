'use client';

import { useState } from 'react';
import { Check, Zap, Shield, Crown, ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

const tiers = [
  {
    name: 'Essential',
    id: 'tier-essential',
    price: '$0',
    description: 'Perfect for individual hosts managing a single property.',
    features: ['1 Property Listing', 'Basic Analytics', 'Manual Payouts', 'Standard Support'],
    mostPopular: false,
    icon: Shield,
  },
  {
    name: 'Professional',
    id: 'tier-pro',
    price: '$29',
    description: 'Advanced tools for growing portfolios and professional hosts.',
    features: [
      'Up to 5 Property Listings',
      'Smart Pricing Engine (AI)',
      'Automated Tax Reporting',
      'Priority Support',
      'Advanced CRM Tools',
    ],
    mostPopular: true,
    icon: Zap,
  },
  {
    name: 'Enterprise',
    id: 'tier-enterprise',
    price: '$99',
    description: 'Scale your management business with unlimited power.',
    features: [
      'Unlimited Property Listings',
      'AI Guest Concierge',
      'Custom API Access',
      'Dedicated Account Manager',
      'White-label Reports',
    ],
    mostPopular: false,
    icon: Crown,
  },
];

export default function SubscriptionPage() {
  const [currentTier, setCurrentTier] = useState('tier-essential');

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Subscription Plans</h1>
        <p className="text-sm font-medium text-bnb-silver/40 mt-1">Unlock advanced features to scale your property management business.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={clsx(
              "glass-panel p-8 rounded-[40px] border flex flex-col relative transition-all duration-500",
              tier.mostPopular ? "border-bnb-accent bg-bnb-accent/[0.02] scale-105 z-10 shadow-2xl shadow-bnb-accent/10" : "border-white/5 hover:border-white/10",
              currentTier === tier.id && "ring-2 ring-bnb-accent ring-offset-4 ring-offset-bnb-dark"
            )}
          >
            {tier.mostPopular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-bnb-accent text-bnb-cream text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                Most Popular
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
                <p className="text-bnb-accent font-bold">{tier.price}<span className="text-bnb-silver/40 text-xs font-medium ml-1">/ month</span></p>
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
                !tier.mostPopular && "border border-white/10 hover:bg-white/5"
              )}
              onClick={() => setCurrentTier(tier.id)}
            >
              {currentTier === tier.id ? 'Current Plan' : 'Select Plan'}
              {currentTier !== tier.id && <ArrowRight size={16} />}
            </Button>
          </div>
        ))}
      </div>

      {/* Advanced Features Preview */}
      <div className="glass-panel p-10 rounded-[40px] border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity">
           <Star size={120} className="text-bnb-accent" />
        </div>
        <div className="max-w-2xl relative z-10">
          <h2 className="text-2xl font-bold text-bnb-cream tracking-tight mb-4">Enterprise Intelligence Preview</h2>
          <p className="text-bnb-silver/60 leading-relaxed mb-8">
            The Enterprise plan gives you access to our proprietary AI Guest Concierge. It handles 90% of guest inquiries automatically, provides local recommendations, and manages check-in instructions in 12+ languages.
          </p>
          <div className="flex gap-4">
             <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest mb-1">Avg. Response Time</p>
                <p className="text-2xl font-bold text-bnb-cream">&lt; 30 Seconds</p>
             </div>
             <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest mb-1">Guest Satisfaction</p>
                <p className="text-2xl font-bold text-bnb-cream">98.4%</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
