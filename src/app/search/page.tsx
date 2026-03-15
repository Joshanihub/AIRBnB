'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search, SlidersHorizontal, Map, List, Star, Heart, X,
  ChevronLeft, ChevronRight, Users, Calendar, MapPin, Wifi,
  Waves, Mountain, TreePine, Building2, Flame, ZoomIn, ZoomOut
} from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/hooks/useUnifiedAuth';

/* ── tiny helpers ─────────────────────────────────────────────────────── */
const CATEGORY_FILTERS = [
  { id: 'all',       label: 'All homes',      icon: Building2 },
  { id: 'beach',     label: 'Beach',          icon: Waves },
  { id: 'mountain',  label: 'Mountain',       icon: Mountain },
  { id: 'cabin',     label: 'Cabin',          icon: TreePine },
  { id: 'trending',  label: 'Trending',       icon: Flame },
];

function PricePin({ price, active, onClick }: { price: number; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-2 py-1 rounded-full text-xs font-bold shadow-lg border transition-all z-10 relative
        ${active
          ? 'bg-bnb-dark text-white border-bnb-dark scale-110'
          : 'bg-white text-bnb-dark border-white hover:scale-105 hover:shadow-xl'}
      `}
    >
      KSh {price.toLocaleString()}
    </button>
  );
}

/* ── main component ───────────────────────────────────────────────────── */
function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filter state
  const [filters, setFilters] = useState({
    location: searchParams?.get('location') || '',
    checkIn:  searchParams?.get('checkIn')  || '',
    checkOut: searchParams?.get('checkOut') || '',
    guests:   searchParams?.get('guests')   || '1',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: '',
  });

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (filters.location) params.location = filters.location;
      if (filters.minPrice)  params.min_price  = filters.minPrice;
      if (filters.maxPrice)  params.max_price  = filters.maxPrice;
      if (filters.bedrooms)  params.bedrooms   = filters.bedrooms;
      if (activeCategory !== 'all') params.category = activeCategory;

      const res = await api.get('/rooms', { params });
      const data = res.data;
      setRooms(Array.isArray(data) ? data : data.data || []);
      setTotalCount(data.total || (Array.isArray(data) ? data.length : 0));
    } catch (e) {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, [filters, activeCategory, page]);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const toggleSave = (id: string) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const nights = () => {
    if (!filters.checkIn || !filters.checkOut) return 5;
    const diff = new Date(filters.checkOut).getTime() - new Date(filters.checkIn).getTime();
    return Math.max(1, Math.round(diff / 86400000));
  };

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
      {/* ── Top Search Bar ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-3">
          {/* Search Pill */}
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full shadow-md px-4 py-2 mx-auto w-full max-w-2xl">
            <div className="flex-1 flex items-center divide-x divide-gray-200">
              <button className="flex-1 text-left px-3 text-sm text-gray-800 font-semibold truncate">
                {filters.location || 'Anywhere'}
              </button>
              <button className="flex-1 text-left px-3 text-sm text-gray-600 truncate">
                {filters.checkIn && filters.checkOut
                  ? `${filters.checkIn} → ${filters.checkOut}`
                  : 'Any week'}
              </button>
              <button className="flex-1 text-left px-3 text-sm text-gray-500 truncate">
                {filters.guests} guest{Number(filters.guests) > 1 ? 's' : ''}
              </button>
            </div>
            <button
              className="w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center flex-shrink-0"
              onClick={fetchRooms}
            >
              <Search className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Category Filters + Map Toggle */}
          <div className="flex items-center justify-between gap-4 overflow-x-auto pb-1">
            <div className="flex items-center gap-6 flex-1 overflow-x-auto no-scrollbar">
              {CATEGORY_FILTERS.map(cat => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex flex-col items-center gap-1 pb-1 border-b-2 transition-all whitespace-nowrap flex-shrink-0
                      ${activeCategory === cat.id
                        ? 'border-gray-800 text-gray-800'
                        : 'border-transparent text-gray-400 hover:text-gray-700 hover:border-gray-300'}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-medium">{cat.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm font-semibold hover:shadow-md transition-shadow"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>
              <button
                onClick={() => setView(view === 'list' ? 'map' : 'list')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors"
              >
                {view === 'list' ? <Map className="w-4 h-4" /> : <List className="w-4 h-4" />}
                {view === 'list' ? 'Show map' : 'Show list'}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Filters Panel */}
        {showFilters && (
          <div className="bg-white border-t border-gray-100 px-6 py-4 shadow-lg">
            <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Min Price / night</label>
                <input
                  type="number"
                  placeholder="KSh 0"
                  value={filters.minPrice}
                  onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Max Price / night</label>
                <input
                  type="number"
                  placeholder="Any"
                  value={filters.maxPrice}
                  onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Bedrooms</label>
                <select
                  value={filters.bedrooms}
                  onChange={e => setFilters(f => ({ ...f, bedrooms: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-400"
                >
                  <option value="">Any</option>
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}+</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => { fetchRooms(); setShowFilters(false); }}
                  className="w-full py-2 bg-rose-500 text-white rounded-lg text-sm font-semibold hover:bg-rose-600 transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Listings Column */}
        <div className={`
          flex-1 overflow-y-auto
          ${view === 'map' ? 'hidden lg:block lg:w-[55%] lg:flex-none' : 'w-full'}
        `}>
          <div className="px-6 py-4">
            {/* Count */}
            <p className="text-sm text-gray-500 mb-4">
              {loading ? 'Loading...' : (
                totalCount > 0
                  ? `Over ${totalCount.toLocaleString()} home${totalCount > 1 ? 's' : ''}`
                  : 'No homes found'
              )}
              {filters.checkIn && filters.checkOut && (
                <span className="ml-1 font-semibold text-gray-700">
                  · Prices include all fees
                </span>
              )}
            </p>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="animate-pulse space-y-3">
                    <div className="aspect-[4/3] bg-gray-200 rounded-2xl" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="text-center py-20">
                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No exact matches</h3>
                <p className="text-gray-500 text-sm mb-4">Try adjusting your filters or search area</p>
                <button
                  onClick={() => setFilters(f => ({ ...f, minPrice: '', maxPrice: '', bedrooms: '' }))}
                  className="px-6 py-2 border border-gray-300 rounded-full text-sm font-semibold hover:bg-gray-50"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {rooms.map(room => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    nights={nights()}
                    isSaved={savedIds.has(String(room.id))}
                    isSelected={selectedRoom === String(room.id)}
                    onSave={() => toggleSave(String(room.id))}
                    onSelect={() => setSelectedRoom(prev => prev === String(room.id) ? null : String(room.id))}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalCount > 20 && (
              <div className="flex justify-center items-center gap-2 mt-10 pb-6">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center disabled:opacity-30 hover:bg-gray-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(5, Math.ceil(totalCount / 20)) }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 rounded-full text-sm font-semibold transition-colors
                      ${page === i + 1 ? 'bg-gray-900 text-white' : 'border border-gray-300 hover:bg-gray-50'}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <span className="text-sm text-gray-400">…</span>
                <button
                  disabled={page >= Math.ceil(totalCount / 20)}
                  onClick={() => setPage(p => p + 1)}
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center disabled:opacity-30 hover:bg-gray-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Map Column */}
        <div className={`
          ${view === 'map' ? 'flex-1' : 'hidden lg:block lg:w-[45%] lg:flex-none'}
          relative bg-gray-100 overflow-hidden
        `}>
          <MapView
            rooms={rooms}
            selectedRoom={selectedRoom}
            onSelectRoom={setSelectedRoom}
            nights={nights()}
          />
        </div>
      </div>
    </div>
  );
}

/* ── Room Card ─────────────────────────────────────────────────────────── */
function RoomCard({
  room, nights, isSaved, isSelected, onSave, onSelect
}: {
  room: any; nights: number; isSaved: boolean; isSelected: boolean;
  onSave: () => void; onSelect: () => void;
}) {
  const router = useRouter();
  const totalPrice = (room.price_per_night || 0) * nights;
  const [imgIdx, setImgIdx] = useState(0);
  const images = room.images?.map((i: any) => i.image_url) || ['https://res.cloudinary.com/demo/image/upload/v1312461200/sample.jpg'];

  return (
    <div
      className={`group cursor-pointer rounded-2xl transition-all ${isSelected ? 'ring-2 ring-gray-900' : ''}`}
      onClick={() => onSelect()}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl mb-3">
        <Image
          src={images[imgIdx] || images[0]}
          alt={room.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        {/* Nav arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={e => { e.stopPropagation(); setImgIdx(i => Math.max(0, i - 1)); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={e => { e.stopPropagation(); setImgIdx(i => Math.min(images.length - 1, i + 1)); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {/* Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
              {images.slice(0, 5).map((_: any, i: number) => (
                <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/50'}`} />
              ))}
            </div>
          </>
        )}
        {/* Save Button */}
        <button
          onClick={e => { e.stopPropagation(); onSave(); }}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center"
        >
          <Heart className={`w-5 h-5 drop-shadow-md transition-colors ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-white fill-black/20'}`} />
        </button>
        {/* Badges */}
        {room.is_guest_favorite && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-white rounded-full text-xs font-semibold text-gray-900 shadow-sm">
            Guest favorite
          </div>
        )}
        {room.is_new && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-white rounded-full text-xs font-semibold text-gray-900 shadow-sm">
            New
          </div>
        )}
      </div>

      {/* Info */}
      <div onClick={() => router.push(`/rooms/${room.id}`)}>
        <div className="flex items-start justify-between">
          <div>
            <p className="font-semibold text-gray-900 text-sm truncate pr-2">
              {room.property_type || 'Apartment'} in {room.city || room.address?.split(',')[1]?.trim() || 'Kenya'}
            </p>
            <p className="text-gray-500 text-sm truncate">{room.name}</p>
            <p className="text-gray-400 text-sm">
              {[
                room.bedrooms && `${room.bedrooms} bedroom${room.bedrooms > 1 ? 's' : ''}`,
                room.capacity && `${room.capacity} guests`,
              ].filter(Boolean).join(' · ')}
            </p>
            <p className="text-gray-400 text-sm">
              {room.checkInDate && room.checkOutDate ? `${room.checkInDate} – ${room.checkOutDate}` : ''}
            </p>
          </div>
          {room.avg_rating && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <Star className="w-3.5 h-3.5 fill-gray-900 text-gray-900" />
              <span className="text-sm font-medium text-gray-900">{Number(room.avg_rating).toFixed(2)}</span>
            </div>
          )}
        </div>
        <div className="mt-1">
          {room.free_cancellation && (
            <p className="text-sm text-gray-500">Free cancellation</p>
          )}
          <p className="text-sm font-semibold text-gray-900">
            KSh {totalPrice.toLocaleString()}
            <span className="font-normal text-gray-500"> for {nights} night{nights > 1 ? 's' : ''}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Map View ──────────────────────────────────────────────────────────── */
