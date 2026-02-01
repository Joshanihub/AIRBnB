'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Search, MapPin, Compass, Star, Laptop, Heart, Users, Mountain, Calendar } from 'lucide-react';
import { Room, OutcomeCategory } from '@/types';
import { roomsAPI } from '@/services/real-api';
import { useAuth } from '@/hooks/useAuth';
import { clsx } from 'clsx';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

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

export default function RoomsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [outcomes, setOutcomes] = useState<OutcomeCategory[]>([]);
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchOutcomes = async () => {
        try {
            const res = await api.get('/search/outcomes');
            setOutcomes(res.data);
        } catch (err) {
            console.error('Failed to fetch outcomes', err);
        }
    };
    fetchOutcomes();
  }, []);

  const fetchLiveStays = useCallback(async () => {
    setIsLoading(true);
    try {
      // Use the new search endpoint that supports outcomes
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (selectedOutcomes.length > 0) params.append('outcomes', selectedOutcomes.join(','));

      const response = await api.get(`/search/rooms?${params.toString()}`);
      setRooms(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedOutcomes]);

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
            <form onSubmit={(e) => { e.preventDefault(); fetchLiveStays(); }} className="relative w-full md:w-96 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
                <input type="text" placeholder="Where are you going?" className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/5 rounded-2xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </form>

            <div className="flex items-center gap-4">
                <div className="flex bg-black/20 p-1.5 rounded-2xl border border-white/5">
                <button onClick={() => setViewMode('list')} className={clsx("px-5 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", viewMode === 'list' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>List</button>
                <button onClick={() => setViewMode('map')} className={clsx("px-5 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", viewMode === 'map' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>Map</button>
                </div>
            </div>
          </div>

          {/* 2️⃣ EXPERIENCE-FIRST: Outcome Filters */}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[1,2,3].map(i => <div key={i} className="h-96 bg-white/5 animate-pulse rounded-[40px]" />)}
          </div>
        ) : rooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {rooms.map((room) => <RoomCard key={room.id} room={room} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center py-20 animate-in fade-in zoom-in-95 duration-700">
            <div className="w-20 h-20 bg-bnb-accent/10 rounded-[30px] flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-2xl font-bold text-bnb-cream mb-2">No stays match your criteria</h3>
            <p className="text-bnb-silver/40 text-sm max-w-xs mx-auto mb-12 text-center">
              Try adjusting your outcome filters or search keywords.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
