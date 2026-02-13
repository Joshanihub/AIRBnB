'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';
import { Home, Plus, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';

type Property = {
  id: number;
  name: string;
  address?: string;
  price_per_night: number;
  currency?: string;
  is_published: boolean;
  is_active: boolean;
};

export default function HostHomesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/host/properties');
        setProperties(Array.isArray(response.data) ? response.data : []);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to load your homes');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-28 px-6">
        <div className="max-w-5xl mx-auto animate-pulse space-y-4">
          <div className="h-8 w-64 bg-white/10 rounded" />
          <div className="h-24 bg-white/5 rounded-2xl" />
          <div className="h-24 bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-12 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">Your Homes</h1>
            <p className="text-bnb-silver/60 mt-1">Manage listings, pricing, and publish status.</p>
          </div>
          <Link href="/host/homes/create">
            <Button className="btn-primary h-11 px-5 gap-2">
              <Plus className="w-4 h-4" />
              Add New Home
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        {properties.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <Home className="w-10 h-10 mx-auto text-bnb-silver/30 mb-3" />
            <h2 className="text-bnb-cream text-xl font-semibold mb-2">No listings yet</h2>
            <p className="text-bnb-silver/60 mb-6">Create your first home to start receiving bookings.</p>
            <Link href="/host/homes/create">
              <Button className="btn-primary h-11 px-6">Create First Listing</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {properties.map((property) => (
              <div key={property.id} className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 className="text-bnb-cream font-semibold text-lg">{property.name}</h3>
                  <p className="text-bnb-silver/60 text-sm mt-1">{property.address || 'Address not set'}</p>
                  <p className="text-bnb-accent text-sm mt-2 font-medium">
                    {property.currency || 'USD'} {property.price_per_night} / night
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${property.is_published ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                    {property.is_published ? 'Published' : 'Draft'}
                  </span>
                  <Link href={`/rooms/${property.id}`} className="inline-flex items-center gap-1 text-bnb-accent hover:text-bnb-cream text-sm font-medium">
                    View
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
