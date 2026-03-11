'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Calendar, Users, SlidersHorizontal, X, ChevronRight, Check, Star, Wifi, Car, Dumbbell, Utensils, Waves, Mountain, Trees, Building, Camera, Filter } from 'lucide-react';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';

interface FilterOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface PriceRange {
  min: number;
  max: number;
}

interface MobileSearchFilterProps {
  onSearch?: (filters: SearchFilters) => void;
  initialFilters?: Partial<SearchFilters>;
}

interface SearchFilters {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceRange: PriceRange;
  amenities: string[];
  propertyType: string;
  rating: number | null;
}

const propertyTypes: FilterOption[] = [
  { id: 'entire', label: 'Entire Place' },
  { id: 'private', label: 'Private Room' },
  { id: 'shared', label: 'Shared Room' },
  { id: 'unique', label: 'Unique Stay' },
];

const amenities: FilterOption[] = [
  { id: 'wifi', label: 'Wifi', icon: <Wifi className="w-4 h-4" /> },
  { id: 'parking', label: 'Free parking', icon: <Car className="w-4 h-4" /> },
  { id: 'gym', label: 'Gym', icon: <Dumbbell className="w-4 h-4" /> },
  { id: 'kitchen', label: 'Kitchen', icon: <Utensils className="w-4 h-4" /> },
  { id: 'pool', label: 'Pool', icon: <Waves className="w-4 h-4" /> },
  { id: 'views', label: 'Scenic views', icon: <Mountain className="w-4 h-4" /> },
  { id: 'garden', label: 'Garden', icon: <Trees className="w-4 h-4" /> },
  { id: 'security', label: 'Security', icon: <Camera className="w-4 h-4" /> },
];

const quickFilters = [
  { id: 'instant', label: 'Instant Book' },
  { id: 'superhost', label: 'Superhost' },
  { id: 'self-checkin', label: 'Self check-in' },
  { id: 'free-cancellation', label: 'Free cancellation' },
];

