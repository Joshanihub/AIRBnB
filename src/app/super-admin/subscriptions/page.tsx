'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';
import { CreditCard, AlertTriangle, RefreshCw, CheckCircle, XCircle, ExternalLink } from 'lucide-react';

type Plan = {
  id: number;
  name: string;
  price: number;
  currency: string;
  interval: string;
  description?: string;
  is_active: boolean;
  features?: string[];
};

const PLAN_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Starter: { bg: 'bg-bnb-silver/10', text: 'text-bnb-silver', border: 'border-bnb-silver/20' },
  Pro: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  Business: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
  Enterprise: { bg: 'bg-bnb-accent/10', text: 'text-bnb-accent', border: 'border-bnb-accent/20' },
};

export default function SuperAdminSubscriptionsPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const response = await api.get('/subscriptions/plans');
      setPlans(Array.isArray(response.data) ? response.data : (response.data?.data || []));
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="glass-panel rounded-2xl h-48 animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Subscriptions</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Current platform plans and billing tiers.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link href="/admin/settings/subscription"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-accent text-white text-sm font-semibold hover:bg-bnb-accent/90 transition-colors">
            <ExternalLink className="w-4 h-4" />
            Billing Settings
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Total Plans</div>
          <div className="text-xl font-bold text-bnb-cream">{plans.length}</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-green-500/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Active Plans</div>
          <div className="text-xl font-bold text-green-400">{plans.filter(p => p.is_active).length}</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Inactive Plans</div>
          <div className="text-xl font-bold text-bnb-silver/60">{plans.filter(p => !p.is_active).length}</div>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const colors = PLAN_COLORS[plan.name] || PLAN_COLORS.Starter;
          return (
            <div key={plan.id}
              className="glass-panel rounded-2xl p-6 border border-bnb-silver/10 hover:border-bnb-accent/20 transition-all duration-300 flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-xl ${colors.bg} ${colors.border} border flex items-center justify-center`}>
                  <CreditCard className={`w-5 h-5 ${colors.text}`} />
                </div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                  plan.is_active
                    ? 'bg-green-500/15 text-green-400 border-green-500/20'
                    : 'bg-bnb-silver/10 text-bnb-silver/50 border-bnb-silver/20'
                }`}>
                  {plan.is_active ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {plan.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div>
                <h3 className={`text-lg font-bold ${colors.text} mb-1`}>{plan.name}</h3>
                <p className="text-sm text-bnb-silver/60">{plan.description || 'No description provided'}</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-bnb-cream">{plan.currency} {plan.price.toLocaleString()}</span>
                <span className="text-sm text-bnb-silver/50">/ {plan.interval}</span>
              </div>

              {plan.features && plan.features.length > 0 && (
                <ul className="space-y-1.5">
                  {plan.features.slice(0, 5).map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-bnb-silver/70">
                      <CheckCircle className="w-3.5 h-3.5 text-green-400 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {plans.length === 0 && (
        <div className="text-center py-20">
          <CreditCard className="w-12 h-12 text-bnb-silver/20 mx-auto mb-3" />
          <p className="text-bnb-silver/40">No subscription plans found.</p>
          <p className="text-bnb-silver/30 text-sm mt-1">Configure plans via the billing settings.</p>
        </div>
      )}
    </div>
  );
}
