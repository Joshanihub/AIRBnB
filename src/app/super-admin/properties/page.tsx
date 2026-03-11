'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import { Home, AlertTriangle, RefreshCw, Search, Filter, CheckCircle, XCircle, Star } from 'lucide-react';

type Property = {
  id: number;
  name: string;
  address?: string;
  is_published: boolean;
  is_active: boolean;
  is_spotlight?: boolean;
  users?: { name?: string; email?: string };
};

export default function SuperAdminPropertiesPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/super-admin/properties?limit=100');
      const payload = response.data?.data || response.data;
      setItems(payload?.properties || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const runAction = async (id: number, action: 'approve' | 'suspend' | 'feature') => {
    try {
      setActionLoading(id);
      await api.post(`/auth/super-admin/properties/${id}/${action}`);
      await load();
    } catch {
      alert(`Failed to ${action} property`);
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = items.filter(p => {
    const matchStatus = statusFilter === 'all' ||
      (statusFilter === 'published' && p.is_published) ||
      (statusFilter === 'draft' && !p.is_published) ||
      (statusFilter === 'featured' && p.is_spotlight);
    const matchSearch = !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.users?.name?.toLowerCase().includes(searchTerm.toLowerCase());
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
          <h1 className="text-2xl font-bold text-bnb-cream">Property Management</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Approve, suspend, and feature listings.</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-4 border border-bnb-silver/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Total</div>
          <div className="text-xl font-bold text-bnb-cream">{items.length}</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-green-500/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Published</div>
          <div className="text-xl font-bold text-green-400">{items.filter(p => p.is_published).length}</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-bnb-accent/10">
          <div className="text-xs text-bnb-silver/50 uppercase tracking-widest mb-1">Featured</div>
          <div className="text-xl font-bold text-bnb-accent">{items.filter(p => p.is_spotlight).length}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input type="text" placeholder="Search by name, address, or host..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-bnb-silver/40" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors">
              <option value="all">All Properties</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="featured">Featured</option>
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
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Property</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden md:table-cell">Host</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Status</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bnb-silver/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center">
                    <Home className="w-8 h-8 text-bnb-silver/20 mx-auto mb-2" />
                    <p className="text-bnb-silver/40 text-sm">No properties found</p>
                  </td>
                </tr>
              ) : filtered.map((property) => (
                <tr key={property.id} className="hover:bg-bnb-silver/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
                        <Home className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-bnb-cream">{property.name}</div>
                        <div className="text-xs text-bnb-silver/40">{property.address || 'No address'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-bnb-silver/70 hidden md:table-cell">
                    {property.users?.name || property.users?.email || <span className="text-bnb-silver/30">Unknown</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        property.is_published
                          ? 'bg-green-500/15 text-green-400 border-green-500/20'
                          : 'bg-bnb-silver/10 text-bnb-silver/60 border-bnb-silver/20'
                      }`}>
                        {property.is_published ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {property.is_published ? 'Published' : 'Draft'}
                      </span>
                      {property.is_spotlight && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-bnb-accent/15 text-bnb-accent border border-bnb-accent/20">
                          <Star className="w-3 h-3" /> Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => runAction(property.id, 'approve')} disabled={actionLoading === property.id}
                        className="px-2.5 py-1 text-xs rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20 transition-colors disabled:opacity-40">
                        Approve
                      </button>
                      <button onClick={() => runAction(property.id, 'feature')} disabled={actionLoading === property.id}
                        className="px-2.5 py-1 text-xs rounded-lg bg-bnb-accent/10 text-bnb-accent hover:bg-bnb-accent/20 border border-bnb-accent/20 transition-colors disabled:opacity-40">
                        {property.is_spotlight ? 'Unfeature' : 'Feature'}
                      </button>
                      <button onClick={() => runAction(property.id, 'suspend')} disabled={actionLoading === property.id}
                        className="px-2.5 py-1 text-xs rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors disabled:opacity-40">
                        Suspend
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
