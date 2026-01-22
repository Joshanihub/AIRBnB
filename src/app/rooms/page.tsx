'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X, ShieldCheck, Building2, ArrowRight } from 'lucide-react';
import { Room } from '@/types';
import { adminApiService } from '@/services/admin/api';
import { useAuth } from '@/hooks/useAuth';
import { clsx } from 'clsx';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

const MapView = dynamic(() => import('@/components/rooms/WebMapView'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">Initializing Maps...</div>
});

const AMENITY_OPTIONS = ['WiFi', 'Gym', 'AC', 'Bar', 'BBQ', 'Pool', 'Parking'];

export default function RoomsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Filter States
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [capacity, setCapacity] = useState<number | null>(null);

  const fetchLiveStays = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (priceRange[0] > 0) params.append('min_price', priceRange[0].toString());
      if (priceRange[1] < 2000) params.append('max_price', priceRange[1].toString());
      if (capacity) params.append('capacity', capacity.toString());
      selectedAmenities.forEach(a => params.append('amenities', a));

      const response: any = await adminApiService.getRooms(params.toString());
      const liveData = Array.isArray(response) ? response : response?.data || [];

      // Randomize the display from different owners for a fresh experience
      const randomized = [...liveData].sort(() => Math.random() - 0.5);
      setRooms(randomized);
    } catch (err) {
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, priceRange, selectedAmenities, capacity]);

  useEffect(() => {
    fetchLiveStays();
  }, [fetchLiveStays]);

  const handleAdminAction = () => {
    if (user?.role === 'admin') {
      router.push('/admin/assets');
    } else {
      // Secure Redirection: Redirect to login with intent to return to Assets tab
      router.push('/login?redirect=/admin/assets');
    }
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setPriceRange([0, 2000]);
    setSelectedAmenities([]);
    setCapacity(null);
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 md:pt-44 pb-20">
      {/* Search, Filter, and Map controls - Available to everyone */}
      <div className="sticky top-20 md:top-24 z-30 px-6 sm:px-10 lg:px-16 pb-8 bg-bnb-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row gap-6 items-center justify-between pt-8">
          <form
            onSubmit={(e) => { e.preventDefault(); fetchLiveStays(); }}
            className="relative w-full md:w-96 group"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
            <input
              type="text"
              placeholder="Search coastal stays..."
              className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/5 rounded-2xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={clsx(
                "flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 border rounded-2xl text-xs font-bold uppercase tracking-widest transition-all active:scale-95",
                showFilters || selectedAmenities.length > 0 || capacity
                  ? "bg-bnb-accent/10 border-bnb-accent text-bnb-accent"
                  : "bg-white/5 border-white/5 text-bnb-silver hover:bg-white/10"
              )}
            >
              <SlidersHorizontal className="w-4 h-4 pointer-events-none" />
              <span className="pointer-events-none">Filters</span>
            </button>

            <div className="flex bg-black/20 p-1.5 rounded-2xl border border-white/5">
              <button onClick={() => setViewMode('list')} className={clsx("px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase transition-all active:scale-95", viewMode === 'list' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>List</button>
              <button onClick={() => setViewMode('map')} className={clsx("px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase transition-all active:scale-95", viewMode === 'map' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>Map</button>
            </div>
          </div>
        </div>

        {/* Expandable Filter Panel */}
        {showFilters && (
          <div className="max-w-[1400px] mx-auto mt-8 pt-8 border-t border-white/5 animate-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-8">
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-bnb-silver/40 mb-6">Price Range</h4>
                <div className="flex items-center gap-4">
                  <input type="number" value={priceRange[0]} onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])} className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream" placeholder="Min" />
                  <input type="number" value={priceRange[1]} onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 0])} className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream" placeholder="Max" />
                </div>
              </div>
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-bnb-silver/40 mb-6">Min Capacity</h4>
                <div className="flex gap-2">
                  {[1, 2, 4, 6].map(num => (
                    <button key={num} onClick={() => setCapacity(num)} className={clsx("w-10 h-10 rounded-xl border text-xs font-bold transition-all", capacity === num ? "bg-bnb-accent border-bnb-accent text-bnb-cream" : "bg-white/5 border-white/5 text-bnb-silver")}>{num}+</button>
                  ))}
                </div>
              </div>
              <div className="flex items-end justify-end gap-4">
                <Button onClick={resetFilters} variant="ghost" className="text-bnb-silver/40 hover:text-bnb-accent uppercase text-[10px] font-bold tracking-widest">Reset All</Button>
                <Button onClick={fetchLiveStays} className="btn-primary px-10">Apply Filters</Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 mt-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[1,2,3].map(i => <div key={i} className="h-96 bg-white/5 animate-pulse rounded-[40px]" />)}
          </div>
        ) : rooms.length > 0 ? (
          viewMode === 'list' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {rooms.map((room) => <RoomCard key={room.id} room={room} />)}
            </div>
          ) : (
            <div className="h-[70vh] rounded-[40px] overflow-hidden border border-white/10 shadow-2xl relative">
              <MapView rooms={rooms} />
            </div>
          )
        ) : (
          /* THE SPECIFIC EMPTY STATE SECTION REQUESTED */
          <div className="col-span-full py-40 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-bnb-accent/10 rounded-[30px] flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-xl font-bold text-bnb-cream mb-2">No Stays Found</h3>
            <p className="text-bnb-silver/40 text-sm max-w-xs mx-auto mb-8">
              This region is waiting for its first luxury retreat. Log in as an administrator to list your property now.
            </p>
            <button
              onClick={handleAdminAction}
              className="transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 btn-primary py-3.5 text-sm btn-primary px-12"
            >
              Open Management Console
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
