'use client';

import { useState, useEffect } from 'react';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X, Filter, ChevronDown } from 'lucide-react';
import { Room } from '@/types';
import { rooms as mockRooms } from '@/services/mockData';
import { clsx } from 'clsx';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';

// Dynamically import map to avoid SSR issues
const MapView = dynamic(() => import('@/components/rooms/WebMapView'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">Initializing Map...</div>
});

const AMENITY_OPTIONS = ['WiFi', 'Gym', 'AC', 'Bar', 'BBQ', 'Pool', 'Parking'];

export default function RoomsPage() {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Filter States
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [capacity, setCapacity] = useState<number | null>(null);

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    let filtered = mockRooms.filter(room => {
      const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrice = room.price_per_night >= priceRange[0] && room.price_per_night <= priceRange[1];
      const matchesCapacity = capacity ? room.capacity >= capacity : true;

      // Amenities check (if room.services exists in mock data)
      const roomAmenities = room.services?.map(s => s.name) || [];
      const matchesAmenities = selectedAmenities.every(a => roomAmenities.includes(a));

      return matchesSearch && matchesPrice && matchesCapacity && matchesAmenities;
    });

    setRooms(filtered);
    setShowFilters(false);
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setPriceRange([0, 1000]);
    setSelectedAmenities([]);
    setCapacity(null);
    setRooms(mockRooms);
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 md:pt-44">
      {/* Header & Filter Bar */}
      <div className="sticky top-20 md:top-24 z-30 px-6 sm:px-10 lg:px-16 pb-8 bg-bnb-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row gap-6 items-center justify-between pt-8">
          <form
            onSubmit={applyFilters}
            className="relative w-full md:w-96 group"
          >
            <button
              type="submit"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 hover:scale-110 transition-transform"
            >
              <Search className="w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
            </button>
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
              {(selectedAmenities.length > 0 || capacity) && (
                <span className="ml-1 w-4 h-4 bg-bnb-accent text-bnb-cream rounded-full flex items-center justify-center text-[8px]">
                  {selectedAmenities.length + (capacity ? 1 : 0)}
                </span>
              )}
            </button>

            {/* View Toggle */}
            <div className="flex bg-black/20 p-1.5 rounded-2xl border border-white/5">
              <button
                onClick={() => setViewMode('list')}
                className={clsx(
                  "flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all active:scale-95",
                  viewMode === 'list' ? "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20" : "text-bnb-silver/40 hover:text-bnb-silver"
                )}
              >
                <List className="w-3.5 h-3.5 pointer-events-none" />
                <span className="pointer-events-none">List</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={clsx(
                  "flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all active:scale-95",
                  viewMode === 'map' ? "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20" : "text-bnb-silver/40 hover:text-bnb-silver"
                )}
              >
                <MapIcon className="w-3.5 h-3.5 pointer-events-none" />
                <span className="pointer-events-none">Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Panel (Expandable) */}
        {showFilters && (
          <div className="max-w-[1400px] mx-auto mt-8 pt-8 border-t border-white/5 animate-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {/* Price Range */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-bnb-silver/40 mb-6">Price Range (per night)</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-[9px] text-bnb-silver/30 mb-2 uppercase">Min</p>
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                      className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-[9px] text-bnb-silver/30 mb-2 uppercase">Max</p>
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 0])}
                      className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Guests/Capacity */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-bnb-silver/40 mb-6">Min Capacity</h4>
                <div className="flex gap-2">
                  {[1, 2, 4, 6, 8].map(num => (
                    <button
                      key={num}
                      onClick={() => setCapacity(num)}
                      className={clsx(
                        "w-10 h-10 rounded-xl border text-xs font-bold transition-all",
                        capacity === num ? "bg-bnb-accent border-bnb-accent text-bnb-cream" : "bg-white/5 border-white/5 text-bnb-silver hover:border-white/20"
                      )}
                    >
                      {num}+
                    </button>
                  ))}
                  <button
                    onClick={() => setCapacity(null)}
                    className="px-3 text-[10px] text-bnb-silver/40 hover:text-bnb-accent"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-bnb-silver/40 mb-6">Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map(amenity => (
                    <button
                      key={amenity}
                      onClick={() => toggleAmenity(amenity)}
                      className={clsx(
                        "px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-tighter transition-all",
                        selectedAmenities.includes(amenity) ? "bg-bnb-accent/20 border-bnb-accent text-bnb-accent" : "bg-white/5 border-white/5 text-bnb-silver hover:border-white/20"
                      )}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-12 pt-8 border-t border-white/5">
              <button
                onClick={resetFilters}
                className="px-6 py-3 text-xs font-bold uppercase tracking-widest text-bnb-silver/40 hover:text-bnb-accent transition-colors"
              >
                Reset All
              </button>
              <Button onClick={() => applyFilters()} className="px-10">
                Apply Filters
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-12">
        {viewMode === 'list' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-10">
            {rooms.length > 0 ? (
              rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))
            ) : (
              <div className="col-span-full py-40 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-white/5 rounded-[30px] flex items-center justify-center mb-6">
                   <Filter className="w-8 h-8 text-bnb-silver/10" />
                </div>
                <h3 className="text-xl font-bold text-bnb-cream mb-2">No matching stays</h3>
                <p className="text-bnb-silver/40 text-sm max-w-xs mx-auto">Try adjusting your filters or search query to find what you're looking for.</p>
                <button onClick={resetFilters} className="mt-8 text-bnb-accent font-bold uppercase tracking-widest text-[10px] border-b border-bnb-accent/20 pb-1">Clear all filters</button>
              </div>
            )}
          </div>
        ) : (
          <div className="h-[70vh] rounded-[40px] overflow-hidden border border-white/10 shadow-2xl relative">
            <MapView rooms={rooms} />

            <div className="absolute bottom-10 left-10 z-10 hidden md:block">
              <div className="glass-panel p-6 rounded-3xl border-white/10 max-w-xs animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-bnb-accent/10 rounded-xl flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-bnb-accent" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-bnb-cream">Interactive Explorer</p>
                    <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">Coastal Regions</p>
                  </div>
                </div>
                <p className="text-xs text-bnb-silver/60 leading-relaxed mb-4">
                  Explore our curated stays geographically. Click on a marker to view details and check availability.
                </p>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full w-1/3 bg-bnb-accent" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
