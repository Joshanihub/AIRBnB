'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { RoomCard } from '@/components/rooms/RoomCard';
import ViewToggle from '@/components/common/ViewToggle';
import { Search, MapPin, Compass, Star, Laptop, Heart, Users, Mountain, Calendar, SlidersHorizontal } from 'lucide-react';
import { Room, OutcomeCategory } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { clsx } from 'clsx';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/services/api';
import { useTranslation } from '@/hooks/useTranslation';

const MapView = dynamic(() => import('@/components/rooms/WebMapView'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">Initializing Maps...</div>
});

const outcomeIcons: Record<string, any> = {
    laptop: Laptop,
    heart: Heart,
    users: Users,
    mountain: Mountain,
    calendar: Calendar
};

function RoomsContent() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [outcomes, setOutcomes] = useState<OutcomeCategory[]>([]);
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  // New Filter States
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [capacity, setCapacity] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchOutcomes = async () => {
        try {
            const res = await api.get('/search/outcomes');
            setOutcomes(res.data);

            const cat = searchParams.get('category');
            if (cat) {
                if (cat === 'work') setSelectedOutcomes(['remote_work']);
            }
        } catch (err) {
            console.error('Failed to fetch outcomes', err);
        }
    };
    fetchOutcomes();
  }, [searchParams]);

  const fetchLiveStays = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (selectedOutcomes.length > 0) params.append('outcomes', selectedOutcomes.join(','));
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (capacity) params.append('capacity', capacity);

      const response = await api.get(`/search/rooms?${params.toString()}`);
      const roomsData = response.data.data || [];
      setRooms(roomsData);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedOutcomes, minPrice, maxPrice, capacity]);

  useEffect(() => {
    fetchLiveStays();
  }, [fetchLiveStays]);

  const toggleOutcome = (id: string) => {
      setSelectedOutcomes(prev =>
        prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      );
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 md:pt-44 pb-20">
      <div className="sticky top-20 md:top-24 z-30 px-6 sm:px-10 lg:px-16 pb-8 bg-bnb-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1400px] mx-auto flex flex-col gap-8 pt-8">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="flex items-center gap-4 w-full md:w-auto">
                <form onSubmit={(e) => { e.preventDefault(); fetchLiveStays(); }} className="relative flex-1 md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
                    <input
                        type="text"
                        placeholder={t('home.placeholder')}
                        className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/5 rounded-2xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </form>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={clsx(
                        "p-3.5 rounded-2xl border transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest",
                        showFilters ? "bg-bnb-accent border-bnb-accent text-white" : "bg-white/5 border-white/5 text-bnb-silver/40 hover:border-white/10"
                    )}
                >
                    <SlidersHorizontal size={18} />
                    <span className="hidden sm:inline">Filters</span>
                </button>
            </div>

            <div className="flex items-center gap-4">
                <ViewToggle view={viewMode} onViewChange={setViewMode} />
            </div>
          </div>

          {/* Expanded Filters Panel */}
          {showFilters && (
              <div className="p-8 rounded-[32px] glass-panel border-bnb-accent/20 bg-bnb-accent/[0.02] animate-in slide-in-from-top-4 duration-500 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-8">
                  <div className="space-y-3">
                      <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Min Price</label>
                      <input
                        type="number"
                        placeholder="0"
                        className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                      />
                  </div>
                  <div className="space-y-3">
                      <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Max Price</label>
                      <input
                        type="number"
                        placeholder="1000+"
                        className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                      />
                  </div>
                  <div className="space-y-3">
                      <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Guests</label>
                      <select
                        className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 appearance-none"
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                      >
                          <option value="">Any</option>
                          {[1,2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n}+ Guests</option>)}
                      </select>
                  </div>
                  <div className="flex items-end">
                      <button
                        onClick={fetchLiveStays}
                        className="w-full h-12 bg-bnb-accent text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-bnb-accent/20 hover:scale-[1.02] transition-all"
                      >
                          Apply Filters
                      </button>
                  </div>
              </div>
          )}

          <div className="flex flex-wrap gap-3">
              {outcomes.map(outcome => {
                  const Icon = outcomeIcons[outcome.icon] || Compass;
                  const isActive = selectedOutcomes.includes(outcome.id);
                  return (
                      <button
                        key={outcome.id}
                        onClick={() => toggleOutcome(outcome.id)}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all text-xs font-bold uppercase tracking-wider",
                            isActive
                                ? "bg-bnb-accent border-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20"
                                : "bg-white/5 border-white/10 text-bnb-silver/60 hover:border-white/20"
                        )}
                      >
                          <Icon className="w-4 h-4" />
                          {outcome.label}
                      </button>
                  );
              })}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 mt-12">
        {isLoading ? (
          <div className={viewMode === 'map' ? "h-[600px] glass-panel rounded-[40px] flex items-center justify-center" : "grid grid-cols-1 md:grid-cols-3 gap-10"}>
            {viewMode === 'map' ? (
              <div className="text-bnb-silver/40 uppercase tracking-widest font-bold animate-pulse">
                Loading map...
              </div>
            ) : (
              [1,2,3].map(i => <div key={i} className="h-96 bg-white/5 animate-pulse rounded-[40px]" />)
            )}
          </div>
        ) : rooms.length > 0 ? (
          <>
            {viewMode === 'map' ? (
              <div className="h-[600px] glass-panel rounded-[40px] overflow-hidden border border-white/5">
                <MapView rooms={rooms} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {rooms.map((room) => <RoomCard key={room.id} room={room} />)}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center py-20 animate-in fade-in zoom-in-95 duration-700">
            <div className="w-20 h-20 bg-bnb-accent/10 rounded-[30px] flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-2xl font-bold text-bnb-cream mb-2">{t('home.empty')}</h3>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RoomsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <RoomsContent />
        </Suspense>
    );
}
