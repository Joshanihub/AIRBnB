'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import {
  Plus, Search, Edit, Trash2, Eye, EyeOff, Calendar,
  MapPin, Home, Star, TrendingUp, Users, MoreVertical,
  Copy, RefreshCw, CheckCircle, XCircle, AlertTriangle,
  DollarSign, BookOpen, BarChart3, ExternalLink, Loader2
} from 'lucide-react';

interface Property {
  id: number;
  name: string;
  description?: string;
  address?: string;
  location?: string;
  price_per_night: number;
  currency: string;
  capacity: number;
  bedrooms: number;
  baths: number;
  is_published: boolean;
  is_active: boolean;
  avg_rating?: number | null;
  review_count?: number;
  created_at: string;
  updated_at?: string;
  images?: { image_url: string; is_primary: boolean }[];
  RoomImage?: { image_url: string; is_primary: boolean }[];
  _count?: { Booking: number };
  total_bookings?: number;
  total_revenue?: number;
}

interface DashboardStats {
  totalRevenue: number;
  upcomingCheckins: number;
  activeListings: number;
  averageRating: number;
  occupancyRate: number;
  totalBookings: number;
}

function StatCard({ label, value, icon: Icon, color = 'text-bnb-accent' }: {
  label: string; value: string | number; icon: any; color?: string;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-bnb-silver/50 font-semibold uppercase tracking-widest">{label}</p>
        <p className="text-xl font-bold text-bnb-cream mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function ConfirmModal({ open, title, message, danger, onConfirm, onCancel, loading }: {
  open: boolean; title: string; message: string; danger?: boolean;
  onConfirm: () => void; onCancel: () => void; loading?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-bnb-dark border border-bnb-silver/20 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          {danger ? <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" /> : <CheckCircle className="w-5 h-5 text-bnb-accent flex-shrink-0" />}
          <h3 className="text-bnb-cream font-bold text-lg">{title}</h3>
        </div>
        <p className="text-bnb-silver/70 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={loading} className="flex-1 py-2.5 border border-bnb-silver/20 rounded-xl text-bnb-silver hover:text-bnb-cream font-semibold text-sm transition-colors disabled:opacity-40">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading} className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 ${danger ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-bnb-accent hover:bg-bnb-accent/90 text-white'}`}>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {danger ? 'Confirm Delete' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HostListingsPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'unpublished'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'revenue' | 'bookings' | 'rating'>('newest');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean; type: 'delete' | 'publish' | 'unpublish'; property: Property | null;
  }>({ open: false, type: 'delete', property: null });

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await api.get('/host/dashboard-stats');
      setStats(res.data);
    } catch {
      // stats optional
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const res = await api.get('/host/properties', { params });
      const data: Property[] = Array.isArray(res.data) ? res.data : [];
      setProperties(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const timer = setTimeout(() => loadProperties(), 300);
    return () => clearTimeout(timer);
  }, [loadProperties]);

  const handleDelete = async (property: Property) => {
    setActionLoading(property.id);
    try {
      await api.delete(`/host/properties/${property.id}`);
      setProperties(prev => prev.filter(p => p.id !== property.id));
      showToast('Listing deleted successfully');
      loadStats();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to delete listing', false);
    } finally {
      setActionLoading(null);
      setConfirmModal({ open: false, type: 'delete', property: null });
    }
  };

  const handleTogglePublish = async (property: Property) => {
    setActionLoading(property.id);
    try {
      const endpoint = property.is_published
        ? `/host/properties/${property.id}/unpublish`
        : `/host/properties/${property.id}/publish`;
      await api.post(endpoint);
      setProperties(prev => prev.map(p =>
        p.id === property.id ? { ...p, is_published: !p.is_published } : p
      ));
      showToast(property.is_published ? 'Listing unpublished' : 'Listing is now live! 🎉');
      loadStats();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update listing status', false);
    } finally {
      setActionLoading(null);
      setConfirmModal({ open: false, type: 'delete', property: null });
    }
  };

  const handleConfirmAction = () => {
    if (!confirmModal.property) return;
    if (confirmModal.type === 'delete') handleDelete(confirmModal.property);
    else handleTogglePublish(confirmModal.property);
  };

  const handleDuplicate = async (property: Property) => {
    try {
      // Create a draft copy via API
      await api.post('/host/properties', {
        name: `${property.name} (Copy)`,
        description: property.description,
        address: property.address,
        price_per_night: property.price_per_night,
        capacity: property.capacity,
        bedrooms: property.bedrooms,
        baths: property.baths,
      });
      showToast('Listing duplicated as draft');
      loadProperties();
    } catch {
      showToast('Failed to duplicate listing', false);
    }
  };

  // Sorting
  const sorted = [...properties].sort((a, b) => {
    switch (sortBy) {
      case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'revenue': return (b.total_revenue || 0) - (a.total_revenue || 0);
      case 'bookings': return (b._count?.Booking || b.total_bookings || 0) - (a._count?.Booking || a.total_bookings || 0);
      case 'rating': return (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0);
      default: return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const published = properties.filter(p => p.is_published).length;
  const drafts = properties.filter(p => !p.is_published).length;

  const getImage = (p: Property) =>
    p.images?.[0]?.image_url || p.RoomImage?.find(i => i.is_primary)?.image_url || p.RoomImage?.[0]?.image_url;

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-2xl transition-all animate-in slide-in-from-top-4 ${toast.ok ? 'bg-green-500' : 'bg-red-500'}`}>
          {toast.ok ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <ConfirmModal
        open={confirmModal.open}
        danger={confirmModal.type === 'delete'}
        title={confirmModal.type === 'delete' ? 'Delete Listing?' : confirmModal.type === 'unpublish' ? 'Unpublish Listing?' : 'Publish Listing?'}
        message={
          confirmModal.type === 'delete'
            ? `"${confirmModal.property?.name}" will be permanently removed. Active bookings will block deletion.`
            : confirmModal.type === 'unpublish'
            ? 'Guests will no longer see this listing and cannot make new bookings.'
            : 'Your listing will go live and guests can discover and book it.'
        }
        onCancel={() => setConfirmModal({ open: false, type: 'delete', property: null })}
        onConfirm={handleConfirmAction}
        loading={actionLoading === confirmModal.property?.id}
      />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">My Listings</h1>
            <p className="text-bnb-silver/50 text-sm mt-1">
              {published} published · {drafts} draft{drafts !== 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/host/homes/create">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors shadow-lg shadow-bnb-accent/20">
              <Plus className="w-4 h-4" />
              New Listing
            </button>
          </Link>
        </div>

        {/* Stats Row */}
        {!statsLoading && stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            <StatCard label="Listings" value={stats.activeListings} icon={Home} />
            <StatCard label="Bookings" value={stats.totalBookings} icon={BookOpen} />
            <StatCard label="Revenue" value={`$${(stats.totalRevenue / 100).toFixed(0)}`} icon={DollarSign} color="text-green-400" />
            <StatCard label="Avg Rating" value={stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '—'} icon={Star} color="text-yellow-400" />
            <StatCard label="Occupancy" value={`${stats.occupancyRate}%`} icon={BarChart3} color="text-blue-400" />
            <StatCard label="Check-ins Today" value={stats.upcomingCheckins} icon={Users} color="text-purple-400" />
          </div>
        )}
        {statsLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl p-5 border border-white/5 h-20 animate-pulse bg-white/5" />
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent/50 transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 transition-colors"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="unpublished">Drafts</option>
          </select>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 transition-colors"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="rating">Highest Rated</option>
            <option value="bookings">Most Booked</option>
          </select>
          <button onClick={loadProperties} className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream transition-colors" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {error}
            <button onClick={loadProperties} className="ml-auto text-red-400 hover:text-red-300 font-semibold text-xs underline">Retry</button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl border border-white/5 overflow-hidden animate-pulse">
                <div className="flex flex-col md:flex-row">
                  <div className="w-full md:w-44 h-36 bg-white/10" />
                  <div className="flex-1 p-5 space-y-3">
                    <div className="h-5 bg-white/10 rounded w-3/4" />
                    <div className="h-4 bg-white/5 rounded w-1/2" />
                    <div className="h-4 bg-white/5 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl border border-dashed border-white/10">
            <Home className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">
              {searchTerm || statusFilter !== 'all' ? 'No matches found' : 'No listings yet'}
            </h3>
            <p className="text-bnb-silver/50 text-sm mb-6">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Create your first listing to start receiving bookings.'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Link href="/host/homes/create">
                <button className="px-6 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors">
                  Create First Listing
                </button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sorted.map(property => {
              const imageUrl = getImage(property);
              const bookingCount = property._count?.Booking ?? property.total_bookings ?? 0;
              const rating = Number(property.avg_rating) || 0;
              const isMenuOpen = openMenuId === property.id;
              const isActioning = actionLoading === property.id;

              return (
                <div
                  key={property.id}
                  className="glass-panel rounded-2xl border border-white/5 overflow-hidden hover:border-white/10 transition-all"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Thumbnail */}
                    <div className="relative w-full md:w-44 h-36 md:h-auto bg-white/5 flex-shrink-0">
                      {imageUrl ? (
                        <Image src={imageUrl} alt={property.name} fill className="object-cover" sizes="176px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Home className="w-8 h-8 text-bnb-silver/20" />
                        </div>
                      )}
                      <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${property.is_published ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'}`}>
                        {property.is_published ? 'Live' : 'Draft'}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-bnb-cream font-semibold text-base truncate">{property.name || 'Untitled'}</h3>
                        {(property.address || property.location) && (
                          <div className="flex items-center gap-1 mt-1 text-bnb-silver/50 text-sm">
                            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{property.address || property.location}</span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-4 mt-2">
                          <span className="text-bnb-accent text-sm font-semibold">
                            {property.currency || 'USD'} {property.price_per_night?.toLocaleString()} / night
                          </span>
                          {rating > 0 && (
                            <div className="flex items-center gap-1 text-bnb-silver/60 text-xs">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span>{rating.toFixed(2)}</span>
                              {(property.review_count || 0) > 0 && <span>({property.review_count})</span>}
                            </div>
                          )}
                          <div className="flex items-center gap-1 text-bnb-silver/40 text-xs">
                            <BookOpen className="w-3 h-3" />
                            <span>{bookingCount} booking{bookingCount !== 1 ? 's' : ''}</span>
                          </div>
                          <div className="flex items-center gap-1 text-bnb-silver/40 text-xs">
                            <Users className="w-3 h-3" />
                            <span>{property.capacity} guests · {property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {property.is_published && (
                          <Link href={`/rooms/${property.id}`} target="_blank">
                            <button className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream text-xs font-semibold transition-all hover:border-white/20">
                              <ExternalLink className="w-3.5 h-3.5" />
                              View
                            </button>
                          </Link>
                        )}
                        <Link href={`/host/homes/create?edit=${property.id}`}>
                          <button className="flex items-center gap-1.5 px-3.5 py-2 bg-bnb-accent/10 border border-bnb-accent/30 text-bnb-accent rounded-xl text-xs font-semibold hover:bg-bnb-accent hover:text-white transition-all">
                            <Edit className="w-3.5 h-3.5" />
                            Edit
                          </button>
                        </Link>
                        <Link href={`/host/calendar?property=${property.id}`}>
                          <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream transition-all" title="Calendar">
                            <Calendar className="w-4 h-4" />
                          </button>
                        </Link>

                        {/* More menu */}
                        <div className="relative">
                          <button
                            onClick={() => setOpenMenuId(isMenuOpen ? null : property.id)}
                            disabled={isActioning}
                            className="p-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream transition-all"
                          >
                            {isActioning ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreVertical className="w-4 h-4" />}
                          </button>

                          {isMenuOpen && (
                            <div className="absolute right-0 top-10 z-20 bg-bnb-dark border border-bnb-silver/20 rounded-xl shadow-2xl py-1 min-w-[180px]">
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmModal({ open: true, type: property.is_published ? 'unpublish' : 'publish', property });
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
                              >
                                {property.is_published ? <><EyeOff className="w-4 h-4" />Unpublish</> : <><Eye className="w-4 h-4" />Publish</>}
                              </button>
                              <button
                                onClick={() => { setOpenMenuId(null); handleDuplicate(property); }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
                              >
                                <Copy className="w-4 h-4" />Duplicate
                              </button>
                              <Link href={`/host/pricing?property=${property.id}`} onClick={() => setOpenMenuId(null)}>
                                <div className="flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors cursor-pointer">
                                  <DollarSign className="w-4 h-4" />Edit Pricing
                                </div>
                              </Link>
                              <Link href={`/host/properties/${property.id}/bookings`} onClick={() => setOpenMenuId(null)}>
                                <div className="flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors cursor-pointer">
                                  <BookOpen className="w-4 h-4" />View Bookings
                                </div>
                              </Link>
                              <div className="border-t border-bnb-silver/10 my-1" />
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmModal({ open: true, type: 'delete', property });
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Performance Bar */}
                  {bookingCount > 0 && (
                    <div className="px-5 pb-4 flex items-center gap-6 text-xs text-bnb-silver/40 border-t border-white/5 pt-3">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-green-400" />
                        <span>{bookingCount} total bookings</span>
                      </div>
                      {rating > 0 && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-400" />
                          <span>{rating.toFixed(2)} avg rating</span>
                        </div>
                      )}
                      <span className="ml-auto">
                        Added {new Date(property.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/host/calendar" className="glass-panel rounded-xl border border-white/5 p-4 flex items-center gap-3 hover:border-white/10 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500/20 transition-colors">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-bnb-cream font-semibold text-sm">Availability Calendar</p>
              <p className="text-bnb-silver/40 text-xs">Block & manage dates</p>
            </div>
          </Link>
          <Link href="/host/pricing" className="glass-panel rounded-xl border border-white/5 p-4 flex items-center gap-3 hover:border-white/10 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400 group-hover:bg-green-500/20 transition-colors">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-bnb-cream font-semibold text-sm">Pricing Strategy</p>
              <p className="text-bnb-silver/40 text-xs">Smart pricing & rules</p>
            </div>
          </Link>
          <Link href="/host/earnings" className="glass-panel rounded-xl border border-white/5 p-4 flex items-center gap-3 hover:border-white/10 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-bnb-accent/10 flex items-center justify-center text-bnb-accent group-hover:bg-bnb-accent/20 transition-colors">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-bnb-cream font-semibold text-sm">Earnings & Payouts</p>
              <p className="text-bnb-silver/40 text-xs">Revenue & tax documents</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
