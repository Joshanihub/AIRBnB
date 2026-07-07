'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { RoomCard } from '@/components/rooms/RoomCard';
import ViewToggle from '@/components/common/ViewToggle';
import { EnhancedFilterSystem } from '@/components/search/EnhancedFilterSystem';
import { LocationSuggestions } from '@/components/search/LocationSuggestions';
import { ModernDatePicker } from '@/components/search/ModernDatePicker';
import { Search, MapPin, Compass, Star, Laptop, Heart, Users, Mountain, Calendar, SlidersHorizontal, Home, Filter, X, Sparkles, DollarSign } from 'lucide-react';
import { Room, OutcomeCategory } from '@/types';
import { useAuth } from '@/hooks/useUnifiedAuth';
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

const amenityIcons: Record<string, string> = {
  'WiFi': '📶',
  'Air Conditioning': '❄️',
  'Heating': '🔥',
  'Kitchen': '🍳',
  'Parking': '🚗',
  'Free Parking': '🅿️',
  'Pool': '🏊',
  'Gym': '💪',
  'TV': '📺',
  'Washer': '🧺',
  'Balcony': '🌅',
  'Workspace': '💼'
};

interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
  is_included: boolean;
  popularity_score: number;
}

interface AmenityGroup {
  id: string;
  name: string;
  icon: string;
  amenities: Amenity[];
}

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
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('location') || searchParams?.get('q') || '');

  // Enhanced filter states
  const [minPrice, setMinPrice] = useState<string>(searchParams?.get('price_min') || '');
  const [maxPrice, setMaxPrice] = useState<string>(searchParams?.get('price_max') || '');
  const [capacity, setCapacity] = useState<string>(searchParams?.get('guests') || '');
  const [checkIn, setCheckIn] = useState<string>(searchParams?.get('check_in') || '');
  const [checkOut, setCheckOut] = useState<string>(searchParams?.get('check_out') || '');
  const [rating, setRating] = useState<string>(searchParams?.get('rating_min') || '');
  const [roomType, setRoomType] = useState<string>(searchParams?.get('room_type') || '');
  const [instantBook, setInstantBook] = useState<boolean>(searchParams?.get('instant_book') === 'true');
  const [showFilters, setShowFilters] = useState(false);
  const [amenities, setAmenities] = useState<AmenityGroup[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [amenitiesLoading, setAmenitiesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiFilters, setAiFilters] = useState<any>(null);
  const [isAiSearch, setIsAiSearch] = useState(false);
  const [hasProcessedAiQuery, setHasProcessedAiQuery] = useState(false);

  useEffect(() => {
    const fetchOutcomes = async () => {
      try {
        const res = await api.get('/search/outcomes');
        setOutcomes(res.data || []);

        const cat = searchParams?.get('category');
        if (cat === 'work') setSelectedOutcomes(['remote_work']);
      } catch (err) {
        console.error('Failed to fetch outcomes', err);
        setOutcomes([]);
        setError('Failed to fetch outcomes');
      }
    };
    fetchOutcomes();

    // Fetch amenities for filtering
    fetchAmenities();

    // Check for amenities from URL parameters (from explore page)
    const amenityParam = searchParams?.get('amenity');
    const amenitiesParam = searchParams?.get('amenities');
    
    if (amenityParam) {
      setSelectedAmenities([decodeURIComponent(amenityParam)]);
    } else if (amenitiesParam) {
      setSelectedAmenities(amenitiesParam.split(',').map(a => decodeURIComponent(a)));
    }

    // Check for rating filter from featured stays
    const minRatingParam = searchParams?.get('min_rating');
    if (minRatingParam) {
      setRating(minRatingParam);
    }

    // Check for sort parameter
    const sortParam = searchParams?.get('sort');
    if (sortParam === 'rating') {
      setRating('4.5');
    }
  }, [searchParams]);

  const fetchAmenities = async () => {
    setAmenitiesLoading(true);
    try {
      const response = await api.get('/rooms/amenities');
      setAmenities(response.data.groups || response.data || []);
    } catch (error) {
      console.error('Failed to fetch amenities:', error);
      setAmenities([]);
      setError('Failed to fetch amenities');
    } finally {
      setAmenitiesLoading(false);
    }
  };

  const fetchLiveStays = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('location', searchQuery);
      if (selectedOutcomes.length > 0) params.append('outcomes', selectedOutcomes.join(','));
      if (minPrice) params.append('price_min', minPrice);
      if (maxPrice) params.append('price_max', maxPrice);
      if (capacity) params.append('guests', capacity);
      if (checkIn) params.append('check_in', checkIn);
      if (checkOut) params.append('check_out', checkOut);
      if (rating) params.append('rating_min', rating);
      if (roomType) params.append('room_type', roomType);
      if (instantBook) params.append('instant_book', 'true');
      if (selectedAmenities.length > 0) params.append('amenities', selectedAmenities.join(','));

      const response = await api.get(`/search/stays?${params.toString()}`);
      const roomsData = response.data.stays || response.data.data || [];
      setRooms(roomsData);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
      setRooms([]);
      setError('Failed to fetch rooms');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedOutcomes, minPrice, maxPrice, capacity, checkIn, checkOut, rating, roomType, instantBook, selectedAmenities]);

  // Handle AI Search Query
  useEffect(() => {
    const aiQuery = searchParams?.get('ai_query');
    
    if (aiQuery && !hasProcessedAiQuery) {
      const performAiSearch = async () => {
        setIsLoading(true);
        setIsAiSearch(true);
        try {
          const res = await api.post('/rooms/ai-search', { query: aiQuery });
          setRooms(res.data.data || []);
          
          if (res.data.ai_filters) {
            setAiFilters(res.data.ai_filters);
            // Sync with regular filters so user can edit them
            if (res.data.ai_filters.location) setSearchQuery(res.data.ai_filters.location);
            if (res.data.ai_filters.min_price) setMinPrice(res.data.ai_filters.min_price.toString());
            if (res.data.ai_filters.max_price) setMaxPrice(res.data.ai_filters.max_price.toString());
            if (res.data.ai_filters.bedrooms) setCapacity((res.data.ai_filters.bedrooms * 2).toString());
          }
        } catch (err) {
          console.error(err);
          setError('AI search failed');
        } finally {
          setIsLoading(false);
          setIsAiSearch(false);
          setHasProcessedAiQuery(true);
          // Remove ai_query from URL to prevent re-triggering
          router.replace('/rooms', { scroll: false });
        }
      };
      performAiSearch();
    } else if (!isAiSearch && (!aiQuery || hasProcessedAiQuery)) {
      fetchLiveStays();
    }
  }, [fetchLiveStays, searchParams, hasProcessedAiQuery, isAiSearch, router]);

  const toggleOutcome = (id: string) => {
    setSelectedOutcomes(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAmenity = (amenityName: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityName) ? prev.filter(a => a !== amenityName) : [...prev, amenityName]
    );
  };

  const clearAllFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setCapacity('');
    setCheckIn('');
    setCheckOut('');
    setRating('');
    setRoomType('');
    setInstantBook(false);
    setSelectedOutcomes([]);
    setSelectedAmenities([]);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (minPrice || maxPrice) count++;
    if (capacity) count++;
    if (checkIn || checkOut) count++;
    if (rating) count++;
    if (roomType) count++;
    if (instantBook) count++;
    if (selectedOutcomes.length > 0) count++;
    if (selectedAmenities.length > 0) count++;
    return count;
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
                        "p-3.5 rounded-2xl border transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest relative",
                        showFilters ? "bg-bnb-accent border-bnb-accent text-white" : "bg-white/5 border-white/5 text-bnb-silver/40 hover:border-white/10"
                    )}
                >
                    <SlidersHorizontal size={18} />
                    <span className="hidden sm:inline">Filters</span>
                    {getActiveFiltersCount() > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-bnb-accent text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {getActiveFiltersCount()}
                      </span>
                    )}
                </button>
            </div>

            <div className="flex items-center gap-4">
                <ViewToggle view={viewMode} onViewChange={setViewMode} />
            </div>
          </div>

          {/* AI Filter Chips */}
          {aiFilters && (
            <div className="flex flex-wrap items-center gap-2 mt-4 p-4 rounded-2xl border border-bnb-accent/30 bg-bnb-accent/5">
              <div className="flex items-center gap-2 mr-2">
                <Sparkles className="w-4 h-4 text-bnb-accent" />
                <span className="text-sm font-bold text-bnb-accent uppercase tracking-wider">AI Extracted:</span>
              </div>
              {aiFilters.location && (
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs text-bnb-cream flex items-center gap-2">
                  <MapPin className="w-3 h-3 text-bnb-silver" />
                  {aiFilters.location}
                  <button onClick={() => { setAiFilters({...aiFilters, location: null}); setSearchQuery(''); }} className="hover:text-error"><X className="w-3 h-3" /></button>
                </div>
              )}
              {aiFilters.min_price && (
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs text-bnb-cream flex items-center gap-2">
                  <DollarSign className="w-3 h-3 text-bnb-silver" />
                  Min: ${aiFilters.min_price}
                  <button onClick={() => { setAiFilters({...aiFilters, min_price: null}); setMinPrice(''); }} className="hover:text-error"><X className="w-3 h-3" /></button>
                </div>
              )}
              {aiFilters.max_price && (
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs text-bnb-cream flex items-center gap-2">
                  <DollarSign className="w-3 h-3 text-bnb-silver" />
                  Max: ${aiFilters.max_price}
                  <button onClick={() => { setAiFilters({...aiFilters, max_price: null}); setMaxPrice(''); }} className="hover:text-error"><X className="w-3 h-3" /></button>
                </div>
              )}
              {aiFilters.bedrooms && (
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs text-bnb-cream flex items-center gap-2">
                  <Home className="w-3 h-3 text-bnb-silver" />
                  {aiFilters.bedrooms} Bedrooms
                  <button onClick={() => { setAiFilters({...aiFilters, bedrooms: null}); setCapacity(''); }} className="hover:text-error"><X className="w-3 h-3" /></button>
                </div>
              )}
            </div>
          )}

          {/* Expanded Filters Panel */}
          {showFilters && (
              <div className="p-8 rounded-[32px] glass-panel border-bnb-accent/20 bg-bnb-accent/[0.02] animate-in slide-in-from-top-4 duration-500 max-h-[80vh] overflow-y-auto">
                  {/* Filter Header */}
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-bnb-cream">Advanced Filters</h3>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={clearAllFilters}
                        className="text-sm text-bnb-silver/60 hover:text-bnb-accent transition-colors"
                      >
                        Clear All
                      </button>
                      <button
                        onClick={() => setShowFilters(false)}
                        className="p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {/* Price Range */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Price Range</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              placeholder="Min"
                              className="flex-1 bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
                              value={minPrice}
                              onChange={(e) => setMinPrice(e.target.value)}
                            />
                            <input
                              type="number"
                              placeholder="Max"
                              className="flex-1 bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
                              value={maxPrice}
                              onChange={(e) => setMaxPrice(e.target.value)}
                            />
                          </div>
                      </div>

                      {/* Guests */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Guests</label>
                          <select
                            className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 appearance-none"
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                          >
                              <option value="">Any</option>
                              {[1,2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n}+ Guests</option>)})
                          </select>
                      </div>

                      {/* Room Type */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Room Type</label>
                          <select
                            className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 appearance-none"
                            value={roomType}
                            onChange={(e) => setRoomType(e.target.value)}
                          >
                            <option value="">Any</option>
                            <option value="entire">Entire Place</option>
                            <option value="private">Private Room</option>
                            <option value="shared">Shared Room</option>
                          </select>
                      </div>

                      {/* Minimum Rating */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Minimum Rating</label>
                          <select
                            className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 appearance-none"
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                          >
                            <option value="">Any</option>
                            <option value="4">4+ Stars</option>
                            <option value="4.5">4.5+ Stars</option>
                            <option value="5">5 Stars</option>
                          </select>
                      </div>

                      {/* Check-in Date */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Check In</label>
                          <input
                            type="date"
                            className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
                            value={checkIn}
                            onChange={(e) => setCheckIn(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                          />
                      </div>

                      {/* Check-out Date */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Check Out</label>
                          <input
                            type="date"
                            className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50"
                            value={checkOut}
                            onChange={(e) => setCheckOut(e.target.value)}
                            min={checkIn || new Date().toISOString().split('T')[0]}
                          />
                      </div>

                      {/* Instant Book */}
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest ml-1">Instant Book</label>
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              className="w-4 h-4 text-bnb-accent bg-white/5 border-white/5 rounded focus:ring-bnb-accent/50"
                              checked={instantBook}
                              onChange={(e) => setInstantBook(e.target.checked)}
                            />
                            <span className="text-sm text-bnb-cream">Book instantly</span>
                          </label>
                      </div>

                      {/* Apply Filters Button */}
                      <div className="flex items-end">
                          <button
                            onClick={fetchLiveStays}
                            className="w-full h-12 bg-bnb-accent text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-bnb-accent/20 hover:scale-[1.02] transition-all"
                          >
                              Apply Filters
                          </button>
                      </div>
                  </div>

                  {/* Popular Amenities */}
                  {!amenitiesLoading && amenities.length > 0 && (
                    <div className="mt-8 pt-8 border-t border-white/10">
                      <h4 className="text-sm font-bold text-bnb-cream mb-4">Popular Amenities</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {(amenities || []).slice(0, 12).map(amenity => (
                            <button
                              key={amenity.id}
                              onClick={() => toggleAmenity(amenity.name)}
                              className={clsx(
                                "flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-xs",
                                selectedAmenities.includes(amenity.name)
                                  ? "bg-bnb-accent border-bnb-accent text-white"
                                  : "bg-white/5 border-white/10 text-bnb-silver/60 hover:border-white/20"
                              )}
                            >
                              <span className="text-sm">{amenityIcons[amenity.name] || '🏠'}</span>
                              <span className="truncate">{amenity.name}</span>
                            </button>
                        ))}
                      </div>
                    </div>
                  )}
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
                            "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all text-xs font-bold uppercase tracking-wider whitespace-nowrap",
                            isActive
                                ? "bg-bnb-accent border-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20"
                                : "bg-white/5 border-white/10 text-bnb-silver/60 hover:border-white/20 hover:text-bnb-silver"
                        )}
                        aria-pressed={isActive}
                      >
                          <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                          <span>{(outcome as any).name || (outcome as any).label || outcome.id}</span>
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
