'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Compass, Search, Map as MapIcon, List, Clock, Star, Filter, ArrowRight, Calendar, Users, DollarSign, Award, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { roomsAPI } from '@/services/real-api';
import api from '@/services/api';

interface Experience {
  id: number;
  name: string;
  description?: string;
  price_per_night: number;
  avg_rating?: number;
  review_count?: number;
  images?: any[];
  experience_tags?: string[];
  capacity?: number;
  is_spotlight?: boolean;
  users?: {
    name: string;
    is_superhost: boolean;
    trust_score?: number;
  };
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
        const categoriesRes = await api.get('/search/categories');
        const categoriesData = categoriesRes.data?.data || [];
        
        const dynamicCategories = [
          { id: 0, name: 'All', label: 'All', icon: '🌟', count: 0 },
          ...categoriesData
        ];
        setCategories(dynamicCategories);

        // Load experiences/rooms
        const params = new URLSearchParams();
        if (activeCategory !== 'All') {
          params.append('experience_tags', activeCategory);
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

        const res = await api.get(`/search/stays?${params.toString()}`);
        const experiencesData = res.data?.stays || res.data?.data || [];
        setExperiences(Array.isArray(experiencesData) ? experiencesData : []);
        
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
      const category = exp.experience_tags?.[0] || 'Activity';
      const matchesCategory = activeCategory === 'All' || category.toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch = exp.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrice = exp.price_per_night >= priceRange.min && exp.price_per_night <= priceRange.max;
      const matchesRating = !selectedRating || (exp.avg_rating || 0) >= selectedRating;
      return matchesCategory && matchesSearch && matchesPrice && matchesRating;
    });
  }, [experiences, activeCategory, searchQuery, priceRange, selectedRating]);

  const sortedExperiences = useMemo(() => {
    const sorted = [...filtered];
    switch (sortBy) {
      case 'price_low':
        return sorted.sort((a, b) => a.price_per_night - b.price_per_night);
      case 'price_high':
        return sorted.sort((a, b) => b.price_per_night - a.price_per_night);
      case 'rating':
        return sorted.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
      case 'popular':
        return sorted.sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
      default:
        return sorted.sort((a, b) => (b.is_spotlight ? 1 : 0) - (a.is_spotlight ? 1 : 0));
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
              "gap-8",
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
                : "flex flex-col space-y-6"
            )}>
              {sortedExperiences.map((experience) => (
                <div key={experience.id} className="group cursor-pointer">
                  {viewMode === 'grid' ? (
                    // Grid View
                    <div className="relative h-[400px] rounded-[32px] overflow-hidden mb-6 shadow-2xl">
                      <Image
                        fill
                        src={experience.images?.[0]?.image_url || experience.images?.[0] || '/images/placeholder.jpg'}
                        alt={experience.name}
                        className="transition-transform duration-700 group-hover:scale-110"
                        style={{objectFit: 'cover'}}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-transparent opacity-60" />

                      <div className="absolute top-6 left-6 flex gap-2">
                        <div className="px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-bnb-cream uppercase tracking-widest">
                          {experience.experience_tags?.[0] || 'Activity'}
                        </div>
                        {experience.is_spotlight && (
                          <div className="px-4 py-1.5 bg-bnb-accent/90 backdrop-blur-md rounded-full border border-bnb-accent/20 text-[10px] font-bold text-bnb-cream uppercase tracking-widest">
                            Featured
                          </div>
                        )}
                      </div>

                      <div className="absolute bottom-8 left-8 right-8">
                        <div className="flex items-center gap-1 text-bnb-accent mb-2">
                          <Star className="w-3.5 h-3.5 fill-bnb-accent" />
                          <span className="text-xs font-bold text-bnb-cream">
                            {(experience.avg_rating ? parseFloat(experience.avg_rating.toString()).toFixed(1) : '0.0')} 
                            <span className="text-bnb-silver/40 font-medium"> ({experience.review_count || 0})</span>
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold text-bnb-cream mb-4 line-clamp-2 leading-tight">{experience.name}</h3>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-bnb-silver/60">
                            <Users className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Up to {experience.capacity || 2} guests</span>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest leading-none mb-1">From</p>
                            <p className="text-xl font-bold text-bnb-cream leading-none">${experience.price_per_night}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // List View
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-6 flex gap-6">
                      <div className="w-48 h-32 rounded-xl overflow-hidden flex-shrink-0 relative">
                        <Image
                          fill
                          src={experience.images?.[0]?.image_url || experience.images?.[0] || '/images/placeholder.jpg'}
                          alt={experience.name}
                          style={{objectFit: 'cover'}}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-xl font-bold text-bnb-cream mb-2">{experience.name}</h3>
                            <div className="flex items-center gap-4 text-bnb-silver/60 text-sm">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                                <span>{(experience.avg_rating ? parseFloat(experience.avg_rating.toString()).toFixed(1) : '0.0')} ({experience.review_count || 0})</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                <span>Up to {experience.capacity || 2} guests</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-bnb-cream">${experience.price_per_night}</p>
                            <p className="text-xs text-bnb-silver/40">per night</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-bnb-silver/60">
                            {experience.experience_tags?.[0] || 'Activity'}
                          </span>
                          {experience.is_spotlight && (
                            <span className="px-3 py-1 bg-bnb-accent/20 rounded-full text-xs text-bnb-accent">
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <Button variant="secondary" className="w-full py-4 rounded-2xl bg-white/5 border-white/5 text-xs group-hover:bg-bnb-accent group-hover:text-bnb-cream transition-all">
                    Book Experience
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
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
