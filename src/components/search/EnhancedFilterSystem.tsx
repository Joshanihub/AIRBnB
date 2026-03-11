'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, MapPin, Calendar, Users, SlidersHorizontal, X, ChevronRight, Check, Star, Wifi, Car, Dumbbell, 
  Utensils, Waves, Mountain, Trees, Building, Camera, Filter, Home, Briefcase, Compass, Sparkles, 
  Clock, TrendingUp, Navigation, Loader2, Grid3x3, Heart, Shield, Award, DollarSign, Zap, 
  Wind, Sun, Baby, Coffee, ThermometerSnowflake, Tv, Laptop
} from 'lucide-react';
import { clsx } from 'clsx';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';

// Enhanced amenity definitions with proper icons
const enhancedAmenities = [
  { id: 'scenic-views', name: 'Scenic views', icon: <Mountain className="w-5 h-5" />, category: 'views' },
  { id: 'city-skyline', name: 'City skyline view', icon: <Building className="w-5 h-5" />, category: 'views' },
  { id: 'wifi', name: 'Wifi', icon: <Wifi className="w-5 h-5" />, category: 'connectivity' },
  { id: 'free-parking', name: 'Free parking', icon: <Car className="w-5 h-5" />, category: 'facilities' },
  { id: 'gym', name: 'Gym', icon: <Dumbbell className="w-5 h-5" />, category: 'wellness' },
  { id: 'kitchen', name: 'Kitchen', icon: <Utensils className="w-5 h-5" />, category: 'amenities' },
  { id: 'beach-access', name: 'Beach access', icon: <Waves className="w-5 h-5" />, category: 'location' },
  { id: 'garden', name: 'Garden', icon: <Trees className="w-5 h-5" />, category: 'outdoor' },
  { id: 'camera-security', name: 'Camera security', icon: <Camera className="w-5 h-5" />, category: 'safety' },
  { id: 'pool', name: 'Pool', icon: <Waves className="w-5 h-5" />, category: 'wellness' },
  { id: 'air-conditioning', name: 'Air conditioning', icon: <Wind className="w-5 h-5" />, category: 'comfort' },
  { id: 'heating', name: 'Heating', icon: <ThermometerSnowflake className="w-5 h-5" />, category: 'comfort' },
  { id: 'washer', name: 'Washer', icon: <Wind className="w-5 h-5" />, category: 'laundry' },
  { id: 'dryer', name: 'Dryer', icon: <Wind className="w-5 h-5" />, category: 'laundry' },
  { id: 'essentials', name: 'Essentials', icon: <Home className="w-5 h-5" />, category: 'essentials' },
  { id: 'tv', name: 'TV', icon: <Tv className="w-5 h-5" />, category: 'entertainment' },
  { id: 'workspace', name: 'Workspace', icon: <Laptop className="w-5 h-5" />, category: 'work' }
];

const propertyTypes = [
  { id: 'entire', label: 'Entire Place', icon: <Home className="w-5 h-5" /> },
  { id: 'private', label: 'Private Room', icon: <Shield className="w-5 h-5" /> },
  { id: 'shared', label: 'Shared Room', icon: <Users className="w-5 h-5" /> },
  { id: 'unique', label: 'Unique Stay', icon: <Sparkles className="w-5 h-5" /> },
];

const quickFilters = [
  { id: 'instant', label: 'Instant Book', icon: <Zap className="w-4 h-4" /> },
  { id: 'superhost', label: 'Superhost', icon: <Award className="w-4 h-4" /> },
  { id: 'self-checkin', label: 'Self check-in', icon: <Clock className="w-4 h-4" /> },
  { id: 'free-cancellation', label: 'Free cancellation', icon: <Heart className="w-4 h-4" /> },
];

interface FilterState {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceRange: [number, number];
  amenities: string[];
  propertyType: string;
  rating: number | null;
  quickFilters: string[];
}

interface EnhancedFilterSystemProps {
  onFiltersChange?: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
  className?: string;
}

