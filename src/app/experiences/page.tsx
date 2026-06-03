'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Compass, Search, Map as MapIcon, List, Clock, Star, Filter, ArrowRight, Calendar, Users, DollarSign, Award, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { roomsAPI } from '@/services/real-api';
import api from '@/services/api';
import EnhancedExperienceCard from '@/components/experiences/EnhancedExperienceCard';
import { ListingStatus } from '@/types/shared-types';

interface Experience {
  id: string;
  title: string;
  description: string;
  category: 'experience' | 'activity' | 'adventure' | 'cultural' | 'wildlife' | 'luxury' | 'family' | 'romantic' | 'business';
  location: string;
  price: number;
  currency: string;
  rating: number;
  reviewCount: number;
  duration: string;
  maxGroupSize: number;
  images: string[];
  host: {
    name: string;
    isSuperhost: boolean;
    trustScore?: number;
  };
  ecoScore?: number;
  ecoVerified?: boolean;
  sustainabilityTags?: Array<{
    id: string;
    name: string;
    displayName: string;
    description: string;
    icon: string;
    category: 'energy' | 'water' | 'waste' | 'materials' | 'community';
    verified?: boolean;
  }>;
  isFixedPrice?: boolean;
}

interface Category {
  id: number;
  name: string;
  label: string;
  icon: string;
  count: number;
}

