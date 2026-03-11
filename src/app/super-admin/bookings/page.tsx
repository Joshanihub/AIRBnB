'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import { Calendar, AlertTriangle, RefreshCw, Check, XCircle, DollarSign, Filter, Search } from 'lucide-react';

type Booking = {
  id: number;
  status: string;
  total_amount: number;
  currency?: string;
  check_in?: string;
  check_out?: string;
  users?: { name?: string; email?: string };
  Room?: { id: number; name?: string };
};

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const map: Record<string, string> = {
    confirmed: 'bg-green-500/15 text-green-400 border-green-500/20',
    completed: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    pending: 'bg-bnb-accent/15 text-bnb-accent border-bnb-accent/20',
    cancelled: 'bg-red-500/15 text-red-400 border-red-500/20',
    refunded: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${map[s] || 'bg-bnb-silver/10 text-bnb-silver border-bnb-silver/20'}`}>
      {s}
    </span>
  );
}

export default function SuperAdminBookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/super-admin/bookings?limit=100');
      const payload = response.data?.data || response.data;
      setItems(payload?.bookings || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const runAction = async (id: number, action: 'approve' | 'refund') => {
    try {
      setActionLoading(id);
      await api.post(`/auth/super-admin/bookings/${id}/${action}`, action === 'refund' ? { reason: 'Admin initiated' } : {});
      await load();
    } catch {
      alert(`Failed to ${action} booking`);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';

  const filtered = items.filter(b => {
    const matchStatus = statusFilter === 'all' || b.status.toLowerCase() === statusFilter;
    const matchSearch = !searchTerm ||
      String(b.id).includes(searchTerm) ||
      b.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.users?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.Room?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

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
          <h1 className="text-2xl font-bold text-bnb-cream">Booking Oversight</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Approve or refund platform bookings.</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {['all', 'pending', 'confirmed', 'completed'].map(s => (
          <div key={s} className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
            <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1 capitalize">{s === 'all' ? 'Total' : s}</div>
            <div className="text-xl font-bold text-bnb-cream">
              {s === 'all' ? items.length : items.filter(b => b.status.toLowerCase() === s).length}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input type="text" placeholder="Search by ID, guest, or property..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-bnb-silver/40" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors">
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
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
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Booking</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Guest</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden md:table-cell">Dates</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Amount</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Status</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bnb-silver/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Calendar className="w-8 h-8 text-bnb-silver/20 mx-auto mb-2" />
                    <p className="text-bnb-silver/40 text-sm">No bookings found</p>
                  </td>
                </tr>
              ) : filtered.map((booking) => (
                <tr key={booking.id} className="hover:bg-bnb-silver/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-bnb-cream">#{booking.id}</div>
                        <div className="text-xs text-bnb-silver/40">{booking.Room?.name || 'No listing'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-bnb-silver/70">
                    {booking.users?.name || booking.users?.email || <span className="text-bnb-silver/30">Unknown</span>}
                  </td>
                  <td className="px-5 py-4 text-xs text-bnb-silver/60 hidden md:table-cell">
                    {formatDate(booking.check_in)} → {formatDate(booking.check_out)}
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-bold text-bnb-cream">
                      {booking.currency || 'USD'} {booking.total_amount?.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => runAction(booking.id, 'approve')}
                        disabled={actionLoading === booking.id}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20 transition-colors disabled:opacity-40"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => runAction(booking.id, 'refund')}
                        disabled={actionLoading === booking.id}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors disabled:opacity-40"
                      >
                        <DollarSign className="w-3 h-3" /> Refund
                      </button>
                    </div>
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
