'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Calendar, Search, MapPin, DollarSign, SlidersHorizontal, Users, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LocationPrompt } from '@/components/rooms/LocationPrompt';
import { clsx } from 'clsx';

const AMENITY_OPTIONS = ['WiFi', 'Gym', 'AC', 'Bar', 'BBQ', 'Pool', 'Parking'];

export default function RoomsPage() {
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [capacity, setCapacity] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  
  const [filterParams, setFilterParams] = useState('');

  const fetchRooms = useMemo(() => {
    return () => adminApiService.getRooms(filterParams);
  }, [filterParams]);

  const { data: rooms, isLoading } = useAdminData(fetchRooms);

  const handleLocationFound = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
    updateSearch(lat, lng);
  }, [filterParams]);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const updateSearch = (lat?: number, lng?: number) => {
    const params = new URLSearchParams();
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
    if (capacity) params.append('capacity', capacity);
    
    selectedAmenities.forEach(a => params.append('amenities', a));

    setFilterParams(params.toString());
  };

  return (
    <div className="px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto w-full pt-40 pb-20 bg-bnb-dark min-h-screen">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="animate-in fade-in slide-in-from-left-4 duration-700">
          <h1 className="text-4xl md:text-5xl font-bold text-bnb-cream tracking-tight mb-4">Available Rooms</h1>
          <p className="text-bnb-silver/60 font-medium leading-relaxed">Find the perfect space for your next stay with our real-time discovery engine.</p>
        </div>
        
        {coords && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-xs font-bold uppercase tracking-widest animate-pulse">
            <MapPin className="w-4 h-4" /> Near your location
          </div>
        )}
      </div>

      <LocationPrompt onLocationFound={handleLocationFound} />

      {/* Date & Filter Section */}
      <div className="glass-panel rounded-[40px] p-10 mb-20 border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-bnb-accent/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="grid md:grid-cols-4 gap-8 items-end relative z-10">
          <div className="space-y-3">
            <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Check In</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-accent/60" />
              <input type="date" className="bnb-input w-full pl-12" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
            </div>
          </div>
          <div className="space-y-3">
            <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Check Out</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-accent/60" />
              <input type="date" className="bnb-input w-full pl-12" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
          </div>
          <div className="space-y-3">
            <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Guests</label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-accent/60" />
              <input type="number" placeholder="How many?" className="bnb-input w-full pl-12" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-4">
            <Button onClick={() => setShowFilters(!showFilters)} variant="ghost" className={clsx("h-14 px-6 border rounded-2xl transition-all", showFilters ? "border-bnb-accent bg-bnb-accent/10 text-bnb-accent" : "border-white/10 text-bnb-silver")}>
              <SlidersHorizontal className="w-5 h-5" />
            </Button>
            <Button onClick={() => updateSearch()} className="btn-primary flex-1 h-14 gap-2 border-none">
              <Search className="w-5 h-5" /> Update Search
            </Button>
          </div>
        </div>

        {/* Extended Filters */}
        {showFilters && (
          <div className="mt-10 pt-10 border-t border-white/5 space-y-10 animate-in fade-in slide-in-from-top-4 duration-500 relative z-10">
            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Price Range (Min - Max)</label>
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
                    <input type="number" placeholder="Min" className="bnb-input w-full pl-10" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                  </div>
                  <div className="w-4 h-[1px] bg-white/10" />
                  <div className="relative flex-1">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
                    <input type="number" placeholder="Max" className="bnb-input w-full pl-10" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em] ml-1">Must Have Amenities</label>
                <div className="flex flex-wrap gap-3">
                  {AMENITY_OPTIONS.map((amenity) => (
                    <button
                      key={amenity}
                      onClick={() => toggleAmenity(amenity)}
                      className={clsx(
                        "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
                        selectedAmenities.includes(amenity) 
                          ? "bg-bnb-accent/20 border-bnb-accent text-bnb-accent shadow-[0_0_15px_rgba(235,94,40,0.2)]" 
                          : "bg-white/5 border-white/5 text-bnb-silver/40 hover:border-white/20"
                      )}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-6 rounded-3xl bg-bnb-accent/[0.02] border border-bnb-accent/10 flex items-center gap-4">
               <ShieldCheck className="w-5 h-5 text-bnb-accent opacity-50" />
               <p className="text-[10px] text-bnb-silver/40 uppercase tracking-[0.15em] font-bold">Filters are applied against verified live property data</p>
            </div>
          </div>
        )}
      </div>

      {/* Rooms List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12 min-h-[400px]">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-[500px] rounded-[40px] bg-white/5 animate-pulse border border-white/5" />
          ))
        ) : rooms?.length === 0 ? (
          <div className="col-span-full text-center py-20 glass-panel rounded-[40px] border-white/5 border-dashed">
             <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-10 h-10 text-bnb-silver/20" />
             </div>
             <p className="text-bnb-silver/40 font-bold uppercase tracking-[0.2em]">No properties match your specific criteria</p>
             <button onClick={() => {
               setCheckIn(''); setCheckOut(''); setMinPrice(''); setMaxPrice(''); setCapacity(''); setSelectedAmenities([]); setFilterParams('');
             }} className="mt-6 text-bnb-accent font-bold text-xs uppercase tracking-widest underline underline-offset-8 hover:text-bnb-cream transition-colors">Reset all filters</button>
          </div>
        ) : (
          rooms?.map((room) => (
            <div key={room.id} className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <RoomCard room={room} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
