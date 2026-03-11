'use client';

import { useEffect, useMemo, useState } from 'react';
import api from '@/services/api';
import { BarChart3, Users, Home, Calendar, CreditCard, TrendingUp, RefreshCw, AlertTriangle } from 'lucide-react';

type Overview = {
  users?: { total?: number; hosts?: number; clients?: number; superAdmins?: number };
  properties?: { total?: number; active?: number };
  bookings?: { total?: number; pending?: number; completed?: number };
  revenue?: { total?: number; currency?: string };
  subscriptions?: { active?: number };
};

function MetricCard({ label, value, icon: Icon, sub, color = 'default' }: {
  label: string; value: string | number; icon: any; sub?: string;
  color?: 'default' | 'green' | 'blue' | 'purple' | 'orange' | 'accent';
}) {
  const colors = {
    default: 'bg-bnb-silver/10 text-bnb-silver border-bnb-silver/20',
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    accent: 'bg-bnb-accent/10 text-bnb-accent border-bnb-accent/20',
  };
  return (
    <div className="glass-panel rounded-2xl p-5 border border-bnb-silver/10 hover:border-bnb-accent/20 transition-all duration-300">
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold text-bnb-cream mb-1">{value}</div>
      <div className="text-xs text-bnb-silver/60 uppercase tracking-widest font-medium">{label}</div>
      {sub && <div className="text-xs text-bnb-silver/40 mt-1">{sub}</div>}
    </div>
  );
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const response = await api.get('/auth/super-admin/overview');
      setOverview(response.data?.data || response.data);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Platform Analytics</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Live platform rollup from super-admin metrics.</p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* User Analytics */}
      <div>
        <h2 className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-4">User Metrics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard label="Total Users" value={(overview?.users?.total || 0).toLocaleString()} icon={Users} color="blue" />
          <MetricCard label="Total Hosts" value={(overview?.users?.hosts || 0).toLocaleString()} icon={Home} color="purple" />
          <MetricCard label="Total Clients" value={(overview?.users?.clients || 0).toLocaleString()} icon={Users} color="green" />
          <MetricCard label="Super Admins" value={(overview?.users?.superAdmins || 0).toLocaleString()} icon={Users} color="accent" />
        </div>
      </div>

      {/* Property Analytics */}
      <div>
        <h2 className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-4">Property Metrics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard label="Total Properties" value={(overview?.properties?.total || 0).toLocaleString()} icon={Home} color="blue"
            sub={`${overview?.properties?.active || 0} active`} />
          <MetricCard label="Active Properties" value={(overview?.properties?.active || 0).toLocaleString()} icon={Home} color="green" />
        </div>
      </div>

      {/* Booking Analytics */}
      <div>
        <h2 className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-4">Booking Metrics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard label="Total Bookings" value={(overview?.bookings?.total || 0).toLocaleString()} icon={Calendar} color="blue" />
          <MetricCard label="Pending Bookings" value={(overview?.bookings?.pending || 0).toLocaleString()} icon={Calendar} color="orange" />
          <MetricCard label="Completed Bookings" value={(overview?.bookings?.completed || 0).toLocaleString()} icon={Calendar} color="green" />
        </div>
      </div>

      {/* Revenue & Subscriptions */}
      <div>
        <h2 className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-4">Revenue & Subscriptions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            label="Total Revenue"
            value={`${overview?.revenue?.currency || 'USD'} ${(overview?.revenue?.total || 0).toLocaleString()}`}
            icon={TrendingUp}
            color="accent"
          />
          <MetricCard label="Active Subscriptions" value={(overview?.subscriptions?.active || 0).toLocaleString()} icon={CreditCard} color="green" />
        </div>
      </div>
    </div>
  );
}