export function MobileSearchFilter({ onSearch, initialFilters }: MobileSearchFilterProps) {
  const router = useRouter();
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [activeStep, setActiveStep] = useState<'location' | 'dates' | 'guests' | 'filters'>('location');
  
  const [filters, setFilters] = useState<SearchFilters>({
    location: initialFilters?.location || '',
    checkIn: initialFilters?.checkIn || '',
    checkOut: initialFilters?.checkOut || '',
    guests: initialFilters?.guests || 1,
    priceRange: initialFilters?.priceRange || { min: 0, max: 500 },
    amenities: initialFilters?.amenities || [],
    propertyType: initialFilters?.propertyType || '',
    rating: initialFilters?.rating || null,
  });

  const [tempFilters, setTempFilters] = useState<SearchFilters>(filters);

  const handleSearch = () => {
    onSearch?.(filters);
    const params = new URLSearchParams();
    if (filters.location) params.append('location', filters.location);
    if (filters.checkIn) params.append('check_in', filters.checkIn);
    if (filters.checkOut) params.append('check_out', filters.checkOut);
    if (filters.guests > 1) params.append('guests', filters.guests.toString());
    if (filters.amenities.length > 0) params.append('amenities', filters.amenities.join(','));
    if (filters.propertyType) params.append('type', filters.propertyType);
    if (filters.rating) params.append('min_rating', filters.rating.toString());
    
    router.push(`/rooms?${params.toString()}`);
  };

  const openFilterSheet = (step: typeof activeStep) => {
    setTempFilters(filters);
    setActiveStep(step);
    setShowFilterSheet(true);
  };

  const applyFilters = () => {
    setFilters(tempFilters);
    setShowFilterSheet(false);
  };

  const toggleAmenity = (amenityId: string) => {
    setTempFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(a => a !== amenityId)
        : [...prev.amenities, amenityId]
    }));
  };

  const activeFilterCount = [
    filters.amenities.length > 0,
    filters.propertyType !== '',
    filters.rating !== null,
    filters.priceRange.min > 0 || filters.priceRange.max < 500,
  ].filter(Boolean).length;

  return (
    <>
      {/* Mobile Search Bar */}
      <div className="md:hidden p-4">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => openFilterSheet('location')}
          className="mobile-hero-search-bar w-full"
        >
          <div className="mobile-hero-search-field">
            <Search className="w-5 h-5 text-bnb-silver/60" />
            <div className="flex-1">
              <p className="text-base font-medium text-bnb-cream">
                {filters.location || 'Where to?'}
              </p>
              <p className="text-xs text-bnb-silver/40">
                {filters.checkIn && filters.checkOut
                  ? `${filters.checkIn} - ${filters.checkOut} · ${filters.guests} guest${filters.guests > 1 ? 's' : ''}`
                  : 'Anywhere · Any week · Add guests'}
              </p>
            </div>
          </div>
        </motion.button>

        {/* Quick Filter Chips */}
        <div className="mobile-filter-bar mt-3 -mx-4 px-4">
          {quickFilters.map((filter) => (
            <button
              key={filter.id}
              className="mobile-filter-chip"
            >
              {filter.label}
            </button>
          ))}
          <button
            onClick={() => openFilterSheet('filters')}
            className={clsx(
              'mobile-filter-btn',
              activeFilterCount > 0 && 'border-bnb-accent text-bnb-accent'
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-bnb-accent text-white text-xs flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter Bottom Sheet */}
      <AnimatePresence>
        {showFilterSheet && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilterSheet(false)}
              className="fixed inset-0 bg-black/60 z-[200]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="mobile-bottom-sheet open"
              style={{ maxHeight: '90vh' }}
            >
              <div className="mobile-sheet-handle" />
              
              {/* Sheet Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <button
                  onClick={() => setShowFilterSheet(false)}
                  className="text-bnb-silver/60 hover:text-bnb-cream"
                >
                  Cancel
                </button>
                <h3 className="font-bold text-lg text-bnb-cream">
                  {activeStep === 'location' && 'Location'}
                  {activeStep === 'dates' && 'Dates'}
                  {activeStep === 'guests' && 'Guests'}
                  {activeStep === 'filters' && 'Filters'}
                </h3>
                <button
                  onClick={applyFilters}
                  className="text-bnb-accent font-bold"
                >
                  Apply
                </button>
              </div>

              {/* Sheet Content */}
              <div className="mobile-sheet-content p-4">
                {activeStep === 'location' && (
                  <div className="space-y-4">
                    <div className="mobile-search-container">
                      <Search className="w-5 h-5" />
                      <input
                        type="text"
                        value={tempFilters.location}
                        onChange={(e) => setTempFilters(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="Search destinations"
                        className="mobile-search-input"
                        autoFocus
                      />
                    </div>
                    
                    {/* Recent Searches */}
                    <div>
                      <h4 className="text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-3">Recent</h4>
                      {['Nairobi, Kenya', 'Mombasa, Kenya', 'Diani Beach'].map((location) => (
                        <button
                          key={location}
                          onClick={() => {
                            setTempFilters(prev => ({ ...prev, location }));
                          }}
                          className="w-full flex items-center gap-3 py-3 text-bnb-cream hover:bg-white/5 rounded-lg transition-colors"
                        >
                          <Clock className="w-4 h-4 text-bnb-silver/40" />
                          <span>{location}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeStep === 'dates' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mobile-label">Check-in</label>
                        <input
                          type="date"
                          value={tempFilters.checkIn}
                          onChange={(e) => setTempFilters(prev => ({ ...prev, checkIn: e.target.value }))}
                          min={new Date().toISOString().split('T')[0]}
                          className="mobile-input"
                        />
                      </div>
                      <div>
                        <label className="mobile-label">Check-out</label>
                        <input
                          type="date"
                          value={tempFilters.checkOut}
                          onChange={(e) => setTempFilters(prev => ({ ...prev, checkOut: e.target.value }))}
                          min={tempFilters.checkIn || new Date().toISOString().split('T')[0]}
                          className="mobile-input"
                        />
                      </div>
                    </div>
                    
                    {/* Quick Date Options */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {[
                        { label: 'Weekend', days: 2 },
                        { label: '1 Week', days: 7 },
                        { label: '2 Weeks', days: 14 },
                      ].map((option) => (
                        <button
                          key={option.label}
                          onClick={() => {
                            const today = new Date();
                            const checkInDate = new Date(today);
                            const checkOutDate = new Date(today);
                            checkOutDate.setDate(today.getDate() + option.days);
                            setTempFilters(prev => ({
                              ...prev,
                              checkIn: checkInDate.toISOString().split('T')[0],
                              checkOut: checkOutDate.toISOString().split('T')[0],
                            }));
                          }}
                          className="mobile-filter-chip whitespace-nowrap"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeStep === 'guests' && (
                  <div className="space-y-4">
                    {[
                      { label: 'Adults', description: 'Ages 13 or above', key: 'adults' },
                      { label: 'Children', description: 'Ages 2-12', key: 'children' },
                      { label: 'Infants', description: 'Under 2', key: 'infants' },
                    ].map((guestType) => (
                      <div key={guestType.key} className="flex items-center justify-between py-3">
                        <div>
                          <p className="font-medium text-bnb-cream">{guestType.label}</p>
                          <p className="text-xs text-bnb-silver/60">{guestType.description}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setTempFilters(prev => ({
                              ...prev,
                              guests: Math.max(1, prev.guests - 1)
                            }))}
                            disabled={tempFilters.guests <= 1}
                            className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-bold text-bnb-cream">
                            {guestType.key === 'adults' ? tempFilters.guests : 0}
                          </span>
                          <button
                            onClick={() => setTempFilters(prev => ({
                              ...prev,
                              guests: Math.min(16, prev.guests + 1)
                            }))}
                            disabled={tempFilters.guests >= 16}
                            className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeStep === 'filters' && (
                  <div className="space-y-6">
                    {/* Price Range */}
                    <div>
                      <h4 className="text-sm font-bold text-bnb-cream mb-3">Price Range</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mobile-label">Min</label>
                          <input
                            type="number"
                            value={tempFilters.priceRange.min}
                            onChange={(e) => setTempFilters(prev => ({
                              ...prev,
                              priceRange: { ...prev.priceRange, min: parseInt(e.target.value) || 0 }
                            }))}
                            className="mobile-input"
                            placeholder="$0"
                          />
                        </div>
                        <div>
                          <label className="mobile-label">Max</label>
                          <input
                            type="number"
                            value={tempFilters.priceRange.max}
                            onChange={(e) => setTempFilters(prev => ({
                              ...prev,
                              priceRange: { ...prev.priceRange, max: parseInt(e.target.value) || 500 }
                            }))}
                            className="mobile-input"
                            placeholder="$500+"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Property Type */}
                    <div>
                      <h4 className="text-sm font-bold text-bnb-cream mb-3">Property Type</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {propertyTypes.map((type) => (
                          <button
                            key={type.id}
                            onClick={() => setTempFilters(prev => ({
                              ...prev,
                              propertyType: prev.propertyType === type.id ? '' : type.id
                            }))}
                            className={clsx(
                              'p-4 rounded-xl border text-sm font-medium transition-all',
                              tempFilters.propertyType === type.id
                                ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                                : 'border-bnb-silver/20 text-bnb-silver hover:border-bnb-silver/40'
                            )}
                          >
                            {type.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Rating */}
                    <div>
                      <h4 className="text-sm font-bold text-bnb-cream mb-3">Rating</h4>
                      <div className="flex gap-2">
                        {[4.5, 4.0, 3.5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => setTempFilters(prev => ({
                              ...prev,
                              rating: prev.rating === rating ? null : rating
                            }))}
                            className={clsx(
                              'flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all',
                              tempFilters.rating === rating
                                ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                                : 'border-bnb-silver/20 text-bnb-silver hover:border-bnb-silver/40'
                            )}
                          >
                            <Star className="w-4 h-4 fill-current" />
                            {rating}+
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Amenities */}
                    <div>
                      <h4 className="text-sm font-bold text-bnb-cream mb-3">Amenities</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {amenities.map((amenity) => (
                          <button
                            key={amenity.id}
                            onClick={() => toggleAmenity(amenity.id)}
                            className={clsx(
                              'flex items-center gap-3 p-3 rounded-xl border text-sm transition-all',
                              tempFilters.amenities.includes(amenity.id)
                                ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                                : 'border-bnb-silver/20 text-bnb-silver hover:border-bnb-silver/40'
                            )}
                          >
                            {amenity.icon}
                            {amenity.label}
                            {tempFilters.amenities.includes(amenity.id) && (
                              <Check className="w-4 h-4 ml-auto" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="p-4 border-t border-white/10 flex gap-3">
                <button
                  onClick={() => {
                    setTempFilters({
                      location: '',
                      checkIn: '',
                      checkOut: '',
                      guests: 1,
                      priceRange: { min: 0, max: 500 },
                      amenities: [],
                      propertyType: '',
                      rating: null,
                    });
                  }}
                  className="flex-1 py-3 border border-bnb-silver/20 rounded-xl font-medium text-bnb-silver"
                >
                  Clear all
                </button>
                <button
                  onClick={applyFilters}
                  className="flex-1 py-3 bg-bnb-accent rounded-xl font-bold text-white"
                >
                  Show results
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// Icon for recent searches
function Clock({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12,6 12,12 16,14" />
    </svg>
  );
}