'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useUnifiedAuth';
import Image from 'next/image';
import Link from 'next/link';
import {
  Calendar, Users, DollarSign, Clock, CheckCircle, XCircle,
  Search, Filter, MessageSquare, RefreshCw, ChevronLeft,
  ChevronRight, MapPin, Star, Eye
} from 'lucide-react';
import { useState, useMemo } from 'react';

interface HostBooking {
  id: string;
  guest_id: string;
  room_id: string;
  check_in: string;
  check_out: string;
  status: string;
  total_price: number;
  guests: number;
  created_at: string;
  guest: { id: string; full_name: string; email: string; phone_number?: string; avatar_url?: string };
  room: {
    id: string;
    title: string;
    location?: string;
    images: { url: string; is_primary: boolean }[];
  } | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  PENDING: { label: 'Pending', color: 'text-brand-accent bg-warning/10 border-warning/20', icon: Clock },
  CONFIRMED: { label: 'Confirmed', color: 'text-success bg-success/10 border-success/20', icon: CheckCircle },
  CHECKED_IN: { label: 'Active Stay', color: 'text-[#FF5A1F] bg-[#FF5A1F]/10 border-[#FF5A1F]/20', icon: Users },
  CHECKED_OUT: { label: 'Completed', color: 'text-bnb-silver/60 bg-white/5 border-white/10', icon: CheckCircle },
  CANCELLED: { label: 'Cancelled', color: 'text-error bg-error/10 border-error/20', icon: XCircle },
};

const PAGE_LIMIT = 15;

export default function HostBookingsPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  const { data: bookings = [], isLoading, error, refetch } = useQuery<HostBooking[]>({
    queryKey: ['host-bookings', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id, guest_id, room_id, check_in, check_out, status, total_price, guests, created_at,
          guest:profiles!guest_id(id, full_name, email, phone_number, avatar_url),
          room:rooms!room_id(
            id, title, location,
            images:room_images(url, is_primary)
          )
        `)
        .in('room_id',
          // subquery: get all room IDs owned by this host
          await supabase
            .from('rooms')
            .select('id')
            .eq('host_id', user!.id)
            .then(r => (r.data ?? []).map((x: { id: string }) => x.id))
        )
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Normalize array joins
      return ((data ?? []) as any[]).map(row => ({
        ...row,
        guest: Array.isArray(row.guest) ? row.guest[0] : row.guest,
        room: Array.isArray(row.room) ? row.room[0] : row.room
      })) as HostBooking[];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: string }) => {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', bookingId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-bookings', user?.id] });
    },
  });

  const filtered = useMemo(() => {
    let list = bookings;
    if (statusFilter !== 'all') {
      list = list.filter(b => b.status?.toUpperCase() === statusFilter.toUpperCase());
    }
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter(b =>
        b.guest?.full_name?.toLowerCase().includes(q) ||
        b.room?.title?.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q),
      );
    }
    return list;
  }, [bookings, statusFilter, searchTerm]);

  const paginated = filtered.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT);
  const totalPages = Math.ceil(filtered.length / PAGE_LIMIT);

  const primaryImage = (room: HostBooking['room']) =>
    room?.images?.find(i => i.is_primary)?.url ||
    room?.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop';

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="glass-panel rounded-2xl p-6 animate-pulse">
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-xl bg-white/10 flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-white/10 rounded w-2/3" />
                <div className="h-3 bg-white/10 rounded w-1/2" />
                <div className="h-3 bg-white/10 rounded w-1/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-error mb-4">Could not load bookings.</p>
        <button onClick={() => refetch()} className="px-6 py-2 bg-[#FF5A1F] text-white rounded-lg font-medium hover:bg-[#E04A0F] transition-colors">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream">Bookings</h1>
          <p className="text-bnb-silver/60 text-sm mt-1">{filtered.length} reservation{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-bnb-silver/60 hover:text-bnb-cream hover:border-white/20 transition-all text-sm"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-bnb-silver/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by guest name, property..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-bnb-cream placeholder:text-bnb-silver/30 text-sm focus:outline-none focus:border-[#FF5A1F]/50"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-bnb-cream text-sm focus:outline-none focus:border-[#FF5A1F]/50"
        >
          <option value="all">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Active Stay</option>
          <option value="CHECKED_OUT">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Bookings List */}
      {paginated.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl border-dashed border-white/10">
          <Calendar className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-bnb-cream mb-2">No bookings found</h3>
          <p className="text-bnb-silver/40 text-sm">
            {bookings.length === 0
              ? 'Your bookings will appear here once guests start reserving your properties.'
              : 'No bookings match your current filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {paginated.map(booking => {
            const statusKey = booking.status?.toUpperCase();
            const statusCfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG['PENDING'];
            const StatusIcon = statusCfg.icon;
            const nights = booking.check_in && booking.check_out
              ? Math.round((new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) / 86400000)
              : 0;

            return (
              <div key={booking.id} className="glass-panel rounded-2xl p-5 border-white/5 hover:bg-white/[0.02] transition-all">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Room Image */}
                  <div className="relative w-full sm:w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <Image
                      src={primaryImage(booking.room)}
                      alt={booking.room?.title || 'Room'}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>

                  {/* Booking Info */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="font-semibold text-bnb-cream truncate">{booking.room?.title || 'Unknown Property'}</h3>
                        <p className="text-sm text-bnb-silver/60">
                          Guest: {booking.guest?.full_name || 'Unknown'}
                        </p>
                      </div>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${statusCfg.color}`}>
                        <StatusIcon size={10} />
                        {statusCfg.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-bnb-silver/50">
                      <span className="flex items-center gap-1">
                        <Calendar size={10} />
                        {new Date(booking.check_in).toLocaleDateString()} → {new Date(booking.check_out).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={10} />
                        {booking.guests} guest{booking.guests !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {nights} night{nights !== 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <p className="text-lg font-bold text-bnb-cream">
                        KES {(booking.total_price || 0).toLocaleString()}
                      </p>

                      <div className="flex items-center gap-2">
                        {booking.status?.toUpperCase() === 'PENDING' && (
                          <>
                            <button
                              onClick={() => updateStatus.mutate({ bookingId: booking.id, status: 'CONFIRMED' })}
                              disabled={updateStatus.isPending}
                              className="px-3 py-1.5 bg-success/10 text-success border border-success/20 rounded-lg text-xs font-bold hover:bg-success/20 transition-colors disabled:opacity-50"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => updateStatus.mutate({ bookingId: booking.id, status: 'CANCELLED' })}
                              disabled={updateStatus.isPending}
                              className="px-3 py-1.5 bg-error/10 text-error border border-error/20 rounded-lg text-xs font-bold hover:bg-error/20 transition-colors disabled:opacity-50"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        <Link href={`/messaging?booking=${booking.id}`}>
                          <button className="p-1.5 rounded-lg border border-white/10 text-bnb-silver/60 hover:text-bnb-cream hover:border-white/20 transition-all">
                            <MessageSquare size={14} />
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/10 text-bnb-silver/60 disabled:opacity-30 hover:text-bnb-cream hover:border-white/20 transition-all text-sm"
          >
            <ChevronLeft size={14} /> Previous
          </button>
          <span className="text-sm text-bnb-silver/40">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/10 text-bnb-silver/60 disabled:opacity-30 hover:text-bnb-cream hover:border-white/20 transition-all text-sm"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