export default function ExperiencesPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [categories, setCategories] = useState<Category[]>([
    { id: 0, name: 'All', label: 'All', icon: '🌟', count: 0 }
  ]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [selectedRating, setSelectedRating] = useState(0);
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const loadExperiences = async () => {
      setIsLoading(true);
      try {
        // Load categories first
        const categoriesRes = await api.get('/experiences/categories');
        const categoriesData = categoriesRes.data || [];
        
        const dynamicCategories = [
          { id: 0, name: 'All', label: 'All', icon: '🌟', count: 0 },
          ...categoriesData
        ];
        setCategories(dynamicCategories);

        // Load experiences
        const params = new URLSearchParams();
        if (activeCategory !== 'All') {
          params.append('category', activeCategory);
        }
        if (searchQuery) {
          params.append('q', searchQuery);
        }
        if (priceRange.min > 0) {
          params.append('minPrice', priceRange.min.toString());
        }
        if (priceRange.max < 1000) {
          params.append('maxPrice', priceRange.max.toString());
        }
        if (selectedRating > 0) {
          params.append('rating_min', selectedRating.toString());
        }
        params.append('sort_by', sortBy);

        const res = await api.get(`/experiences?${params.toString()}`);
        const experiencesData = res.data?.experiences || res.data?.data || [];
        
        // Transform API data to match our interface
        const transformedData = experiencesData.map((exp: any) => ({
          id: exp.id?.toString() || '',
          title: exp.name || exp.title || '',
          description: exp.description || '',
          category: exp.category || 'experience',
          location: exp.location || 'Global',
          price: exp.price_per_night || exp.price || 0,
          currency: exp.currency || 'USD',
          rating: exp.avg_rating || exp.rating || 0,
          reviewCount: exp.review_count || exp.reviewCount || 0,
          duration: exp.duration || 'Flexible',
          maxGroupSize: exp.capacity || exp.maxGroupSize || 2,
          images: exp.images || ['/api/placeholder/300/200'],
          host: {
            name: exp.users?.name || exp.host?.name || 'Host',
            isSuperhost: exp.users?.is_superhost || exp.host?.isSuperhost || false,
            trustScore: exp.users?.trust_score || exp.host?.trustScore || 0
          }
        }));
        setExperiences(Array.isArray(transformedData) ? transformedData : []);
        
      } catch (err) {
        console.error('Failed to load experiences:', err);
        setExperiences([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadExperiences();
  }, [activeCategory, searchQuery, priceRange, selectedRating, sortBy]);

  const filtered = useMemo(() => {
    if (!Array.isArray(experiences)) return [];
    return experiences.filter(exp => {
      const category = exp.category || 'experience';
      const matchesCategory = activeCategory === 'All' || category.toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch = exp.title?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrice = exp.price >= priceRange.min && exp.price <= priceRange.max;
      const matchesRating = !selectedRating || (exp.rating || 0) >= selectedRating;
      return matchesCategory && matchesSearch && matchesPrice && matchesRating;
    });
  }, [experiences, activeCategory, searchQuery, priceRange, selectedRating]);

  const sortedExperiences = useMemo(() => {
    const sorted = [...filtered];
    switch (sortBy) {
      case 'price_low':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price_high':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'popular':
        return sorted.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
      default:
        return sorted.sort((a, b) => 0); // Default sorting
    }
  }, [filtered, sortBy]);

  return (
    <div className="min-h-screen bg-bnb-dark">
      {/* Fixed Header Section - Always Visible */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-bnb-dark/95 backdrop-blur-xl border-b border-white/5">
        <div className="pt-36 md:pt-44 px-6 sm:px-10 lg:px-16 pb-8">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex flex-col lg:flex-row gap-8 items-center justify-between mb-10">
              <div className="w-full lg:w-auto">
                <h1 className="text-3xl md:text-5xl font-bold text-bnb-cream tracking-tighter mb-2">Experiences</h1>
                <p className="text-bnb-silver/40 text-sm font-medium uppercase tracking-widest">Discover the extraordinary</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                <form className="relative flex-1 sm:flex-initial group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
                  <input
                    type="text"
                    placeholder="Find safaris, tours, activities..."
                    className="w-full sm:w-96 pl-12 pr-4 py-3.5 bg-white/5 border border-white/5 rounded-2xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>
                
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-4 py-3.5 bg-white/5 border-white/5 hover:bg-white/10"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                  
                  <div className="flex bg-white/5 border border-white/5 rounded-2xl p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={clsx(
                        "p-2 rounded-xl transition-all",
                        viewMode === 'grid' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40 hover:text-bnb-cream"
                      )}
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={clsx(
                        "p-2 rounded-xl transition-all",
                        viewMode === 'list' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40 hover:text-bnb-cream"
                      )}
                    >
                      <MapIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2 mb-6">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.name)}
                  className={clsx(
                    "flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                    activeCategory === cat.name
                      ? "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20"
                      : "bg-white/5 text-bnb-silver/40 hover:bg-white/10 hover:text-bnb-silver border border-white/5"
                  )}
                >
                  <span>{cat.icon}</span>
                  {cat.name}
                  <span className="text-xs opacity-60">({cat.count})</span>
                </button>
              ))}
            </div>

            {/* Filters Panel */}
            {showFilters && (
              <div className="bg-white/5 border border-white/5 rounded-2xl p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Price Range */}
                  <div>
                    <label className="flex items-center gap-2 text-bnb-cream font-bold text-sm mb-3">
                      <DollarSign className="w-4 h-4" />
                      Price Range
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        placeholder="Min"
                        className="w-20 px-3 py-2 bg-white/5 border border-white/5 rounded-xl text-bnb-cream text-sm"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange(prev => ({ ...prev, min: parseInt(e.target.value) || 0 }))}
                      />
                      <span className="text-bnb-silver/40">-</span>
                      <input
                        type="number"
                        placeholder="Max"
                        className="w-20 px-3 py-2 bg-white/5 border border-white/5 rounded-xl text-bnb-cream text-sm"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseInt(e.target.value) || 1000 }))}
                      />
                    </div>
                  </div>

                  {/* Rating */}
                  <div>
                    <label className="flex items-center gap-2 text-bnb-cream font-bold text-sm mb-3">
                      <Star className="w-4 h-4" />
                      Minimum Rating
                    </label>
                    <div className="flex gap-2">
                      {[0, 3, 4, 4.5].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => setSelectedRating(rating)}
                          className={clsx(
                            "px-3 py-2 rounded-xl text-sm font-bold transition-all",
                            selectedRating === rating
                              ? "bg-bnb-accent text-bnb-cream"
                              : "bg-white/5 text-bnb-silver/40 hover:bg-white/10 hover:text-bnb-cream"
                          )}
                        >
                          {rating === 0 ? 'All' : `${rating}+`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <label className="flex items-center gap-2 text-bnb-cream font-bold text-sm mb-3">
                      <TrendingUp className="w-4 h-4" />
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/5 rounded-xl text-bnb-cream text-sm"
                    >
                      <option value="featured">Featured</option>
                      <option value="price_low">Price: Low to High</option>
                      <option value="price_high">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                      <option value="popular">Most Popular</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Content Section */}
      <div className="pt-80 md:pt-96">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-16">
          <div className="flex items-center justify-between mb-8">
            <p className="text-bnb-silver/40 text-sm">
              {sortedExperiences.length} {sortedExperiences.length === 1 ? 'experience' : 'experiences'} found
            </p>
            <div className="flex items-center gap-2 text-bnb-silver/40 text-sm">
              <Award className="w-4 h-4" />
              <span>Verified experiences only</span>
            </div>
          </div>

          {isLoading ? (
            <div className="col-span-full py-40 text-center text-bnb-silver/60">Loading experiences...</div>
          ) : sortedExperiences.length > 0 ? (
            <div className={clsx(
              "gap-6",
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5" 
                : "flex flex-col space-y-6"
            )}>
              {sortedExperiences.map((experience) => (
                <EnhancedExperienceCard
                  key={experience.id}
                  experience={{
                    ...experience,
                    images: experience.images || ['/api/placeholder/300/200', '/api/placeholder/300/201', '/api/placeholder/300/202'],
                    base_price: experience.price,
                    pricing_type: experience.isFixedPrice ? 'fixed' : 'per_person',
                    is_mobile_service: false,
                    auto_confirm: true,
                    status: ListingStatus.ACTIVE
                  }}
                  currentLanguage="en"
                  currentCurrency="USD"
                  userId={0}
                  onLanguageChange={() => {}}
                  onCurrencyChange={() => {}}
                  compact={false}
                  showSustainability={true}
                  className="hover:scale-105 transition-transform duration-300"
                />
              ))}
            </div>
          ) : (
            <div className="col-span-full py-40 text-center">
              <div className="w-20 h-20 bg-white/5 rounded-[30px] mx-auto flex items-center justify-center mb-6">
                 <Compass className="w-8 h-8 text-bnb-silver/10" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">No experiences found</h3>
              <p className="text-bnb-silver/40 text-sm max-w-xs mx-auto mb-6">Try adjusting your filters or search query to discover new adventures.</p>
              <button
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  setPriceRange({ min: 0, max: 1000 });
                  setSelectedRating(0);
                  setSortBy('featured');
                }}
                className="text-bnb-accent font-bold uppercase tracking-widest text-[10px] border-b border-bnb-accent/20 pb-1"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
