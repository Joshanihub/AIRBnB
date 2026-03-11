'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import Link from 'next/link';
import {
  DollarSign, TrendingUp, Download, ArrowUpRight, ArrowDownRight,
  Calendar, CreditCard, FileText, AlertCircle, CheckCircle,
  Clock, Loader2, RefreshCw, ChevronLeft, ChevronRight,
  BarChart3, Wallet, Shield
} from 'lucide-react';

interface EarningsSummary {
  totalRevenue: number;
  pendingPayouts: number;
  paidOut: number;
  thisMonthRevenue: number;
  lastMonthRevenue: number;
  occupancyRate: number;
  totalBookings: number;
}

interface Payment {
  id: number;
  amount: number;
  currency: string;
  status: string;
  paid_at: string | null;
  created_at: string;
  mpesa_transaction_id?: string;
  Booking?: {
    id: number;
    check_in: string;
    check_out: string;
    Room?: { id: number; name: string };
    users?: { name: string; email: string };
  };
}

interface Payout {
  id: number;
  amount: number;
  currency: string;
  status: string;
  provider: string;
  paid_at: string | null;
  created_at: string;
}

interface RevenueDataPoint {
  month: string;
  revenue: number;
  expenses: number;
}

const STATUS_COLORS: Record<string, string> = {
  paid: 'text-green-400 bg-green-500/10 border-green-500/20',
  completed: 'text-green-400 bg-green-500/10 border-green-500/20',
  pending: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  failed: 'text-red-400 bg-red-500/10 border-red-500/20',
  refunded: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
};

function StatCard({
  label, value, sub, icon: Icon, trend, color = 'text-bnb-accent'
}: {
  label: string; value: string; sub?: string; icon: any; trend?: number; color?: string;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5 border border-white/5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-bold ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
      <p className="text-xs text-bnb-silver/50 font-semibold uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-bold text-bnb-cream">{value}</p>
      {sub && <p className="text-xs text-bnb-silver/40 mt-1">{sub}</p>}
    </div>
  );
}

