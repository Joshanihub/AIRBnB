'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Calendar, Search, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LocationPrompt } from '@/components/rooms/LocationPrompt';

export default function RoomsPage() {
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  
  // Use useMemo to stabilize the fetch function unless coords change.
  // This prevents useAdminData from triggering a reload on every render.
  const fetchRooms = useMemo(() => {
    return () => {
      if (coords) {
        return adminApiService.getRooms(`lat=${coords.lat}&lng=${coords.lng}&radius=50`);
      }
      return adminApiService.getRooms();
    };
  }, [coords]);

  const { data: rooms, isLoading } = useAdminData(fetchRooms);

  const handleLocationFound = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
  }, []);

  return (
    <div className="px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto w-full pt-40 pb-20 bg-bnb-dark">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-bnb-cream tracking-tight mb-4">Available Rooms</h1>
          <p className="text-bnb-silver/60 font-medium">Find the perfect space for your next stay.</p>
        </div>
        
        {coords && (
          <div className="flex items-center gap-2 px-4 py-2 bg-bnb-accent/10 border border-bnb-accent/20 rounded-xl text-bnb-accent text-xs font-bold uppercase tracking-widest">
            <MapPin className="w-4 h-4" /> Near your location
          </div>
        )}
      </div>

      <LocationPrompt onLocationFound={handleLocationFound} />

      {/* Date Picker Section */}
      <div className="glass-panel rounded-[32px] p-8 mb-20 grid md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Check In</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-accent/60" />
            <input 
              type="date" 
              className="bnb-input w-full pl-12"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-3">
          <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Check Out</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-accent/60" />
            <input 
              type="date" 
              className="bnb-input w-full pl-12"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-end">
          <Button className="btn-primary w-full h-14 gap-2">
            <Search className="w-5 h-5" /> Update Search
          </Button>
        </div>
      </div>

      {/* Rooms List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12 min-h-[400px]">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-[450px] rounded-[32px] bg-white/5 animate-pulse border border-white/5"></div>
          ))
        ) : (
          rooms?.length === 0 ? (
            <div className="col-span-full text-center py-20">
               <p className="text-bnb-silver/40 font-bold uppercase tracking-widest">No rooms found in this area</p>
            </div>
          ) : (
            rooms?.map((room) => (
              <div key={room.id} className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                <RoomCard room={room} />
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}
