'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import {
  Users, Plus, Trash2, Mail, Phone, Shield, CheckCircle,
  AlertTriangle, Loader2, RefreshCw, Home, Calendar, DollarSign,
  Settings, XCircle, Search
} from 'lucide-react';

interface CoHost {
  id: number;
  user_id: number;
  property_id?: number;
  permissions: string[];
  status: string;
  created_at: string;
  user?: { id: number; name: string; email: string; phone?: string; profile_picture_url?: string; trust_score?: number };
  property?: { id: number; name: string };
}

interface Property {
  id: number;
  name: string;
}

const PERMISSION_OPTIONS = [
  { key: 'manage_calendar', label: 'Manage Calendar', icon: Calendar, description: 'Block dates & update availability' },
  { key: 'view_bookings', label: 'View Bookings', icon: Home, description: 'See all guest reservations' },
  { key: 'message_guests', label: 'Message Guests', icon: Mail, description: 'Communicate with guests' },
  { key: 'manage_pricing', label: 'Manage Pricing', icon: DollarSign, description: 'Edit nightly rates & rules' },
  { key: 'full_access', label: 'Full Access', icon: Shield, description: 'All permissions above' },
];

export default function CoHostPage() {
  const [coHosts, setCoHosts] = useState<CoHost[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const [form, setForm] = useState({
    email: '',
    property_id: '',
    permissions: ['view_bookings', 'manage_calendar', 'message_guests'] as string[],
  });

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [propsRes, cohostsRes] = await Promise.allSettled([
        api.get('/host/properties'),
        api.get('/host/cohosts'),
      ]);

      if (propsRes.status === 'fulfilled') {
        const data = Array.isArray(propsRes.value.data) ? propsRes.value.data : [];
        setProperties(data.map((p: any) => ({ id: p.id, name: p.name })));
        if (data.length > 0 && !form.property_id) {
          setForm(f => ({ ...f, property_id: String(data[0].id) }));
        }
      }

      if (cohostsRes.status === 'fulfilled') {
        setCoHosts(cohostsRes.value.data?.cohosts || cohostsRes.value.data || []);
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, [form.property_id]);

  useEffect(() => { loadData(); }, [loadData]);

  const togglePermission = (perm: string) => {
    if (perm === 'full_access') {
      setForm(f => ({ ...f, permissions: f.permissions.includes('full_access') ? [] : ['full_access'] }));
      return;
    }
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(perm)
        ? f.permissions.filter(p => p !== perm && p !== 'full_access')
        : [...f.permissions.filter(p => p !== 'full_access'), perm]
    }));
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.property_id || form.permissions.length === 0) {
      showToast('Please fill all required fields and select at least one permission.', false);
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/host/cohosts', {
        email: form.email.trim(),
        property_id: parseInt(form.property_id),
        permissions: form.permissions,
      });
      showToast('Co-host invitation sent!');
      setForm(f => ({ ...f, email: '', permissions: ['view_bookings', 'manage_calendar', 'message_guests'] }));
      setShowInviteForm(false);
      loadData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to invite co-host. Ensure they have an account.', false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (coHostId: number, name: string) => {
    if (!confirm(`Remove ${name} as co-host?`)) return;
    try {
      await api.delete(`/host/cohosts/${coHostId}`);
      setCoHosts(prev => prev.filter(c => c.id !== coHostId));
      showToast('Co-host removed successfully');
    } catch {
      showToast('Failed to remove co-host', false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent/50 transition-colors text-sm";

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-2xl ${toast.ok ? 'bg-green-500' : 'bg-red-500'}`}>
          {toast.ok ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">Co-host Management</h1>
            <p className="text-bnb-silver/50 text-sm mt-1">Delegate property management to trusted co-hosts</p>
          </div>
          <div className="flex gap-3">
            <button onClick={loadData} className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowInviteForm(!showInviteForm)}
              className="flex items-center gap-2 px-5 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Co-host
            </button>
          </div>
        </div>

        {/* Invite Form */}
        {showInviteForm && (
          <form onSubmit={handleInvite} className="glass-panel rounded-2xl border border-bnb-accent/20 bg-bnb-accent/[0.02] p-6 mb-8 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-bnb-cream">Invite a Co-host</h2>
                <p className="text-bnb-silver/50 text-xs">They must have an existing account on the platform</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Co-host Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="cohost@example.com"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Property *</label>
                <select value={form.property_id} onChange={e => setForm(f => ({ ...f, property_id: e.target.value }))} required className={inputClass}>
                  <option value="">Select property...</option>
                  {properties.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-3 block">Permissions *</label>
              <div className="grid sm:grid-cols-2 gap-2">
                {PERMISSION_OPTIONS.map(opt => {
                  const Icon = opt.icon;
                  const active = form.permissions.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => togglePermission(opt.key)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${active ? 'bg-bnb-accent/10 border-bnb-accent/30 text-bnb-cream' : 'bg-white/5 border-white/10 text-bnb-silver/60 hover:border-white/20'}`}
                    >
                      <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${active ? 'text-bnb-accent' : 'text-bnb-silver/40'}`} />
                      <div>
                        <p className="text-xs font-semibold">{opt.label}</p>
                        <p className="text-xs text-bnb-silver/40 mt-0.5">{opt.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowInviteForm(false)} className="flex-1 py-3 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream font-semibold text-sm transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !form.email || !form.property_id || form.permissions.length === 0}
                className="flex-1 py-3 bg-bnb-accent text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-bnb-accent/90 transition-colors"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                {submitting ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </form>
        )}

        {/* Co-hosts List */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl border border-white/5 h-24 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : coHosts.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl border border-dashed border-white/10">
            <Users className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">No co-hosts yet</h3>
            <p className="text-bnb-silver/50 text-sm mb-6 max-w-sm mx-auto">
              Add trusted co-hosts to help manage your properties, respond to guests, and coordinate check-ins.
            </p>
            <button onClick={() => setShowInviteForm(true)} className="px-5 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors">
              Add Your First Co-host
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {coHosts.map(cohost => (
              <div key={cohost.id} className="glass-panel rounded-2xl border border-white/5 p-5 hover:border-white/10 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent font-bold text-lg flex-shrink-0">
                      {cohost.user?.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-semibold text-bnb-cream text-sm truncate">{cohost.user?.name || 'Co-host'}</p>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cohost.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                          {cohost.status}
                        </span>
                      </div>
                      <p className="text-bnb-silver/40 text-xs">{cohost.user?.email}</p>
                      {cohost.property && (
                        <p className="text-bnb-silver/30 text-xs mt-0.5">
                          <Home className="w-3 h-3 inline mr-1" />{cohost.property.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {cohost.permissions?.map(perm => {
                      const opt = PERMISSION_OPTIONS.find(o => o.key === perm);
                      return (
                        <span key={perm} className="px-2 py-0.5 bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent rounded-full text-xs font-semibold">
                          {opt?.label || perm}
                        </span>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handleRemove(cohost.id, cohost.user?.name || 'co-host')}
                    className="p-2.5 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all flex-shrink-0"
                    title="Remove co-host"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Banner */}
        <div className="mt-8 glass-panel rounded-2xl border border-blue-500/10 bg-blue-500/[0.03] p-5">
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-bnb-cream text-sm mb-1">About Co-hosting</h3>
              <ul className="text-xs text-bnb-silver/60 space-y-1 leading-relaxed">
                <li>• Co-hosts can only access properties you explicitly grant them permission to</li>
                <li>• All co-host actions are logged in your audit trail</li>
                <li>• You (primary host) remain responsible for all payouts and policy compliance</li>
                <li>• Co-hosts must have an active, verified account</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
