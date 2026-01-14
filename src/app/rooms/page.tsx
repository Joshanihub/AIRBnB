'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Calendar, Search, MapPin, DollarSign, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LocationPrompt } from '@/components/rooms/LocationPrompt';

export default function RoomsPage() {
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // State to trigger refetch with all filters
  const [filterParams, setFilterParams] = useState('');

  const fetchRooms = useMemo(() => {
    return () => adminApiService.getRooms(filterParams);
  }, [filterParams]);

  const { data: rooms, isLoading, refetch } = useAdminData(fetchRooms);

  const handleLocationFound = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
    updateSearch(lat, lng);
  }, []);

  const updateSearch = (lat?: number, lng?: number) => {
    const params = new URLSearchParams();
    
    // Prioritize passed coords (from prompt) or existing state
    const activeLat = lat || coords?.lat;
    const activeLng = lng || coords?.lng;

    if (activeLat && activeLng) {
      params.append('lat', activeLat.toString());
      params.append('lng', activeLng.toString());
      params.append('radius', '50');
    }

    if (checkIn) params.append('check_in', checkIn);
    if (checkOut) params.append('check_out', checkOut);
    if (minPrice) params.append('min_price', minPrice);
    if (maxPrice) params.append('max_price', maxPrice);

    setFilterParams(params.toString());
  };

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

      {/* Date & Filter Section */}
      <div className="glass-panel rounded-[32px] p-8 mb-20">
        <div className="grid md:grid-cols-3 gap-8 items-end">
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
          <div className="flex gap-4">
            <Button 
              onClick={() => setShowFilters(!showFilters)}
              variant="ghost" 
              className={clsx(
                "h-14 px-6 border rounded-2xl transition-all",
                showFilters ? "border-bnb-accent bg-bnb-accent/10 text-bnb-accent" : "border-white/10 text-bnb-silver"
              )}
            >
              <SlidersHorizontal className="w-5 h-5" />
            </Button>
            <Button onClick={() => updateSearch()} className="btn-primary flex-1 h-14 gap-2">
              <Search className="w-5 h-5" /> Update Search
            </Button>
          </div>
        </div>

        {/* Extended Filters (Price) */}
        {showFilters && (
          <div className="mt-8 pt-8 border-t border-white/5 grid md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-3">
              <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Price Range (Min - Max)</label>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
                  <input 
                    type="number" 
                    placeholder="Min" 
                    className="bnb-input w-full pl-10" 
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
                <div className="w-4 h-[1px] bg-white/10" />
                <div className="relative flex-1">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
                  <input 
                    type="number" 
                    placeholder="Max" 
                    className="bnb-input w-full pl-10" 
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-end">
               <p className="text-xs text-bnb-silver/40 leading-relaxed italic">
                 * Filters will refine your search based on live availability and property location data.
               </p>
            </div>
          </div>
        )}
      </div>

      {/* Rooms List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12 min-h-[400px]">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-[450px] rounded-[32px] bg-white/5 animate-pulse border border-white/5"></div>
          ))
        ) : (
          rooms?.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-white/5 rounded-[40px] border border-white/5">
               <p className="text-bnb-silver/40 font-bold uppercase tracking-widest">No rooms match your search criteria</p>
               <Button onClick={() => {
                 setCheckIn(''); setCheckOut(''); setMinPrice(''); setMaxPrice(''); setFilterParams('');
               }} variant="ghost" className="mt-4 text-bnb-accent underline underline-offset-4">Reset all filters</Button>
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

// Utility for class merging since clsx isn't globally available here without import
function clsx(...args: any[]) {
  return args.filter(Boolean).join(' ');
}
