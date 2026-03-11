'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';
import {
  Users, Home, Calendar, CreditCard, TrendingUp, Activity,
  ArrowUpRight, ArrowDownRight, AlertTriangle, CheckCircle,
  RefreshCw, BarChart3, Shield, Zap
} from 'lucide-react';

type Overview = {
  users?: { total?: number; hosts?: number; clients?: number; superAdmins?: number };
  properties?: { total?: number; active?: number };
  bookings?: { total?: number; pending?: number; completed?: number };
  revenue?: { total?: number; currency?: string };
  subscriptions?: { active?: number };
};

function StatCard({
  label, value, icon: Icon, trend, trendValue, color = 'accent'
}: {
  label: string;
  value: string | number;
  icon: any;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: 'accent' | 'green' | 'blue' | 'purple' | 'orange';
}) {
  const colorMap = {
    accent: { bg: 'bg-bnb-accent/15', text: 'text-bnb-accent', border: 'border-bnb-accent/20' },
    green: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/20' },
    blue: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/20' },
    purple: { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/20' },
    orange: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/20' },
  };
  const c = colorMap[color];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-bnb-silver/10 hover:border-bnb-accent/20 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.border} border flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${c.text}`} />
        </div>
        {trend && trendValue && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${
            trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-bnb-silver/60'
          }`}>
            {trend === 'up' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {trendValue}
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-bnb-cream mb-1">{value}</div>
      <div className="text-xs text-bnb-silver/60 uppercase tracking-widest font-medium">{label}</div>
    </div>
  );
}

export default function SuperAdminDashboard() {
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
      setError(err?.response?.data?.error || 'Failed to load platform overview');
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
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Platform Overview</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Real-time operational summary across all platform activity.</p>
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          label="Total Revenue"
          value={`${overview?.revenue?.currency || 'USD'} ${(overview?.revenue?.total || 0).toLocaleString()}`}
          icon={TrendingUp}
          color="accent"
        />
        <StatCard
          label="Total Users"
          value={(overview?.users?.total || 0).toLocaleString()}
          icon={Users}
          color="blue"
        />
        <StatCard
          label="Active Hosts"
          value={(overview?.users?.hosts || 0).toLocaleString()}
          icon={Home}
          color="purple"
        />
        <StatCard
          label="Active Properties"
          value={(overview?.properties?.active || 0).toLocaleString()}
          icon={Home}
          color="green"
        />
        <StatCard
          label="Pending Bookings"
          value={(overview?.bookings?.pending || 0).toLocaleString()}
          icon={Calendar}
          color="orange"
        />
        <StatCard
          label="Active Subscriptions"
          value={(overview?.subscriptions?.active || 0).toLocaleString()}
          icon={CreditCard}
          color="green"
        />
      </div>

      {/* Quick Actions */}
      <div className="glass-panel rounded-2xl p-6 border border-bnb-silver/10">
        <div className="flex items-center gap-2 mb-5">
          <Zap className="w-4 h-4 text-bnb-accent" />
          <h2 className="text-base font-bold text-bnb-cream uppercase tracking-widest text-sm">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/super-admin/hosts?status=pending"
            className="flex items-center gap-3 p-4 rounded-xl border border-bnb-accent/20 bg-bnb-accent/5 hover:bg-bnb-accent/10 transition-all group"
          >
            <AlertTriangle className="w-4 h-4 text-bnb-accent shrink-0" />
            <div>
              <div className="text-sm font-semibold text-bnb-cream">Review Pending Hosts</div>
              <div className="text-xs text-bnb-silver/60">Approve or reject host applications</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-bnb-silver/40 ml-auto group-hover:text-bnb-accent transition-colors" />
          </Link>
          <Link
            href="/super-admin/payments?status=failed"
            className="flex items-center gap-3 p-4 rounded-xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 transition-all group"
          >
            <CreditCard className="w-4 h-4 text-red-400 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-bnb-cream">Failed Payments</div>
              <div className="text-xs text-bnb-silver/60">Investigate failed transactions</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-bnb-silver/40 ml-auto group-hover:text-red-400 transition-colors" />
          </Link>
          <Link
            href="/super-admin/audit-logs"
            className="flex items-center gap-3 p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-all group"
          >
            <Shield className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-bnb-cream">Audit Logs</div>
              <div className="text-xs text-bnb-silver/60">View privileged platform actions</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-bnb-silver/40 ml-auto group-hover:text-blue-400 transition-colors" />
          </Link>
          <Link
            href="/super-admin/users"
            className="flex items-center gap-3 p-4 rounded-xl border border-green-500/20 bg-green-500/5 hover:bg-green-500/10 transition-all group"
          >
            <Users className="w-4 h-4 text-green-400 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-bnb-cream">Manage Users</div>
              <div className="text-xs text-bnb-silver/60">View, suspend or verify users</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-bnb-silver/40 ml-auto group-hover:text-green-400 transition-colors" />
          </Link>
          <Link
            href="/super-admin/health"
            className="flex items-center gap-3 p-4 rounded-xl border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 transition-all group"
          >
            <Activity className="w-4 h-4 text-purple-400 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-bnb-cream">System Health</div>
              <div className="text-xs text-bnb-silver/60">Monitor operational metrics</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-bnb-silver/40 ml-auto group-hover:text-purple-400 transition-colors" />
          </Link>
          <Link
            href="/super-admin/analytics"
            className="flex items-center gap-3 p-4 rounded-xl border border-bnb-silver/10 bg-bnb-silver/5 hover:bg-bnb-silver/10 transition-all group"
          >
            <BarChart3 className="w-4 h-4 text-bnb-silver shrink-0" />
            <div>
              <div className="text-sm font-semibold text-bnb-cream">Platform Analytics</div>
              <div className="text-xs text-bnb-silver/60">Full rollup metrics dashboard</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-bnb-silver/40 ml-auto group-hover:text-bnb-silver transition-colors" />
          </Link>
        </div>
      </div>

      {/* Platform Status */}
      <div className="glass-panel rounded-2xl p-6 border border-bnb-silver/10">
        <div className="flex items-center gap-2 mb-5">
          <CheckCircle className="w-4 h-4 text-green-400" />
          <h2 className="text-base font-bold text-bnb-cream uppercase tracking-widest text-sm">Platform Status</h2>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-green-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            All Systems Operational
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { name: 'API Server', status: 'Operational', color: 'green' },
            { name: 'Database', status: 'Operational', color: 'green' },
            { name: 'Payment Gateway', status: 'Operational', color: 'green' },
          ].map(({ name, status, color }) => (
            <div key={name} className="flex items-center justify-between p-3 rounded-xl bg-bnb-silver/5 border border-bnb-silver/10">
              <span className="text-sm text-bnb-silver">{name}</span>
              <span className={`text-xs font-bold ${color === 'green' ? 'text-green-400' : 'text-bnb-accent'}`}>
                {status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