export function EnhancedFilterSystem({ onFiltersChange, initialFilters, className }: EnhancedFilterSystemProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [activeSection, setActiveSection] = useState<'amenities' | 'location' | 'dates' | 'price' | 'property'>('amenities');
  
  // Initialize filters from URL params or props
  const [filters, setFilters] = useState<FilterState>({
    location: searchParams?.get('location') || initialFilters?.location || '',
    checkIn: searchParams?.get('check_in') || initialFilters?.checkIn || '',
    checkOut: searchParams?.get('check_out') || initialFilters?.checkOut || '',
    guests: parseInt(searchParams?.get('guests') || '1') || initialFilters?.guests || 1,
    priceRange: [
      parseInt(searchParams?.get('min_price') || '0') || initialFilters?.priceRange?.[0] || 0,
      parseInt(searchParams?.get('max_price') || '500') || initialFilters?.priceRange?.[1] || 500
    ],
    amenities: searchParams?.get('amenities')?.split(',').filter(Boolean) || initialFilters?.amenities || [],
    propertyType: searchParams?.get('type') || initialFilters?.propertyType || '',
    rating: parseFloat(searchParams?.get('min_rating') || '') || initialFilters?.rating || null,
    quickFilters: searchParams?.get('quick_filters')?.split(',').filter(Boolean) || initialFilters?.quickFilters || [],
  });

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (filters.location) params.append('location', filters.location);
    if (filters.checkIn) params.append('check_in', filters.checkIn);
    if (filters.checkOut) params.append('check_out', filters.checkOut);
    if (filters.guests > 1) params.append('guests', filters.guests.toString());
    if (filters.priceRange[0] > 0) params.append('min_price', filters.priceRange[0].toString());
    if (filters.priceRange[1] < 500) params.append('max_price', filters.priceRange[1].toString());
    if (filters.amenities.length > 0) params.append('amenities', filters.amenities.join(','));
    if (filters.propertyType) params.append('type', filters.propertyType);
    if (filters.rating) params.append('min_rating', filters.rating.toString());
    if (filters.quickFilters.length > 0) params.append('quick_filters', filters.quickFilters.join(','));
    
    const newUrl = params.toString() ? `/rooms?${params.toString()}` : '/rooms';
    router.replace(newUrl, { scroll: false });
    
    onFiltersChange?.(filters);
  }, [filters, router, onFiltersChange]);

  const toggleAmenity = (amenityId: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(a => a !== amenityId)
        : [...prev.amenities, amenityId]
    }));
  };

  const toggleQuickFilter = (filterId: string) => {
    setFilters(prev => ({
      ...prev,
      quickFilters: prev.quickFilters.includes(filterId)
        ? prev.quickFilters.filter(f => f !== filterId)
        : [...prev.quickFilters, filterId]
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      location: '',
      checkIn: '',
      checkOut: '',
      guests: 1,
      priceRange: [0, 500],
      amenities: [],
      propertyType: '',
      rating: null,
      quickFilters: [],
    });
  };

  const clearFilterCategory = (category: keyof FilterState) => {
    if (category === 'priceRange') {
      setFilters(prev => ({ ...prev, priceRange: [0, 500] }));
    } else if (category === 'rating') {
      setFilters(prev => ({ ...prev, rating: null }));
    } else if (Array.isArray(filters[category])) {
      setFilters(prev => ({ ...prev, [category]: [] }));
    } else {
      setFilters(prev => ({ ...prev, [category]: '' }));
    }
  };

  const activeFilterCount = useMemo(() => {
    return [
      filters.amenities.length > 0,
      filters.propertyType !== '',
      filters.rating !== null,
      filters.priceRange[0] > 0 || filters.priceRange[1] < 500,
      filters.quickFilters.length > 0,
      filters.checkIn !== '',
      filters.checkOut !== '',
      filters.guests > 1
    ].filter(Boolean).length;
  }, [filters]);

  const selectedAmenityDetails = useMemo(() => {
    return filters.amenities.map(id => enhancedAmenities.find(a => a.id === id)).filter(Boolean);
  }, [filters.amenities]);

  return (
    <div className={clsx('space-y-4', className)}>
      {/* Filter Header with Active Filters Display */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => setShowFilterPanel(!showFilterPanel)}
            className={clsx(
              'border-bnb-silver/20 hover:border-bnb-accent/30 transition-all duration-300',
              activeFilterCount > 0 && 'border-bnb-accent text-bnb-accent'
            )}
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-bnb-accent text-white text-xs rounded-full">
                {activeFilterCount}
              </span>
            )}
          </Button>
          
          {/* Clear All Button */}
          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-bnb-silver/60 hover:text-bnb-cream"
            >
              Clear all
            </Button>
          )}
        </div>

        {/* Active Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {selectedAmenityDetails.slice(0, 3).map((amenity) => (
            <div
              key={amenity?.id}
              className="flex items-center gap-2 px-3 py-1.5 bg-bnb-accent/10 border border-bnb-accent/30 rounded-full text-sm"
            >
              {amenity?.icon}
              <span className="text-bnb-cream">{amenity?.name}</span>
              <button
                onClick={() => toggleAmenity(amenity!.id)}
                className="text-bnb-silver/60 hover:text-bnb-cream ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          
          {filters.propertyType && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-bnb-accent/10 border border-bnb-accent/30 rounded-full text-sm">
              <span className="text-bnb-cream">{filters.propertyType}</span>
              <button
                onClick={() => setFilters(prev => ({ ...prev, propertyType: '' }))}
                className="text-bnb-silver/60 hover:text-bnb-cream ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.amenities.length > 3 && (
            <div className="px-3 py-1.5 bg-bnb-glass/20 border border-bnb-silver/20 rounded-full text-sm text-bnb-silver/60">
              +{filters.amenities.length - 3} more
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Filter Panel */}
      <AnimatePresence>
        {showFilterPanel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilterPanel(false)}
              className="fixed inset-0 bg-black/60 z-[200]" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-x-4 top-20 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-4xl bg-bnb-dark border border-bnb-silver/20 rounded-2xl shadow-2xl z-[201] max-h-[80vh] overflow-hidden"
            >
              {/* Panel Header */}
              <div className="flex items-center justify-between p-6 border-b border-bnb-silver/10">
                <h3 className="text-xl font-bold text-bnb-cream">Filters</h3>
                <button
                  onClick={() => setShowFilterPanel(false)}
                  className="p-2 hover:bg-bnb-glass/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-bnb-silver/60" />
                </button>
              </div>

              {/* Panel Content */}
              <div className="flex h-[60vh]">
                {/* Sidebar Navigation */}
                <div className="w-64 border-r border-bnb-silver/10 p-4">
                  <nav className="space-y-2">
                    {[
                      { id: 'amenities', label: 'What this place offers', icon: <Home className="w-4 h-4" /> },
                      { id: 'property', label: 'Property type', icon: <Building className="w-4 h-4" /> },
                      { id: 'price', label: 'Price range', icon: <DollarSign className="w-4 h-4" /> },
                      { id: 'dates', label: 'Dates', icon: <Calendar className="w-4 h-4" /> },
                      { id: 'location', label: 'Location', icon: <MapPin className="w-4 h-4" /> },
                    ].map((section) => (
                      <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id as any)}
                        className={clsx(
                          'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all',
                          activeSection === section.id
                            ? 'bg-bnb-accent/10 text-bnb-accent border border-bnb-accent/30'
                            : 'text-bnb-silver/60 hover:text-bnb-cream hover:bg-bnb-glass/20'
                        )}
                      >
                        {section.icon}
                        <span className="font-medium">{section.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 p-6 overflow-y-auto">
                  {/* Amenities Section */}
                  {activeSection === 'amenities' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold text-bnb-cream mb-2">What this place offers</h4>
                        <p className="text-bnb-silver/60 text-sm mb-6">Browse stays with specific amenities to find your perfect accommodation</p>
                      </div>

                      {/* Selected Amenities Summary */}
                      {filters.amenities.length > 0 && (
                        <div className="mb-6 p-4 bg-bnb-accent/5 border border-bnb-accent/20 rounded-xl">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-bnb-cream">Selected ({filters.amenities.length})</span>
                            <button
                              onClick={() => setFilters(prev => ({ ...prev, amenities: [] }))}
                              className="text-xs text-bnb-silver/60 hover:text-bnb-cream"
                            >
                              Clear all
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {selectedAmenityDetails.map((amenity) => (
                              <div
                                key={amenity?.id}
                                className="flex items-center gap-2 px-3 py-1.5 bg-bnb-accent/10 border border-bnb-accent/30 rounded-full text-sm"
                              >
                                {amenity?.icon}
                                <span className="text-bnb-cream">{amenity?.name}</span>
                                <button
                                  onClick={() => toggleAmenity(amenity!.id)}
                                  className="text-bnb-silver/60 hover:text-bnb-cream ml-1"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Amenity Categories */}
                      {['views', 'connectivity', 'facilities', 'wellness', 'amenities', 'location', 'outdoor', 'safety', 'comfort', 'laundry', 'essentials', 'entertainment', 'work'].map((category) => {
                        const categoryAmenities = enhancedAmenities.filter(a => a.category === category);
                        if (categoryAmenities.length === 0) return null;
                        
                        return (
                          <div key={category} className="space-y-3">
                            <h5 className="text-sm font-semibold text-bnb-cream capitalize">{category}</h5>
                            <div className="grid grid-cols-2 gap-3">
                              {categoryAmenities.map((amenity) => (
                                <button
                                  key={amenity.id}
                                  onClick={() => toggleAmenity(amenity.id)}
                                  className={clsx(
                                    'flex items-center gap-3 p-4 rounded-xl border text-left transition-all',
                                    filters.amenities.includes(amenity.id)
                                      ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                                      : 'border-bnb-silver/20 text-bnb-silver hover:border-bnb-silver/40 hover:text-bnb-cream'
                                  )}
                                >
                                  {amenity.icon}
                                  <span className="text-sm font-medium">{amenity.name}</span>
                                  {filters.amenities.includes(amenity.id) && (
                                    <Check className="w-4 h-4 ml-auto" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Property Type Section */}
                  {activeSection === 'property' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold text-bnb-cream mb-2">Property Type</h4>
                        <p className="text-bnb-silver/60 text-sm mb-6">Choose the type of place that suits your needs</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        {propertyTypes.map((type) => (
                          <button
                            key={type.id}
                            onClick={() => setFilters(prev => ({
                              ...prev,
                              propertyType: prev.propertyType === type.id ? '' : type.id
                            }))}
                            className={clsx(
                              'flex flex-col items-center gap-3 p-6 rounded-xl border text-left transition-all',
                              filters.propertyType === type.id
                                ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                                : 'border-bnb-silver/20 text-bnb-silver hover:border-bnb-silver/40 hover:text-bnb-cream'
                            )}
                          >
                            {type.icon}
                            <span className="font-medium">{type.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Price Range Section */}
                  {activeSection === 'price' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold text-bnb-cream mb-2">Price range</h4>
                        <p className="text-bnb-silver/60 text-sm mb-6">Set your budget per night</p>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-bnb-silver/60">Min price</span>
                            <span className="text-sm font-medium text-bnb-cream">${filters.priceRange[0]}</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="500"
                            value={filters.priceRange[0]}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              priceRange: [parseInt(e.target.value), prev.priceRange[1]]
                            }))}
                            className="w-full accent-bnb-accent"
                          />
                        </div>
                        
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-bnb-silver/60">Max price</span>
                            <span className="text-sm font-medium text-bnb-cream">${filters.priceRange[1]}</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="500"
                            value={filters.priceRange[1]}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              priceRange: [prev.priceRange[0], parseInt(e.target.value)]
                            }))}
                            className="w-full accent-bnb-accent"
                          />
                        </div>

                        {/* Quick Price Presets */}
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Under $50', max: 50 },
                            { label: '$50 - $100', min: 50, max: 100 },
                            { label: '$100 - $200', min: 100, max: 200 },
                            { label: '$200 - $300', min: 200, max: 300 },
                            { label: '$300 - $400', min: 300, max: 400 },
                            { label: '$400+', min: 400 },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              onClick={() => setFilters(prev => ({
                                ...prev,
                                priceRange: [preset.min || 0, preset.max || 500]
                              }))}
                              className="px-4 py-2 bg-bnb-glass/20 border border-bnb-silver/20 rounded-lg text-sm text-bnb-cream hover:border-bnb-accent/30 transition-all"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dates Section */}
                  {activeSection === 'dates' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold text-bnb-cream mb-2">Dates</h4>
                        <p className="text-bnb-silver/60 text-sm mb-6">Select your check-in and check-out dates</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-bnb-cream mb-2">Check-in</label>
                          <input
                            type="date"
                            value={filters.checkIn}
                            onChange={(e) => setFilters(prev => ({ ...prev, checkIn: e.target.value }))}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-4 py-3 bg-bnb-glass/20 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent/50 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-bnb-cream mb-2">Check-out</label>
                          <input
                            type="date"
                            value={filters.checkOut}
                            onChange={(e) => setFilters(prev => ({ ...prev, checkOut: e.target.value }))}
                            min={filters.checkIn || new Date().toISOString().split('T')[0]}
                            className="w-full px-4 py-3 bg-bnb-glass/20 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent/50 transition-all"
                          />
                        </div>
                      </div>

                      {/* Quick Date Options */}
                      <div className="space-y-3">
                        <h5 className="text-sm font-medium text-bnb-cream">Quick selections</h5>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Tonight', days: 0 },
                            { label: 'This weekend', days: 2 },
                            { label: 'Next week', days: 7 },
                            { label: '2 weeks', days: 14 },
                            { label: '1 month', days: 30 },
                            { label: 'Flexible', flexible: true },
                          ].map((option) => (
                            <button
                              key={option.label}
                              onClick={() => {
                                if (option.flexible) {
                                  setFilters(prev => ({ ...prev, checkIn: '', checkOut: '' }));
                                } else {
                                  const today = new Date();
                                  const checkInDate = new Date(today);
                                  checkInDate.setDate(today.getDate() + (option.days || 0));
                                  const checkOutDate = new Date(checkInDate);
                                  checkOutDate.setDate(checkInDate.getDate() + 1);
                                  
                                  setFilters(prev => ({
                                    ...prev,
                                    checkIn: checkInDate.toISOString().split('T')[0],
                                    checkOut: checkOutDate.toISOString().split('T')[0],
                                  }));
                                }
                              }}
                              className="px-4 py-2 bg-bnb-glass/20 border border-bnb-silver/20 rounded-lg text-sm text-bnb-cream hover:border-bnb-accent/30 transition-all"
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Location Section */}
                  {activeSection === 'location' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold text-bnb-cream mb-2">Location</h4>
                        <p className="text-bnb-silver/60 text-sm mb-6">Where do you want to stay?</p>
                      </div>
                      
                      <div>
                        <input
                          type="text"
                          value={filters.location}
                          onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                          placeholder="Search destinations..."
                          className="w-full px-4 py-3 bg-bnb-glass/20 border border-bnb-silver/20 rounded-lg text-bnb-cream placeholder:text-bnb-silver/50 outline-none focus:border-bnb-accent/50 transition-all"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Panel Footer */}
              <div className="flex items-center justify-between p-6 border-t border-bnb-silver/10">
                <div className="text-sm text-bnb-silver/60">
                  {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} applied
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowFilterPanel(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => setShowFilterPanel(false)}
                    className="bg-bnb-accent hover:bg-bnb-accent/90"
                  >
                    Show results
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