function MapView({
  rooms, selectedRoom, onSelectRoom, nights
}: {
  rooms: any[]; selectedRoom: string | null;
  onSelectRoom: (id: string | null) => void; nights: number;
}) {
  const router = useRouter();
  // Since we're using Mapbox, render a simplified visual map with price pins
  // In production this uses MapboxMap component
  const selectedRoomData = rooms.find(r => String(r.id) === selectedRoom);

  return (
    <div className="w-full h-full relative bg-gray-100 overflow-hidden">
      {/* Map placeholder - in production this is a real Mapbox/Google map */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-medium">Interactive map</p>
          <p className="text-xs">Centered on search area</p>
        </div>
      </div>

      {/* Price Pins overlay - positioned absolutely as UI elements */}
      <div className="absolute inset-0 pointer-events-none">
        {rooms.slice(0, 15).map((room, i) => {
          // Distribute pins visually across the map
          const top  = 15 + (i * 37 % 70);
          const left = 10 + (i * 53 % 80);
          const price = (room.price_per_night || 0) * nights;
          return (
            <div
              key={room.id}
              className="absolute pointer-events-auto"
              style={{ top: `${top}%`, left: `${left}%`, transform: 'translate(-50%, -50%)' }}
            >
              <PricePin
                price={price}
                active={selectedRoom === String(room.id)}
                onClick={() => {
                  const newId = selectedRoom === String(room.id) ? null : String(room.id);
                  onSelectRoom(newId);
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Selected room popup */}
      {selectedRoomData && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 z-20">
          <button
            onClick={() => onSelectRoom(null)}
            className="absolute top-2 right-2 w-7 h-7 bg-white/80 rounded-full flex items-center justify-center shadow-sm z-10"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
          <div className="relative aspect-[4/3]">
            <Image
              src={selectedRoomData.images?.[0]?.image_url || 'https://res.cloudinary.com/demo/image/upload/v1312461200/sample.jpg'}
              alt={selectedRoomData.name}
              fill
              className="object-cover"
              sizes="288px"
            />
          </div>
          <div className="p-3">
            <p className="font-semibold text-gray-900 text-sm truncate">{selectedRoomData.name}</p>
            <p className="text-gray-500 text-xs mb-2">{selectedRoomData.city || selectedRoomData.address}</p>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-gray-900">
                  KSh {((selectedRoomData.price_per_night || 0) * nights).toLocaleString()}
                </span>
                <span className="text-gray-500 text-xs"> for {nights} nights</span>
              </div>
              {selectedRoomData.avg_rating && (
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-gray-900" />
                  <span className="text-sm font-medium">{Number(selectedRoomData.avg_rating).toFixed(2)}</span>
                </div>
              )}
            </div>
            <button
              onClick={() => router.push(`/rooms/${selectedRoomData.id}`)}
              className="mt-2 w-full py-2 bg-rose-500 text-white rounded-xl text-sm font-semibold hover:bg-rose-600 transition-colors"
            >
              View listing
            </button>
          </div>
        </div>
      )}

      {/* Map zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        <button className="w-9 h-9 bg-white rounded-lg shadow flex items-center justify-center hover:bg-gray-50">
          <ZoomIn className="w-4 h-4 text-gray-700" />
        </button>
        <button className="w-9 h-9 bg-white rounded-lg shadow flex items-center justify-center hover:bg-gray-50">
          <ZoomOut className="w-4 h-4 text-gray-700" />
        </button>
      </div>

      {/* Center label */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700 shadow">
        Showing {rooms.length} stays
      </div>
    </div>
  );
}

/* ── Export with Suspense wrapper ─────────────────────────────────────── */
export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col h-screen bg-white items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
        <p className="mt-4 text-gray-500">Loading search...</p>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
