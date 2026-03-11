'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar, Users, DollarSign, Clock, CheckCircle, XCircle,
  Search, Filter, MessageSquare, RefreshCw, ChevronLeft,
  ChevronRight, MapPin, Star, AlertTriangle, Eye
} from 'lucide-react';

interface HostBooking {
  id: number;
  user_id: number;
  room_id: number;
  check_in: string;
  check_out: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  users?: { id: number; name: string; email: string; phone?: string; profile_picture_url?: string };
  Room?: {
    id: number; name: string; address?: string;
    RoomImage?: { image_url: string; is_primary: boolean }[];
  };
  Payment?: { status: string; amount: number; paid_at?: string };
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Pending', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: CheckCircle },
  checked_in: { label: 'Active Stay', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: Users },
  checked_out: { label: 'Completed', color: 'text-bnb-silver/60 bg-white/5 border-white/10', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: XCircle },
};

export default function HostBookingsPage() {
  const [bookings, setBookings] = useState<HostBooking[]>([]);
  const [properties, setProperties] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const LIMIT = 15;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Load properties for filter
      const propsRes = await api.get('/host/properties');
      const props = Array.isArray(propsRes.data) ? propsRes.data : [];
      setProperties(props.map((p: any) => ({ id: p.id, name: p.name })));

      // Load bookings for selected property or all
      let allBookings: HostBooking[] = [];
      if (selectedProperty !== 'all') {
        const res = await api.get(`/host/properties/${selectedProperty}/bookings`, {
          params: { status: statusFilter !== 'all' ? statusFilter : undefined }
        });
        allBookings = Array.isArray(res.data) ? res.data : [];
      } else {
        // Load bookings for all properties
        const bookingPromises = props.slice(0, 20).map((p: any) =>
          api.get(`/host/properties/${p.id}/bookings`).then(r => Array.isArray(r.data) ? r.data : []).catch(() => [])
        );
        const results = await Promise.all(bookingPromises);
        allBookings = results.flat();
        // Sort by created_at desc
        allBookings.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      setBookings(allBookings);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [selectedProperty, statusFilter]);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = bookings.filter(b => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        b.users?.name?.toLowerCase().includes(term) ||
        b.users?.email?.toLowerCase().includes(term) ||
        b.Room?.name?.toLowerCase().includes(term) ||
        String(b.id).includes(term)
      );
    }
    return true;
  });

  const paginated = filtered.slice((page - 1) * LIMIT, page * LIMIT);
  const totalPages = Math.ceil(filtered.length / LIMIT);

  const nights = (b: HostBooking) =>
    Math.max(1, Math.ceil((new Date(b.check_out).getTime() - new Date(b.check_in).getTime()) / (1000 * 60 * 60 * 24)));

  const statusCounts = Object.keys(STATUS_CONFIG).reduce((acc, s) => {
    acc[s] = bookings.filter(b => b.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">Guest Bookings</h1>
            <p className="text-bnb-silver/50 text-sm mt-1">All bookings across your properties</p>
          </div>
          <button onClick={loadData} className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream transition-colors self-end sm:self-auto">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {Object.entries(STATUS_CONFIG).map(([s, cfg]) => {
            const Icon = cfg.icon;
            return (
              <button
                key={s}
                onClick={() => { setStatusFilter(s === statusFilter ? 'all' : s); setPage(1); }}
                className={`glass-panel rounded-xl p-3 border text-left transition-all ${statusFilter === s ? 'border-bnb-accent/30 bg-bnb-accent/5' : 'border-white/5 hover:border-white/10'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`w-3.5 h-3.5 ${statusFilter === s ? 'text-bnb-accent' : 'text-bnb-silver/40'}`} />
                  <span className="text-xs text-bnb-silver/50 truncate">{cfg.label}</span>
                </div>
                <p className="text-xl font-bold text-bnb-cream">{statusCounts[s] || 0}</p>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input
              type="text"
              placeholder="Search guest, property..."
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent/50 transition-colors"
            />
          </div>
          <select
            value={selectedProperty}
            onChange={e => { setSelectedProperty(e.target.value); setPage(1); }}
            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
          >
            <option value="all">All Properties</option>
            {properties.map(p => (
              <option key={p.id} value={String(p.id)}>{p.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
          >
            <option value="all">All Statuses</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl border border-white/5 h-20 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl border border-dashed border-white/10">
            <Calendar className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">No bookings found</h3>
            <p className="text-bnb-silver/50 text-sm">
              {searchTerm || statusFilter !== 'all' ? 'Try adjusting your filters.' : 'Bookings will appear here once guests book your properties.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {paginated.map(booking => {
              const cfg = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
              const StatusIcon = cfg.icon;
              const n = nights(booking);
              const roomImg = booking.Room?.RoomImage?.find(i => i.is_primary)?.image_url || booking.Room?.RoomImage?.[0]?.image_url;

              return (
                <div key={booking.id} className="glass-panel rounded-2xl border border-white/5 overflow-hidden hover:border-white/10 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">
                    {/* Property thumbnail */}
                    <div className="relative w-full sm:w-16 h-14 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                      {roomImg ? (
                        <Image src={roomImg} alt={booking.Room?.name || ''} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-bnb-silver/20 text-xs">No img</div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1 ${cfg.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                        <span className="text-bnb-silver/30 text-xs font-mono">#{booking.id}</span>
                      </div>
                      <p className="font-semibold text-bnb-cream text-sm truncate">{booking.Room?.name || `Property #${booking.room_id}`}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-bnb-silver/50">
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span>{booking.users?.name || 'Guest'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(booking.check_in).toLocaleDateString()} → {new Date(booking.check_out).toLocaleDateString()} ({n}n)</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          <span className="font-semibold text-bnb-cream">${(booking.total_amount / 100).toFixed(0)}</span>
                          <span className={`text-xs ${booking.Payment?.status === 'paid' ? 'text-green-400' : 'text-yellow-400'}`}>
                            ({booking.Payment?.status || 'unpaid'})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link href={`/my-bookings/${booking.id}`}>
                        <button className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream text-xs font-semibold transition-all">
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                      </Link>
                      {booking.users && (
                        <Link href={`/messaging?user=${booking.users.id}&booking=${booking.id}`}>
                          <button className="p-2 bg-bnb-accent/10 border border-bnb-accent/30 rounded-xl text-bnb-accent hover:bg-bnb-accent hover:text-white text-xs transition-all" title="Message guest">
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <span className="text-xs text-bnb-silver/40">
              {((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, filtered.length)} of {filtered.length} bookings
            </span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 bg-white/5 border border-white/10 rounded-lg text-bnb-silver hover:text-bnb-cream disabled:opacity-30 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-2 bg-white/5 border border-white/10 rounded-lg text-bnb-silver hover:text-bnb-cream disabled:opacity-30 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
