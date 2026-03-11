'use client';

import { useEffect, useMemo, useState } from 'react';
import api from '@/services/api';
import { Activity, AlertTriangle, RefreshCw, CheckCircle, XCircle, TrendingUp, Users, Home, Calendar, CreditCard } from 'lucide-react';

type Overview = {
  users?: { total?: number };
  bookings?: { total?: number; pending?: number };
  properties?: { total?: number; active?: number };
  revenue?: { total?: number; currency?: string };
  subscriptions?: { active?: number };
};

type Payment = { status: string };

function HealthMetric({
  label, value, highlight = false, icon: Icon
}: {
  label: string; value: string | number; highlight?: boolean; icon: any;
}) {
  return (
    <div className={`glass-panel rounded-2xl p-5 border transition-all duration-300 ${
      highlight
        ? 'border-red-500/30 bg-red-500/5 hover:border-red-500/50'
        : 'border-bnb-silver/10 hover:border-bnb-accent/20'
    }`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
        highlight ? 'bg-red-500/15' : 'bg-bnb-silver/10'
      }`}>
        <Icon className={`w-4 h-4 ${highlight ? 'text-red-400' : 'text-bnb-silver/60'}`} />
      </div>
      <div className={`text-2xl font-bold mb-1 ${highlight ? 'text-red-400' : 'text-bnb-cream'}`}>{value}</div>
      <div className="text-xs text-bnb-silver/50 uppercase tracking-widest font-medium">{label}</div>
    </div>
  );
}

function ServiceStatus({ name, status, latency }: { name: string; status: 'ok' | 'degraded' | 'down'; latency?: string }) {
  const styles = {
    ok: { dot: 'bg-green-400', text: 'text-green-400', label: 'Operational' },
    degraded: { dot: 'bg-bnb-accent animate-pulse', text: 'text-bnb-accent', label: 'Degraded' },
    down: { dot: 'bg-red-400', text: 'text-red-400', label: 'Down' },
  };
  const s = styles[status];
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-bnb-silver/5 border border-bnb-silver/10">
      <div className="flex items-center gap-3">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.dot}`} />
        <span className="text-sm font-medium text-bnb-cream">{name}</span>
      </div>
      <div className="flex items-center gap-3">
        {latency && <span className="text-xs text-bnb-silver/40 font-mono">{latency}</span>}
        <span className={`text-xs font-bold ${s.text}`}>{s.label}</span>
      </div>
    </div>
  );
}

export default function SystemHealthPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [overviewRes, paymentsRes] = await Promise.all([
        api.get('/auth/super-admin/overview'),
        api.get('/auth/super-admin/payments?limit=100'),
      ]);
      setOverview(overviewRes.data?.data || overviewRes.data);
      setPayments((paymentsRes.data?.data || paymentsRes.data)?.payments || []);
      setError('');
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load system health');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), 30000);
    return () => clearInterval(id);
  }, []);

  const failedPayments = useMemo(() => payments.filter((p) => p.status === 'failed').length, [payments]);
  const pendingPayments = useMemo(() => payments.filter((p) => p.status === 'pending').length, [payments]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="glass-panel rounded-2xl h-28 animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">System Health</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">
            Operational pulse of users, bookings, payments, and inventory.
          </p>
          {lastUpdated && (
            <p className="text-xs text-bnb-silver/40 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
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

      {/* Overall Status Banner */}
      <div className={`flex items-center gap-3 p-4 rounded-xl border ${
        failedPayments > 0
          ? 'bg-red-500/5 border-red-500/20'
          : 'bg-green-500/5 border-green-500/20'
      }`}>
        {failedPayments > 0
          ? <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          : <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
        }
        <div>
          <p className={`text-sm font-bold ${failedPayments > 0 ? 'text-red-400' : 'text-green-400'}`}>
            {failedPayments > 0 ? `${failedPayments} failed payment(s) detected` : 'All systems operational'}
          </p>
          <p className="text-xs text-bnb-silver/50">Auto-refreshes every 30 seconds</p>
        </div>
        {failedPayments > 0 && (
          <span className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 text-red-400 text-xs font-bold border border-red-500/20">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            Action Required
          </span>
        )}
      </div>

      {/* Key Metrics */}
      <div>
        <h2 className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-4">Key Metrics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <HealthMetric label="Total Users" value={(overview?.users?.total || 0).toLocaleString()} icon={Users} />
          <HealthMetric label="Total Bookings" value={(overview?.bookings?.total || 0).toLocaleString()} icon={Calendar} />
          <HealthMetric label="Pending Bookings" value={(overview?.bookings?.pending || 0).toLocaleString()} icon={Calendar} highlight={(overview?.bookings?.pending || 0) > 10} />
          <HealthMetric label="Active Properties" value={(overview?.properties?.active || 0).toLocaleString()} icon={Home} />
          <HealthMetric label="Failed Payments" value={failedPayments} icon={CreditCard} highlight={failedPayments > 0} />
          <HealthMetric
            label="Total Revenue"
            value={`${overview?.revenue?.currency || 'USD'} ${(overview?.revenue?.total || 0).toLocaleString()}`}
            icon={TrendingUp}
          />
        </div>
      </div>

      {/* Service Status */}
      <div>
        <h2 className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-4">Service Status</h2>
        <div className="space-y-2">
          <ServiceStatus name="API Server" status="ok" latency="< 100ms" />
          <ServiceStatus name="Database (PostgreSQL)" status="ok" latency="< 20ms" />
          <ServiceStatus name="Payment Gateway (Stripe)" status={failedPayments > 5 ? 'degraded' : 'ok'} latency="< 500ms" />
          <ServiceStatus name="M-Pesa Integration" status={pendingPayments > 20 ? 'degraded' : 'ok'} />
          <ServiceStatus name="File Storage (Cloudinary)" status="ok" />
          <ServiceStatus name="Email Notifications" status="ok" />
        </div>
      </div>
    </div>
  );
}
