'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Wifi, Car, Dumbbell, Utensils, Waves, Mountain, Trees, Building, Camera, Home, Shield, Award, Star, Filter, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { clsx } from 'clsx';
import { useTranslation } from '@/hooks/useTranslation';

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

const amenityIcons: Record<string, any> = {
  wifi: Wifi,
  parking: Car,
  gym: Dumbbell,
  kitchen: Utensils,
  beach: Waves,
  mountain: Mountain,
  garden: Trees,
  building: Building,
  camera: Camera,
  security: Shield,
  award: Award,
  star: Star,
};

const amenityCategories = [
  { id: 'all', name: 'All Amenities', icon: Home },
  { id: 'connectivity', name: 'Connectivity', icon: Wifi },
  { id: 'facilities', name: 'Facilities', icon: Building },
  { id: 'wellness', name: 'Wellness & Recreation', icon: Dumbbell },
  { id: 'amenities', name: 'Room Amenities', icon: Home },
  { id: 'location', name: 'Location Features', icon: Mountain },
  { id: 'outdoor', name: 'Outdoor Spaces', icon: Trees },
  { id: 'safety', name: 'Safety & Security', icon: Shield },
  { id: 'comfort', name: 'Comfort', icon: Star },
  { id: 'laundry', name: 'Laundry', icon: Home },
  { id: 'essentials', name: 'Essentials', icon: Home },
  { id: 'entertainment', name: 'Entertainment', icon: Star },
  { id: 'work', name: 'Work Space', icon: Building },
];

export default function AmenitiesPage() {
  const { t } = useTranslation();
  const [amenities, setAmenities] = useState<AmenityGroup[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAmenities();
  }, []);

  const fetchAmenities = async () => {
    try {
      const response = await api.get('/rooms/amenities');
      setAmenities(response.data.groups || response.data || []);
    } catch (error) {
      console.error('Failed to fetch amenities:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAmenity = (amenityName: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityName) ? prev.filter(a => a !== amenityName) : [...prev, amenityName]
    );
  };

  const clearSelection = () => {
    setSelectedAmenities([]);
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (selectedAmenities.length > 0) {
      params.append('amenities', selectedAmenities.join(','));
    }
    window.location.href = `/rooms?${params.toString()}`;
  };

  const filteredAmenities = amenities.filter(group => {
    if (selectedCategory === 'all') return true;
    return group.id === selectedCategory;
  });

  const allAmenities = filteredAmenities.flatMap(group => group.amenities).filter(amenity =>
    amenity.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 md:pt-44 pb-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-bnb-cream mb-4">
            All Amenities
          </h1>
          <p className="text-xl text-bnb-silver/70 max-w-3xl mx-auto">
            Browse our comprehensive list of amenities to find stays that match your preferences
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-silver/40" />
            <input
              type="text"
              placeholder="Search amenities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/5 rounded-2xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent/50 transition-all"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3 justify-center">
            {amenityCategories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-full border transition-all text-sm font-medium',
                    selectedCategory === category.id
                      ? 'bg-bnb-accent border-bnb-accent text-white'
                      : 'bg-white/5 border-white/10 text-bnb-silver/70 hover:border-white/20 hover:text-bnb-cream'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Amenities Bar */}
        {selectedAmenities.length > 0 && (
          <div className="mb-8 p-4 glass-panel rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-bnb-silver/60">
                  {selectedAmenities.length} amenity{selectedAmenities.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedAmenities.map((amenity, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-bnb-accent/20 text-bnb-accent rounded-full text-xs font-medium"
                    >
                      {amenity}
                      <button
                        onClick={() => toggleAmenity(amenity)}
                        className="ml-1 hover:text-bnb-cream"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={clearSelection}
                  className="text-sm text-bnb-silver/60 hover:text-bnb-cream transition-colors"
                >
                  Clear all
                </button>
                <Button
                  onClick={applyFilters}
                  variant="primary"
                  size="sm"
                  className="px-6"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Amenities Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(12)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-white/5 rounded-2xl p-6 h-24" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {allAmenities.map((amenity) => {
              const Icon = amenityIcons[amenity.icon] || Star;
              const isSelected = selectedAmenities.includes(amenity.name);
              
              return (
                <button
                  key={amenity.id}
                  onClick={() => toggleAmenity(amenity.name)}
                  className={clsx(
                    'p-6 rounded-2xl border transition-all hover:scale-[1.02] text-left group',
                    isSelected
                      ? 'bg-bnb-accent border-bnb-accent text-white'
                      : 'bg-white/5 border-white/10 hover:border-bnb-silver/30 hover:bg-white/10'
                  )}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className={clsx(
                      'p-3 rounded-xl mb-3 transition-transform group-hover:scale-110',
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-bnb-accent/10 text-bnb-accent'
                    )}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium mb-1">{amenity.name}</p>
                    <p className="text-xs opacity-70 capitalize">{amenity.category}</p>
                    {amenity.popularity_score && (
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-xs">{amenity.popularity_score.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* No Results */}
        {!loading && allAmenities.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-bnb-accent/10 rounded-[30px] flex items-center justify-center mb-6 mx-auto">
              <Filter className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-2xl font-bold text-bnb-cream mb-2">No amenities found</h3>
            <p className="text-bnb-silver/60 mb-6">Try adjusting your search or filter criteria</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="text-bnb-accent hover:text-bnb-cream font-medium transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="text-center">
            <h3 className="text-lg font-bold text-bnb-cream mb-4">Looking for something specific?</h3>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                href="/rooms?amenities=wifi,parking"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-bnb-silver/70 hover:text-bnb-cream transition-all"
              >
                <Wifi className="w-4 h-4" />
                Wifi & Parking
              </Link>
              <Link
                href="/rooms?amenities=kitchen,gym"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-bnb-silver/70 hover:text-bnb-cream transition-all"
              >
                <Utensils className="w-4 h-4" />
                Kitchen & Gym
              </Link>
              <Link
                href="/rooms?amenities=beach,pool"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-bnb-silver/70 hover:text-bnb-cream transition-all"
              >
                <Waves className="w-4 h-4" />
                Beach & Pool
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
