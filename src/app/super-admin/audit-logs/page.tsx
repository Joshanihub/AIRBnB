'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import { Shield, RefreshCw, AlertTriangle, Search, Filter, Clock } from 'lucide-react';

type AuditLog = {
  id: number;
  action: string;
  entity: string;
  created_at: string;
  metadata?: any;
  users?: { name?: string; email?: string; role?: string };
};

const ACTION_COLORS: Record<string, string> = {
  'HOST_APPROVED': 'bg-green-500/15 text-green-400 border-green-500/20',
  'HOST_SUSPENDED': 'bg-red-500/15 text-red-400 border-red-500/20',
  'USER_SUSPENDED': 'bg-red-500/15 text-red-400 border-red-500/20',
  'PROPERTY_APPROVED': 'bg-green-500/15 text-green-400 border-green-500/20',
  'PROPERTY_FEATURED': 'bg-bnb-accent/15 text-bnb-accent border-bnb-accent/20',
  'BOOKING_REFUNDED': 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  'PAYMENT_REVIEWED': 'bg-purple-500/15 text-purple-400 border-purple-500/20',
};

export default function SuperAdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');

  const load = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/super-admin/audit-logs?limit=200');
      const payload = response.data?.data || response.data;
      setLogs(payload?.logs || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const entities = [...new Set(logs.map(l => l.entity).filter(Boolean))];

  const filtered = logs.filter(log => {
    const matchEntity = entityFilter === 'all' || log.entity === entityFilter;
    const matchSearch = !searchTerm ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.users?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.users?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchEntity && matchSearch;
  });

  const formatDate = (d: string) => {
    const date = new Date(d);
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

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
          <h1 className="text-2xl font-bold text-bnb-cream">Audit Logs</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Trace all privileged platform actions and overrides.</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Total Events</div>
          <div className="text-xl font-bold text-bnb-cream">{logs.length}</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Filtered</div>
          <div className="text-xl font-bold text-bnb-cream">{filtered.length}</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Entity Types</div>
          <div className="text-xl font-bold text-bnb-cream">{entities.length}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input type="text" placeholder="Search by action, entity, or actor..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-bnb-silver/40" />
            <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)}
              className="px-3 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors">
              <option value="all">All Entities</option>
              {entities.map(e => <option key={e} value={e}>{e}</option>)}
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
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Time</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Actor</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Action</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bnb-silver/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center">
                    <Shield className="w-8 h-8 text-bnb-silver/20 mx-auto mb-2" />
                    <p className="text-bnb-silver/40 text-sm">No audit logs found</p>
                  </td>
                </tr>
              ) : filtered.map((log) => (
                <tr key={log.id} className="hover:bg-bnb-silver/5 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3 text-bnb-silver/30 shrink-0" />
                      <span className="text-xs text-bnb-silver/60 font-mono">{formatDate(log.created_at)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-xs text-bnb-silver/80">{log.users?.name || log.users?.email || 'System'}</div>
                    {log.users?.role && <div className="text-[10px] text-bnb-silver/40 capitalize">{log.users.role.toLowerCase()}</div>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      ACTION_COLORS[log.action] || 'bg-bnb-silver/10 text-bnb-silver border-bnb-silver/20'
                    }`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-bnb-silver/60 font-mono">{log.entity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
