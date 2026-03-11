'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import { CreditCard, AlertTriangle, RefreshCw, Search, Filter, CheckCircle, XCircle, Clock } from 'lucide-react';

type Payment = {
  id: number;
  status: string;
  amount: number;
  currency?: string;
  provider?: string;
  mpesa_transaction_id?: string;
  created_at?: string;
  Booking?: {
    id: number;
    users?: { name?: string; email?: string };
    Room?: { name?: string };
  };
};

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const map: Record<string, { cls: string; icon: any }> = {
    completed: { cls: 'bg-green-500/15 text-green-400 border-green-500/20', icon: CheckCircle },
    success: { cls: 'bg-green-500/15 text-green-400 border-green-500/20', icon: CheckCircle },
    failed: { cls: 'bg-red-500/15 text-red-400 border-red-500/20', icon: XCircle },
    pending: { cls: 'bg-bnb-accent/15 text-bnb-accent border-bnb-accent/20', icon: Clock },
    refunded: { cls: 'bg-blue-500/15 text-blue-400 border-blue-500/20', icon: RefreshCw },
  };
  const cfg = map[s] || { cls: 'bg-bnb-silver/10 text-bnb-silver border-bnb-silver/20', icon: Clock };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${cfg.cls}`}>
      <Icon className="w-3 h-3" />
      {s}
    </span>
  );
}

export default function SuperAdminPaymentsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/super-admin/payments?limit=100');
      const payload = response.data?.data || response.data;
      setItems(payload?.payments || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = items.filter(p => {
    const matchStatus = statusFilter === 'all' || p.status.toLowerCase() === statusFilter;
    const matchSearch = !searchTerm ||
      String(p.id).includes(searchTerm) ||
      p.Booking?.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.Booking?.users?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.mpesa_transaction_id?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalAmount = filtered.reduce((sum, p) => sum + (p.amount || 0), 0);
  const failedCount = filtered.filter(p => p.status.toLowerCase() === 'failed').length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
        <div className="glass-panel rounded-2xl h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Payments</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Track status, provider IDs, and booking links.</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-2">Total Transactions</div>
          <div className="text-2xl font-bold text-bnb-cream">{filtered.length}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-2">Total Volume</div>
          <div className="text-2xl font-bold text-bnb-cream">{totalAmount.toLocaleString()}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-red-500/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-2">Failed</div>
          <div className={`text-2xl font-bold ${failedCount > 0 ? 'text-red-400' : 'text-bnb-cream'}`}>{failedCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input type="text" placeholder="Search by ID, guest, or reference..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-bnb-silver/40" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors">
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="glass-panel rounded-2xl border border-bnb-silver/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-bnb-silver/10">
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Payment</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Booking</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Guest</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Amount</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Status</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden md:table-cell">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bnb-silver/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <CreditCard className="w-8 h-8 text-bnb-silver/20 mx-auto mb-2" />
                    <p className="text-bnb-silver/40 text-sm">No payments found</p>
                  </td>
                </tr>
              ) : filtered.map((payment) => (
                <tr key={payment.id} className="hover:bg-bnb-silver/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-bnb-accent/10 flex items-center justify-center shrink-0">
                        <CreditCard className="w-3.5 h-3.5 text-bnb-accent" />
                      </div>
                      <span className="text-sm font-semibold text-bnb-cream">#{payment.id}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-bnb-silver/70">
                    {payment.Booking?.id ? (
                      <div>
                        <div>Booking #{payment.Booking.id}</div>
                        {payment.Booking?.Room?.name && <div className="text-xs text-bnb-silver/40">{payment.Booking.Room.name}</div>}
                      </div>
                    ) : <span className="text-bnb-silver/30">N/A</span>}
                  </td>
                  <td className="px-5 py-4 text-sm text-bnb-silver/70">
                    {payment.Booking?.users?.name || payment.Booking?.users?.email || <span className="text-bnb-silver/30">Unknown</span>}
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-bold text-bnb-cream">
                      {payment.currency || 'USD'} {payment.amount?.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="px-5 py-4 text-xs text-bnb-silver/50 hidden md:table-cell font-mono">
                    {payment.mpesa_transaction_id || <span className="text-bnb-silver/30">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
