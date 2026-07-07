'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useUnifiedAuth';
import {
  Home, Plus, ExternalLink, Edit3, Trash2, Eye, EyeOff,
  Calendar, DollarSign, Star, MoreVertical, AlertTriangle, X, Check
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { HostOptimizationTips } from '@/components/host/HostOptimizationTips';

type RoomStatus = 'DRAFT' | 'PUBLISHED' | 'BANNED';

interface Property {
  id: string;
  title: string;
  location?: string;
  price_per_night: number;
  currency?: string;
  status: RoomStatus;
  images?: { url: string; is_primary: boolean }[];
  avg_rating?: number;
  created_at?: string;
}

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
          {danger && <AlertTriangle className="w-5 h-5 text-error flex-shrink-0" />}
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
              danger ? 'bg-error hover:bg-red-600 text-white' : 'bg-[#FF5A1F] hover:bg-[#E04A0F] text-white'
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
  const { user } = useAuth();
  const supabase = createClient();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'all' | 'PUBLISHED' | 'DRAFT'>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean; type: 'remove' | 'publish' | 'unpublish'; propertyId: string | null;
  }>({ open: false, type: 'remove', propertyId: null });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const { data: properties = [], isLoading, error } = useQuery<Property[]>({
    queryKey: ['host-homes', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('id, title, location, price_per_night, currency, status, avg_rating, created_at, images:room_images(url, is_primary)')
        .eq('host_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data ?? []) as Property[];
    },
  });

  const publishMutation = useMutation({
    mutationFn: async ({ id, publish }: { id: string; publish: boolean }) => {
      const { error } = await supabase
        .from('rooms')
        .update({ status: publish ? 'PUBLISHED' : 'DRAFT' })
        .eq('id', id)
        .eq('host_id', user!.id);
      if (error) throw error;
    },
    onSuccess: (_, { publish }) => {
      queryClient.invalidateQueries({ queryKey: ['host-homes', user?.id] });
      showToast(publish ? 'Property published!' : 'Property unpublished.');
    },
    onError: () => showToast('Action failed. Please try again.', 'error'),
  });

  const displayed = activeTab === 'all'
    ? properties
    : properties.filter(p => p.status === activeTab);

  const primaryImage = (p: Property) =>
    p.images?.find(i => i.is_primary)?.url || p.images?.[0]?.url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop';

  const statusBadge = (status: RoomStatus) => {
    if (status === 'PUBLISHED') return <span className="px-2.5 py-1 bg-success/10 text-success border border-success/20 rounded-full text-[10px] font-bold uppercase">Published</span>;
    if (status === 'BANNED') return <span className="px-2.5 py-1 bg-error/10 text-error border border-error/20 rounded-full text-[10px] font-bold uppercase">Banned</span>;
    return <span className="px-2.5 py-1 bg-white/5 text-bnb-silver/60 border border-white/10 rounded-full text-[10px] font-bold uppercase">Draft</span>;
  };

  if (isLoading) {
    return (
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="glass-panel rounded-2xl overflow-hidden animate-pulse">
            <div className="h-48 bg-white/10" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-white/10 rounded w-3/4" />
              <div className="h-3 bg-white/10 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-error mb-4">Could not load your properties.</p>
        <button onClick={() => queryClient.invalidateQueries({ queryKey: ['host-homes'] })} className="px-6 py-2 bg-[#FF5A1F] text-white rounded-lg">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl text-white font-medium text-sm flex items-center gap-2 ${toast.type === 'success' ? 'bg-success' : 'bg-error'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream">Your Properties</h1>
          <p className="text-bnb-silver/60 text-sm mt-1">{properties.length} listing{properties.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/host/listings/new">
          <Button className="bg-[#FF5A1F] hover:bg-[#E04A0F] text-white flex items-center gap-2">
            <Plus size={16} />
            Add Property
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10">
        {(['all', 'PUBLISHED', 'DRAFT'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-[2px] transition-all ${
              activeTab === tab
                ? 'text-[#FF5A1F] border-[#FF5A1F]'
                : 'text-bnb-silver/50 border-transparent hover:text-bnb-silver'
            }`}
          >
            {tab === 'all' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            <span className="ml-1.5 text-xs opacity-60">
              ({tab === 'all' ? properties.length : properties.filter(p => p.status === tab).length})
            </span>
          </button>
        ))}
      </div>

      {/* Properties Grid */}
      {displayed.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl border-dashed border-white/10">
          <Home className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-bnb-cream mb-2">No properties here</h3>
          <p className="text-bnb-silver/40 text-sm mb-6">
            {properties.length === 0 ? 'Add your first property to start earning.' : 'No properties match this filter.'}
          </p>
          {properties.length === 0 && (
            <Link href="/host/listings/new">
              <Button className="bg-[#FF5A1F] hover:bg-[#E04A0F] text-white">
                <Plus size={16} className="mr-1" /> List Your Property
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map(property => (
            <div
              key={property.id}
              className="glass-panel rounded-2xl overflow-hidden border-white/5 hover:bg-white/[0.02] transition-all group"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={primaryImage(property)}
                  alt={property.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute top-3 left-3">{statusBadge(property.status)}</div>
                {/* Menu */}
                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === property.id ? null : property.id)}
                    className="p-2 bg-black/60 rounded-lg text-white hover:bg-black/80 transition-colors"
                  >
                    <MoreVertical size={14} />
                  </button>
                  {openMenuId === property.id && (
                    <div className="absolute right-0 top-9 w-48 bg-bnb-dark border border-white/10 rounded-xl shadow-2xl z-10 overflow-hidden">
                      <Link href={`/rooms/${property.id}`} className="flex items-center gap-2 px-4 py-3 text-sm text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-colors">
                        <ExternalLink size={14} />View Listing
                      </Link>
                      <Link href={`/host/listings/${property.id}/edit`} className="flex items-center gap-2 px-4 py-3 text-sm text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-colors">
                        <Edit3 size={14} />Edit
                      </Link>
                      {property.status !== 'BANNED' && (
                        <button
                          onClick={() => {
                            setConfirmModal({ open: true, type: property.status === 'PUBLISHED' ? 'unpublish' : 'publish', propertyId: property.id });
                            setOpenMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-colors"
                        >
                          {property.status === 'PUBLISHED' ? <><EyeOff size={14} />Unpublish</> : <><Eye size={14} />Publish</>}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-bnb-cream line-clamp-1">{property.title}</h3>
                {property.location && (
                  <p className="text-xs text-bnb-silver/60 line-clamp-1">{property.location}</p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <p className="text-lg font-bold text-[#FF5A1F]">
                    KES {(property.price_per_night || 0).toLocaleString()}
                    <span className="text-xs text-bnb-silver/40 font-normal">/night</span>
                  </p>
                  {property.avg_rating && property.avg_rating > 0 ? (
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-[#FFD700] fill-[#FFD700]" />
                      <span className="text-xs font-bold text-bnb-cream">{property.avg_rating.toFixed(1)}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-bnb-silver/40">No reviews yet</span>
                  )}
                </div>
              </div>

              {/* AI Optimization Tips — per-listing analyser */}
              <div className="px-4 pb-4">
                <HostOptimizationTips
                  propertyId={property.id}
                  propertyName={property.title}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        open={confirmModal.open}
        title={confirmModal.type === 'remove' ? 'Remove Property' : confirmModal.type === 'publish' ? 'Publish Property' : 'Unpublish Property'}
        message={
          confirmModal.type === 'remove'
            ? 'This will permanently remove the property and all its bookings. This cannot be undone.'
            : confirmModal.type === 'publish'
            ? 'Your property will be visible to guests and open for bookings.'
            : 'Your property will be hidden from search results and guests cannot book it.'
        }
        danger={confirmModal.type === 'remove'}
        onCancel={() => setConfirmModal(prev => ({ ...prev, open: false }))}
        onConfirm={() => {
          if (confirmModal.propertyId && confirmModal.type !== 'remove') {
            publishMutation.mutate({ id: confirmModal.propertyId, publish: confirmModal.type === 'publish' });
          }
          setConfirmModal(prev => ({ ...prev, open: false }));
        }}
      />
    </div>
  );
}