function SimpleBarChart({ data }: { data: RevenueDataPoint[] }) {
  if (!data.length) return null;
  const maxVal = Math.max(...data.map(d => Math.max(d.revenue, d.expenses)), 1);
  return (
    <div className="flex items-end gap-2 h-32">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
          <div className="w-full flex gap-0.5 items-end h-24">
            <div
              className="flex-1 bg-bnb-accent/60 rounded-t-sm transition-all"
              style={{ height: `${(d.revenue / maxVal) * 100}%` }}
              title={`Revenue: $${d.revenue}`}
            />
            <div
              className="flex-1 bg-red-500/40 rounded-t-sm transition-all"
              style={{ height: `${(d.expenses / maxVal) * 100}%` }}
              title={`Expenses: $${d.expenses}`}
            />
          </div>
          <span className="text-[9px] text-bnb-silver/40 truncate w-full text-center">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

export default function HostEarningsPage() {
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'payments' | 'payouts'>('payments');
  const [timeframe, setTimeframe] = useState('30days');
  const [page, setPage] = useState(1);
  const [totalPayments, setTotalPayments] = useState(0);
  const [payoutLoading, setPayoutLoading] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMsg, setPayoutMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const LIMIT = 10;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, paymentsRes, payoutsRes, reportsRes] = await Promise.allSettled([
        api.get('/host/dashboard-stats'),
        api.get('/host/payments', { params: { page, limit: LIMIT } }),
        api.get('/payments/payouts'),
        api.get('/host/reports-data', { params: { timeframe } }),
      ]);

      if (statsRes.status === 'fulfilled') {
        const s = statsRes.value.data;
        // Build summary from dashboard stats
        setSummary({
          totalRevenue: s.totalRevenue || 0,
          pendingPayouts: 0,
          paidOut: 0,
          thisMonthRevenue: s.revenueData?.slice(-1)[0]?.revenue || 0,
          lastMonthRevenue: s.revenueData?.slice(-2, -1)[0]?.revenue || 0,
          occupancyRate: s.occupancyRate || 0,
          totalBookings: s.totalBookings || 0,
        });
      }

      if (paymentsRes.status === 'fulfilled') {
        const d = paymentsRes.value.data;
        setPayments(d.payments || []);
        setTotalPayments(d.total || 0);
      }

      if (payoutsRes.status === 'fulfilled') {
        setPayouts(payoutsRes.value.data?.payouts || payoutsRes.value.data || []);
      }

      if (reportsRes.status === 'fulfilled') {
        setRevenueData(reportsRes.value.data?.revenueData || []);
      }
    } catch (err) {
      console.error('Failed to load earnings:', err);
    } finally {
      setLoading(false);
    }
  }, [page, timeframe]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleRequestPayout = async () => {
    const amt = parseFloat(payoutAmount);
    if (!amt || amt <= 0) {
      setPayoutMsg({ text: 'Enter a valid amount', ok: false });
      return;
    }
    setPayoutLoading(true);
    try {
      await api.post('/payments/payouts', {
        amount: amt,
        currency: 'USD',
        provider: 'mpesa',
        idempotency_key: `payout-${Date.now()}-${Math.random().toString(36).slice(2)}`
      }, {
        headers: { 'Idempotency-Key': `payout-${Date.now()}-${Math.random().toString(36).slice(2)}` }
      });
      setPayoutMsg({ text: 'Payout initiated! Funds will arrive within 24 hours.', ok: true });
      setPayoutAmount('');
      loadData();
    } catch (err: any) {
      setPayoutMsg({ text: err?.response?.data?.message || 'Payout failed. Please try again.', ok: false });
    } finally {
      setPayoutLoading(false);
      setTimeout(() => setPayoutMsg(null), 5000);
    }
  };

  const handleDownloadInvoice = async (paymentId: number) => {
    try {
      const res = await api.get(`/payments/${paymentId}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${paymentId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Invoice not available yet. It is generated after payment confirmation.');
    }
  };

  const monthlyTrend = summary && summary.lastMonthRevenue > 0
    ? ((summary.thisMonthRevenue - summary.lastMonthRevenue) / summary.lastMonthRevenue) * 100
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-8 w-48 bg-white/10 rounded animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl p-5 border border-white/5 h-28 animate-pulse bg-white/5" />
            ))}
          </div>
          <div className="glass-panel rounded-2xl p-6 border border-white/5 h-56 animate-pulse bg-white/5" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">Earnings & Payouts</h1>
            <p className="text-bnb-silver/50 text-sm mt-1">Track revenue, request payouts, and download tax docs</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={timeframe}
              onChange={e => setTimeframe(e.target.value)}
              className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
            >
              <option value="30days">Last 30 Days</option>
              <option value="quarterly">Last Quarter</option>
              <option value="yearly">Last Year</option>
            </select>
            <button onClick={loadData} className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Total Revenue"
              value={`$${(summary.totalRevenue / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={DollarSign}
              color="text-green-400"
              sub="All time earnings"
            />
            <StatCard
              label="This Month"
              value={`$${(summary.thisMonthRevenue / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={TrendingUp}
              trend={monthlyTrend}
              color="text-bnb-accent"
              sub="vs last month"
            />
            <StatCard
              label="Total Bookings"
              value={summary.totalBookings.toString()}
              icon={Calendar}
              color="text-blue-400"
              sub={`${summary.occupancyRate}% occupancy`}
            />
            <StatCard
              label="Payouts"
              value={payouts.filter(p => p.status === 'paid').length.toString()}
              icon={Wallet}
              color="text-purple-400"
              sub={`${payouts.filter(p => p.status === 'pending').length} pending`}
            />
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-bnb-cream">Revenue vs Expenses</h2>
              <div className="flex items-center gap-4 text-xs text-bnb-silver/60">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-bnb-accent/60" />
                  <span>Revenue</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-red-500/40" />
                  <span>Expenses</span>
                </div>
              </div>
            </div>
            {revenueData.length > 0 ? (
              <SimpleBarChart data={revenueData} />
            ) : (
              <div className="h-32 flex items-center justify-center text-bnb-silver/30 text-sm">
                <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-40" />
              </div>
            )}
          </div>

          {/* Payout Request */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-bnb-cream text-sm">Request Payout</h2>
                <p className="text-bnb-silver/40 text-xs">Funds via M-Pesa in 24h</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Amount (USD)</label>
                <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                  <span className="px-3 text-bnb-silver/50 text-sm font-bold">$</span>
                  <input
                    type="number"
                    min="1"
                    placeholder="0.00"
                    value={payoutAmount}
                    onChange={e => setPayoutAmount(e.target.value)}
                    className="flex-1 py-3 pr-3 bg-transparent text-bnb-cream text-sm outline-none placeholder:text-bnb-silver/20"
                  />
                </div>
              </div>

              <button
                onClick={handleRequestPayout}
                disabled={payoutLoading || !payoutAmount}
                className="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {payoutLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUpRight className="w-4 h-4" />}
                {payoutLoading ? 'Processing...' : 'Request Payout'}
              </button>

              {payoutMsg && (
                <div className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium ${payoutMsg.ok ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {payoutMsg.ok ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                  {payoutMsg.text}
                </div>
              )}

              <div className="pt-3 border-t border-white/5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-bnb-silver/50">Platform fee</span>
                  <span className="text-bnb-silver/70">3%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-bnb-silver/50">Processing time</span>
                  <span className="text-bnb-silver/70">24 hours</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-white/5">
            {(['payments', 'payouts'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-4 text-sm font-semibold capitalize transition-colors ${tab === t ? 'text-bnb-cream border-b-2 border-bnb-accent' : 'text-bnb-silver/50 hover:text-bnb-silver'}`}
              >
                {t === 'payments' ? `Guest Payments (${totalPayments})` : `Payout History (${payouts.length})`}
              </button>
            ))}
          </div>

          {tab === 'payments' && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-bnb-silver/40 text-xs uppercase tracking-widest">
                      <th className="px-6 py-4 text-left font-semibold">Guest / Property</th>
                      <th className="px-6 py-4 text-left font-semibold">Dates</th>
                      <th className="px-6 py-4 text-left font-semibold">Amount</th>
                      <th className="px-6 py-4 text-left font-semibold">Status</th>
                      <th className="px-6 py-4 text-left font-semibold">M-Pesa Ref</th>
                      <th className="px-6 py-4 text-center font-semibold">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-bnb-silver/30 text-sm">
                          No payments found for this period.
                        </td>
                      </tr>
                    ) : payments.map(p => (
                      <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-bnb-cream">{p.Booking?.users?.name || 'Guest'}</p>
                          <p className="text-bnb-silver/40 text-xs">{p.Booking?.Room?.name || `Booking #${p.Booking?.id}`}</p>
                        </td>
                        <td className="px-6 py-4 text-bnb-silver/60 text-xs">
                          {p.Booking?.check_in ? new Date(p.Booking.check_in).toLocaleDateString() : '—'}
                          {p.Booking?.check_out ? ` → ${new Date(p.Booking.check_out).toLocaleDateString()}` : ''}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-bnb-cream">${(p.amount / 100).toFixed(2)}</span>
                          <span className="text-bnb-silver/40 text-xs ml-1">{p.currency}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[p.status] || 'text-bnb-silver/60 bg-white/5 border-white/10'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-bnb-silver/40 text-xs font-mono">
                          {p.mpesa_transaction_id ? p.mpesa_transaction_id.slice(0, 12) + '...' : '—'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {p.status === 'paid' || p.status === 'completed' ? (
                            <button
                              onClick={() => handleDownloadInvoice(p.id)}
                              className="p-1.5 text-bnb-accent hover:text-bnb-cream transition-colors"
                              title="Download Invoice"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          ) : (
                            <Clock className="w-4 h-4 text-bnb-silver/20 mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPayments > LIMIT && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                  <span className="text-xs text-bnb-silver/40">
                    Showing {((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, totalPayments)} of {totalPayments}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-2 bg-white/5 border border-white/10 rounded-lg text-bnb-silver hover:text-bnb-cream disabled:opacity-30 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPage(p => p + 1)}
                      disabled={page * LIMIT >= totalPayments}
                      className="p-2 bg-white/5 border border-white/10 rounded-lg text-bnb-silver hover:text-bnb-cream disabled:opacity-30 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'payouts' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-bnb-silver/40 text-xs uppercase tracking-widest">
                    <th className="px-6 py-4 text-left font-semibold">Payout ID</th>
                    <th className="px-6 py-4 text-left font-semibold">Amount</th>
                    <th className="px-6 py-4 text-left font-semibold">Provider</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-left font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {payouts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-bnb-silver/30 text-sm">
                        No payouts yet. Request your first payout above.
                      </td>
                    </tr>
                  ) : payouts.map(p => (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 text-bnb-silver/60 font-mono text-xs">#{p.id}</td>
                      <td className="px-6 py-4 font-bold text-bnb-cream">
                        ${(p.amount / 100).toFixed(2)} <span className="text-bnb-silver/40 text-xs font-normal">{p.currency}</span>
                      </td>
                      <td className="px-6 py-4 text-bnb-silver/60 capitalize">{p.provider}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[p.status] || 'text-bnb-silver/60 bg-white/5 border-white/10'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-bnb-silver/40 text-xs">
                        {p.paid_at ? new Date(p.paid_at).toLocaleDateString() : new Date(p.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tax Documents Banner */}
        <div className="mt-6 glass-panel rounded-2xl border border-bnb-accent/20 bg-bnb-accent/[0.03] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent flex-shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-bnb-cream text-sm">Tax Documents & Annual Summary</p>
              <p className="text-bnb-silver/50 text-xs mt-0.5">Download your annual earnings statement for tax filing</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={async () => {
                try {
                  const year = new Date().getFullYear();
                  const res = await api.get(`/host/reports-data?timeframe=yearly`, { responseType: 'json' });
                  const data = res.data;
                  const csv = [
                    ['Month', 'Revenue', 'Expenses', 'Net'],
                    ...(data.revenueData || []).map((d: RevenueDataPoint) => [
                      d.month, d.revenue, d.expenses, d.revenue - d.expenses
                    ])
                  ].map(r => r.join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = `earnings-${year}.csv`; a.click();
                  URL.revokeObjectURL(url);
                } catch { alert('Failed to generate report'); }
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream text-sm font-semibold transition-all hover:border-white/20"
            >
              <FileText className="w-4 h-4" />
              Annual CSV
            </button>
            <Link href="/host/expenses">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-bnb-accent text-white rounded-xl text-sm font-semibold hover:bg-bnb-accent/90 transition-colors">
                <CreditCard className="w-4 h-4" />
                Manage Expenses
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
