'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/services/api';
import {
  Home, Plus, ExternalLink, Edit3, Trash2, Eye, EyeOff,
  Calendar, DollarSign, Star, MoreVertical, AlertTriangle, X, Check
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

type Property = {
  id: number;
  name: string;
  address?: string;
  city?: string;
  price_per_night: number;
  currency?: string;
  is_published: boolean;
  is_active: boolean;
  images?: { image_url: string }[];
  avg_rating?: number;
  total_bookings?: number;
  created_at?: string;
  step_completed?: number; // for in-progress listings
};

function ConfirmModal({
  open, title, message, onConfirm, onCancel, danger
}: {
  open: boolean; title: string; message: string;
  onConfirm: () => void; onCancel: () => void; danger?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-bnb-dark border border-bnb-silver/20 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          {danger && <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />}
          <h3 className="text-bnb-cream font-bold text-lg">{title}</h3>
        </div>
        <p className="text-bnb-silver/70 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-bnb-silver/20 rounded-xl text-bnb-silver hover:text-bnb-cream font-semibold text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
              danger ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-bnb-accent hover:bg-bnb-accent/90 text-white'
            }`}
          >
            {danger ? 'Yes, remove' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HostHomesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'published' | 'draft'>('all');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean; type: 'remove' | 'publish' | 'unpublish'; propertyId: number | null;
  }>({ open: false, type: 'remove', propertyId: null });
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      const response = await api.get('/host/properties');
      setProperties(Array.isArray(response.data) ? response.data : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load your listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRemove = async (id: number) => {
    setActionLoading(id);
    try {
      await api.delete(`/host/properties/${id}`);
      setProperties(prev => prev.filter(p => p.id !== id));
      showToast('Listing removed successfully');
    } catch {
      showToast('Failed to remove listing', 'error');
    } finally {
      setActionLoading(null);
      setConfirmModal({ open: false, type: 'remove', propertyId: null });
    }
  };

  const handleTogglePublish = async (property: Property) => {
    setActionLoading(property.id);
    try {
      const endpoint = property.is_published
        ? `/host/properties/${property.id}/unpublish`
        : `/host/properties/${property.id}/publish`;
      await api.patch(endpoint);
      setProperties(prev =>
        prev.map(p => p.id === property.id ? { ...p, is_published: !p.is_published } : p)
      );
      showToast(property.is_published ? 'Listing unpublished' : 'Listing published! 🎉');
    } catch {
      showToast('Failed to update listing status', 'error');
    } finally {
      setActionLoading(null);
      setConfirmModal({ open: false, type: 'remove', propertyId: null });
    }
  };

  const filtered = properties.filter(p => {
    if (activeTab === 'published') return p.is_published;
    if (activeTab === 'draft') return !p.is_published;
    return true;
  });

  const publishedCount = properties.filter(p => p.is_published).length;
  const draftCount = properties.filter(p => !p.is_published).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-32 md:pt-44 px-6">
        <div className="max-w-5xl mx-auto animate-pulse space-y-4">
          <div className="h-8 w-64 bg-white/10 rounded" />
          <div className="h-24 bg-white/5 rounded-2xl" />
          <div className="h-24 bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 md:pt-44 pb-12 px-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-xl transition-all ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        open={confirmModal.open}
        danger={confirmModal.type === 'remove'}
        title={
          confirmModal.type === 'remove' ? 'Remove this listing?' :
          confirmModal.type === 'publish' ? 'Publish this listing?' : 'Unpublish this listing?'
        }
        message={
          confirmModal.type === 'remove'
            ? 'This is permanent — you\'ll no longer be able to find or edit this listing.'
            : confirmModal.type === 'publish'
            ? 'Your listing will become visible to guests and open for bookings.'
            : 'Your listing will be hidden from guests and no new bookings can be made.'
        }
        onCancel={() => setConfirmModal({ open: false, type: 'remove', propertyId: null })}
        onConfirm={() => {
          const prop = properties.find(p => p.id === confirmModal.propertyId);
          if (!prop) return;
          if (confirmModal.type === 'remove') handleRemove(prop.id);
          else handleTogglePublish(prop);
        }}
      />

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Your Listings</h1>
            <p className="text-bnb-silver/60 mt-1 text-sm">
              {publishedCount} published · {draftCount} in progress
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/assets">
              <Button variant="outline" className="btn-outline h-11 px-5 gap-2">
                <Home className="w-4 h-4" />
                Admin Dashboard
              </Button>
            </Link>
            <Link href="/host/homes/create">
              <Button className="btn-primary h-11 px-5 gap-2">
                <Plus className="w-4 h-4" />
                Create new listing
              </Button>
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-300 text-sm">{error}</div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'all', label: `All (${properties.length})` },
            { key: 'published', label: `Published (${publishedCount})` },
            { key: 'draft', label: `In progress (${draftCount})` },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.key
                  ? 'bg-bnb-accent text-white'
                  : 'bg-white/5 text-bnb-silver/60 hover:text-bnb-cream hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Empty state */}
        {properties.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <Home className="w-10 h-10 mx-auto text-bnb-silver/30 mb-3" />
            <h2 className="text-bnb-cream text-xl font-semibold mb-2">No listings yet</h2>
            <p className="text-bnb-silver/60 mb-6 text-sm">Create your first listing to start receiving bookings.</p>
            <Link href="/host/homes/create">
              <Button className="btn-primary h-11 px-6">Create first listing</Button>
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <p className="text-bnb-silver/50 text-sm">No listings in this category.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(property => (
              <div key={property.id} className="glass-panel rounded-2xl border border-bnb-silver/10 overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  {/* Thumbnail */}
                  <div className="w-full md:w-40 h-32 md:h-auto relative flex-shrink-0 bg-bnb-silver/5">
                    {property.images?.[0]?.image_url ? (
                      <Image
                        src={property.images[0].image_url}
                        alt={property.name}
                        fill
                        className="object-cover"
                        sizes="160px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Home className="w-8 h-8 text-bnb-silver/30" />
                      </div>
                    )}
                    {/* Status badge on image */}
                    <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                      property.is_published
                        ? 'bg-green-500/90 text-white'
                        : 'bg-yellow-500/90 text-white'
                    }`}>
                      {property.is_published ? 'Published' : 'In progress'}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-5 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-bnb-cream font-semibold text-base truncate">{property.name || 'Untitled listing'}</h3>
                      <p className="text-bnb-silver/50 text-sm mt-0.5 truncate">
                        {property.address || property.city || 'Address not set'}
                      </p>
                      {!property.is_published && (
                        <p className="text-bnb-silver/40 text-xs mt-1">
                          Your listing started {property.created_at
                            ? new Date(property.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                            : 'recently'}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-bnb-accent text-sm font-semibold">
                          {property.currency || 'KES'} {property.price_per_night?.toLocaleString()} / night
                        </span>
                        {property.avg_rating && (
                          <div className="flex items-center gap-1 text-bnb-silver/60 text-xs">
                            <Star className="w-3 h-3 fill-bnb-accent text-bnb-accent" />
                            <span>{Number(property.avg_rating).toFixed(2)}</span>
                          </div>
                        )}
                        {property.total_bookings !== undefined && (
                          <span className="text-bnb-silver/40 text-xs">{property.total_bookings} bookings</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!property.is_published && (
                        <Link
                          href={`/host/homes/create?edit=${property.id}`}
                          className="flex items-center gap-1.5 px-4 py-2 bg-bnb-accent/10 text-bnb-accent border border-bnb-accent/30 rounded-xl text-sm font-semibold hover:bg-bnb-accent hover:text-white transition-all"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Continue editing
                        </Link>
                      )}

                      {property.is_published && (
                        <Link
                          href={`/rooms/${property.id}`}
                          className="flex items-center gap-1.5 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream text-sm font-semibold transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          View
                        </Link>
                      )}

                      {/* More menu */}
                      <div className="relative">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === property.id ? null : property.id)}
                          className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-bnb-silver hover:text-bnb-cream transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {openMenuId === property.id && (
                          <div className="absolute right-0 top-10 z-20 bg-bnb-dark border border-bnb-silver/20 rounded-xl shadow-2xl py-1 min-w-[180px]">
                            <Link
                              href={`/host/homes/create?edit=${property.id}`}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
                              onClick={() => setOpenMenuId(null)}
                            >
                              <Edit3 className="w-4 h-4" />
                              Edit listing
                            </Link>
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmModal({
                                  open: true,
                                  type: property.is_published ? 'unpublish' : 'publish',
                                  propertyId: property.id
                                });
                              }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
                            >
                              {property.is_published
                                ? <><EyeOff className="w-4 h-4" /> Unpublish</>
                                : <><Eye className="w-4 h-4" /> Publish</>
                              }
                            </button>
                            {property.is_published && (
                              <Link
                                href={`/host/calendar?property=${property.id}`}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
                                onClick={() => setOpenMenuId(null)}
                              >
                                <Calendar className="w-4 h-4" />
                                Manage calendar
                              </Link>
                            )}
                            {property.is_published && (
                              <Link
                                href={`/host/pricing?property=${property.id}`}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
                                onClick={() => setOpenMenuId(null)}
                              >
                                <DollarSign className="w-4 h-4" />
                                Edit pricing
                              </Link>
                            )}
                            <div className="border-t border-bnb-silver/10 my-1" />
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmModal({ open: true, type: 'remove', propertyId: property.id });
                              }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                              Remove listing
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
