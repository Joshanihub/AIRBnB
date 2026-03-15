'use client';

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle, Shield, MessageSquare, FileText, Clock,
  CheckCircle, XCircle, Plus, ChevronDown, Upload, Loader2,
  Phone, Mail, ExternalLink
} from 'lucide-react';

interface Dispute {
  id: number;
  booking_id?: number;
  type: string;
  description: string;
  status: string;
  created_at: string;
  booking?: {
    id: number;
    room?: { name: string };
    check_in: string;
    check_out: string;
  };
}

const DISPUTE_TYPES = [
  { value: 'property_condition', label: 'Property not as described' },
  { value: 'amenities_missing', label: 'Missing amenities' },
  { value: 'safety_concern', label: 'Safety concern' },
  { value: 'unauthorized_charge', label: 'Unauthorized charge' },
  { value: 'cancellation_refund', label: 'Cancellation / refund issue' },
  { value: 'host_behavior', label: 'Host behavior issue' },
  { value: 'guest_behavior', label: 'Guest behavior issue (Hosts)' },
  { value: 'property_damage', label: 'Property damage claim' },
  { value: 'other', label: 'Other issue' },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  open: { label: 'Open', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', icon: Clock },
  under_review: { label: 'Under Review', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: Shield },
  resolved: { label: 'Resolved', color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: CheckCircle },
  closed: { label: 'Closed', color: 'text-bnb-silver/60 bg-white/5 border-white/10', icon: XCircle },
};

export default function DisputesPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [form, setForm] = useState({
    booking_id: '',
    type: '',
    description: '',
    evidence_url: '',
  });

  useEffect(() => {
    if (!token) {
      router.push('/login?redirect=/disputes');
      return;
    }
    loadData();
  }, [token, router]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [disputesRes, bookingsRes] = await Promise.allSettled([
        api.get('/support/disputes'),
        api.get('/bookings'),
      ]);
      if (disputesRes.status === 'fulfilled') {
        setDisputes(disputesRes.value.data?.disputes || disputesRes.value.data || []);
      }
      if (bookingsRes.status === 'fulfilled') {
        setMyBookings(bookingsRes.value.data || []);
      }
    } catch {
      // handled per request
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.type || !form.description || form.description.length < 20) {
      alert('Please select a dispute type and provide at least 20 characters of description.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/support/disputes', {
        booking_id: form.booking_id ? parseInt(form.booking_id) : undefined,
        type: form.type,
        description: form.description.trim(),
        evidence_url: form.evidence_url.trim() || undefined,
      });
      setSuccessMsg('Dispute submitted successfully. Our team will review within 24 hours.');
      setForm({ booking_id: '', type: '', description: '', evidence_url: '' });
      setShowForm(false);
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to submit dispute. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent/50 transition-colors text-sm";

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">Disputes & Resolution</h1>
            <p className="text-bnb-silver/50 text-sm mt-1">Report issues and track resolution with our support team</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-5 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Dispute
          </button>
        </div>

        {/* Success message */}
        {successMsg && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            {successMsg}
            <button onClick={() => setSuccessMsg('')} className="ml-auto text-green-400/60 hover:text-green-400">×</button>
          </div>
        )}

        {/* New Dispute Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="glass-panel rounded-2xl border border-bnb-accent/20 bg-bnb-accent/[0.02] p-6 mb-8 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-bnb-cream">Open a New Dispute</h2>
                <p className="text-bnb-silver/50 text-xs">Provide as much detail as possible for faster resolution</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">
                  Related Booking (optional)
                </label>
                <select
                  value={form.booking_id}
                  onChange={e => setForm(f => ({ ...f, booking_id: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">Select a booking...</option>
                  {myBookings.map((b: any) => (
                    <option key={b.id} value={b.id}>
                      #{b.id} — {b.room?.name || 'Property'} ({new Date(b.check_in).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">
                  Dispute Type *
                </label>
                <select
                  value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  required
                  className={inputClass}
                >
                  <option value="">Select issue type...</option>
                  {DISPUTE_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">
                Describe the Issue * (min. 20 characters)
              </label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                required
                minLength={20}
                rows={5}
                placeholder="Describe what happened in detail. Include dates, amounts, and any relevant context..."
                className={`${inputClass} resize-none`}
              />
              <div className="flex justify-between mt-1">
                <span className={`text-xs ${form.description.length < 20 ? 'text-red-400/70' : 'text-bnb-silver/40'}`}>
                  {form.description.length}/20 min
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">
                Evidence URL (optional — photo/doc link)
              </label>
              <input
                type="url"
                value={form.evidence_url}
                onChange={e => setForm(f => ({ ...f, evidence_url: e.target.value }))}
                placeholder="https://drive.google.com/... or image URL"
                className={inputClass}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-3 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream font-semibold text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || form.description.length < 20 || !form.type}
                className="flex-1 py-3 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                {submitting ? 'Submitting...' : 'Submit Dispute'}
              </button>
            </div>

            {/* Protection note */}
            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 flex gap-3">
              <Shield className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-bnb-silver/60 leading-relaxed">
                All disputes are reviewed by our Trust & Safety team within 24 hours. You are protected under our
                <span className="text-bnb-accent ml-1">AirCover guarantee</span>. For urgent safety issues, use the{' '}
                <a href="/support" className="text-bnb-accent underline">Support Center</a>.
              </p>
            </div>
          </form>
        )}

        {/* Disputes List */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl border border-white/5 p-5 h-28 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : disputes.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl border border-dashed border-white/10">
            <Shield className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">No disputes</h3>
            <p className="text-bnb-silver/50 text-sm mb-6">
              You have no open disputes. We hope your experience has been smooth!
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="px-5 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors"
            >
              Report an Issue
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {disputes.map(dispute => {
              const cfg = STATUS_CONFIG[dispute.status] || STATUS_CONFIG.open;
              const StatusIcon = cfg.icon;
              return (
                <div key={dispute.id} className="glass-panel rounded-2xl border border-white/5 p-5 hover:border-white/10 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${cfg.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                        <span className="text-bnb-silver/30 text-xs font-mono">#{dispute.id}</span>
                        <span className="text-bnb-silver/30 text-xs ml-auto">
                          {new Date(dispute.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-semibold text-bnb-cream text-sm mb-1">
                        {DISPUTE_TYPES.find(t => t.value === dispute.type)?.label || dispute.type}
                      </h3>
                      {dispute.booking && (
                        <p className="text-xs text-bnb-silver/40 mb-2">
                          Booking #{dispute.booking.id} — {dispute.booking.room?.name || 'Property'} ·{' '}
                          {new Date(dispute.booking.check_in).toLocaleDateString()} → {new Date(dispute.booking.check_out).toLocaleDateString()}
                        </p>
                      )}
                      <p className="text-sm text-bnb-silver/60 line-clamp-2">{dispute.description}</p>
                    </div>
                    {dispute.status === 'open' && (
                      <div className="flex gap-2 flex-shrink-0">
                        <a href="/support" className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream text-xs font-semibold transition-all">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Contact Support
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Emergency Contact */}
        <div className="mt-8 glass-panel rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-bnb-cream text-sm mb-1">Safety Emergency?</h3>
              <p className="text-bnb-silver/60 text-xs mb-3">
                If you are in immediate danger or there is an emergency, contact local emergency services first.
                Then report to our 24/7 safety team.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="tel:+254700000000" className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-colors">
                  <Phone className="w-3.5 h-3.5" />
                  Emergency Hotline
                </a>
                <a href="mailto:safety@bnbplatform.com" className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver text-xs font-semibold hover:text-bnb-cream transition-colors">
                  <Mail className="w-3.5 h-3.5" />
                  safety@bnbplatform.com
                </a>
                <a href="/support" className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver text-xs font-semibold hover:text-bnb-cream transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" />
                  Support Center
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
