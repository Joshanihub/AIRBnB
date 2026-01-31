'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X, ShieldCheck, Building2, ArrowRight, Compass, Star } from 'lucide-react';
import { Room } from '@/types';
import { roomsAPI } from '@/services/real-api';
import { useAuth } from '@/hooks/useAuth';
import { clsx } from 'clsx';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

const MapView = dynamic(() => import('@/components/rooms/WebMapView'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">Initializing Maps...</div>
});

const featuredExperiences = [
  { id: 1, name: 'Maasai Mara Safari', category: 'Safari', price: 450, rating: 4.9, image: 'https://images.unsplash.com/photo-1516422317184-268504999c4d', duration: '3 Days' },
  { id: 2, name: 'Diani Scuba Diving', category: 'Water Sport', price: 120, rating: 4.8, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5', duration: '4 Hours' },
];

export default function RoomsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLiveStays = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await roomsAPI.getRooms();
      const liveData = response.data?.data || [];
      const filtered = searchQuery 
        ? liveData.filter((room: Room) => 
            room.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            room.description?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : liveData;
      const randomized = [...filtered].sort(() => Math.random() - 0.5);
      setRooms(randomized);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchLiveStays();
  }, [fetchLiveStays]);

  const handleAdminAction = () => {
    if (user?.role === 'admin') {
      router.push('/admin/assets');
    } else {
      router.push('/login?redirect=/admin/assets');
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 md:pt-44 pb-20">
      <div className="sticky top-20 md:top-24 z-30 px-6 sm:px-10 lg:px-16 pb-8 bg-bnb-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row gap-6 items-center justify-between pt-8">
          <form onSubmit={(e) => { e.preventDefault(); fetchLiveStays(); }} className="relative w-full md:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
            <input type="text" placeholder="Search stays..." className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/5 rounded-2xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </form>
          <div className="flex items-center gap-4">
            <div className="flex bg-black/20 p-1.5 rounded-2xl border border-white/5">
              <button onClick={() => setViewMode('list')} className={clsx("px-5 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", viewMode === 'list' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>List</button>
              <button onClick={() => setViewMode('map')} className={clsx("px-5 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", viewMode === 'map' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>Map</button>
            </div>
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
            <h3 className="text-2xl font-bold text-bnb-cream mb-2">No stays available right now</h3>
            <p className="text-bnb-silver/40 text-sm max-w-xs mx-auto mb-12 text-center">
              Try adjusting your search or browse our recommended experiences.
            </p>

            {/* ADVENTURE RECOMMENDATIONS SECTION */}
            <div className="w-full max-w-4xl border-t border-white/5 pt-16">
               <div className="flex items-center justify-between mb-10">
                  <h4 className="text-xs font-bold text-bnb-cream uppercase tracking-[0.2em] flex items-center gap-3">
                     <Compass className="w-4 h-4 text-bnb-accent" />
                     Experiences guests love
                  </h4>
                  <Link href="/experiences" className="text-bnb-accent font-bold hover:text-bnb-cream transition-colors text-[10px] uppercase tracking-widest border-b border-bnb-accent/20 pb-1">
                     View All —
                  </Link>
               </div>

               <div className="grid md:grid-cols-2 gap-8">
                  {featuredExperiences.map(exp => (
                    <Link href={`/experiences/${exp.id}`} key={exp.id} className="glass-panel p-6 rounded-[32px] border-white/5 flex gap-6 hover:border-bnb-accent/30 transition-all group">
                       <div className="w-32 h-32 rounded-2xl overflow-hidden shrink-0">
                          <img src={exp.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={exp.name} />
                       </div>
                       <div className="flex flex-col justify-center">
                          <div className="flex items-center gap-1 text-bnb-accent mb-1">
                             <Star size={10} fill="currentColor" />
                             <span className="text-[10px] font-bold text-bnb-cream">{exp.rating} Verified</span>
                          </div>
                          <h5 className="font-bold text-bnb-cream mb-1">{exp.name}</h5>
                          <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">{exp.duration} • From ${exp.price}</p>
                       </div>
                    </Link>
                  ))}
               </div>
            </div>

            <div className="mt-20 pt-12 border-t border-white/5 w-full flex justify-center">
               <button onClick={handleAdminAction} className="text-[10px] font-bold text-bnb-silver/20 hover:text-bnb-accent transition-colors uppercase tracking-[0.3em]">
                  Overview
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
