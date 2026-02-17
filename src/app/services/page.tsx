'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Calendar, Clock, Star, Heart, ChevronDown, Users, DollarSign, Award, Shield } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import Link from 'next/link';

interface Service {
  id: number;
  title: string;
  description: string;
  base_price: number;
  currency: string;
  avg_rating?: number;
  review_count?: number;
  booking_count?: number;
  provider?: {
    id: number;
    name: string;
    profile_picture_url?: string;
    provider_rating?: number;
  } | null;
  category: {
    id: number;
    name: string;
    icon: string;
  };
  images: Array<{
    id: number;
    image_url: string;
    is_primary: boolean;
  }>;
  duration_minutes?: number;
  pricing_type: string;
  is_mobile_service: boolean;
  service_area?: string;
  auto_confirm: boolean;
  status: string;
}

interface ServiceCategory {
  id: number;
  name: string;
  description?: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
}

interface Filters {
  location?: string;
  service_categories?: string[];
  min_price?: number;
  max_price?: number;
  sort_by?: string;
  page: number;
  limit: number;
  rating_min?: number;
  instant_book?: boolean;
  mobile_service?: boolean;
}

export default function ServicesPage() {
  const { t } = useTranslation();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 12
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchServices();
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const response = await api.get(`/search/categories`);
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v));
          } else {
            params.append(key, value.toString());
          }
        }
      });

      const response = await api.get(`/search/services?${params.toString()}`);
      setServices(response.data?.data || []);
      setTotal(response.data?.pagination?.total || 0);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1 // Reset page when filters change
    }));
  };

  const handleCategoryToggle = (categoryName: string) => {
    const currentCategories = filters.service_categories || [];
    const newCategories = currentCategories.includes(categoryName)
      ? currentCategories.filter(c => c !== categoryName)
      : [...currentCategories, categoryName];
    
    handleFilterChange('service_categories', newCategories);
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 12
    });
  };

  const loadMore = () => {
    handleFilterChange('page', filters.page + 1);
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(price);
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-32">
      {/* Header */}
      <section className="sticky top-0 z-20 bg-bnb-dark/95 backdrop-blur-md border-b border-bnb-silver/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="glass-panel rounded-xl p-3 flex items-center gap-3">
                <Search className="w-5 h-5 text-bnb-silver/60" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={filters.location || ''}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/60 outline-none"
                />
              </div>
            </div>

            {/* Filter Button */}
            <Button
              variant="glass"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Filters
              {(filters.service_categories?.length || filters.min_price || filters.max_price || filters.rating_min || filters.instant_book || filters.mobile_service) && (
                <span className="w-2 h-2 bg-bnb-accent rounded-full" />
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Filters Panel */}
      {showFilters && (
        <section className="bg-bnb-silver/5 border-b border-bnb-silver/10">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Categories */}
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-4">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <label key={category.id} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.service_categories?.includes(category.name) || false}
                        onChange={() => handleCategoryToggle(category.name)}
                        className="w-4 h-4 text-bnb-accent rounded focus:ring-bnb-accent"
                      />
                      <span className="text-bnb-cream">{category.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-4">Price Range</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-bnb-silver/70 mb-1 block">Min Price</label>
                    <input
                      type="number"
                      placeholder="No minimum"
                      value={filters.min_price?.toString() || ''}
                      onChange={(e) => handleFilterChange('min_price', e.target.value ? parseInt(e.target.value.toString()) : undefined)}
                      className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-bnb-silver/70 mb-1 block">Max Price</label>
                    <input
                      type="number"
                      placeholder="No maximum"
                      value={filters.max_price?.toString() || ''}
                      onChange={(e) => handleFilterChange('max_price', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Sort */}
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-4">Sort By</h3>
                <select
                  value={filters.sort_by || 'created_at'}
                  onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                  className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                >
                  <option value="created_at">Newest First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="bookings">Most Booked</option>
                </select>
              </div>

              {/* Additional Filters */}
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-4">Additional Filters</h3>
                <div className="space-y-3">
                  {/* Minimum Rating */}
                  <div>
                    <label className="text-sm text-bnb-silver/70 mb-1 block">Minimum Rating</label>
                    <select
                      value={filters.rating_min?.toString() || ''}
                      onChange={(e) => handleFilterChange('rating_min', e.target.value ? parseFloat(e.target.value) : undefined)}
                      className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                    >
                      <option value="">Any Rating</option>
                      <option value="4">4+ Stars</option>
                      <option value="4.5">4.5+ Stars</option>
                      <option value="5">5 Stars</option>
                    </select>
                  </div>

                  {/* Instant Book */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.instant_book || false}
                      onChange={(e) => handleFilterChange('instant_book', e.target.checked)}
                      className="w-4 h-4 text-bnb-accent rounded focus:ring-bnb-accent"
                    />
                    <span className="text-bnb-cream">Instant Book Available</span>
                  </label>

                  {/* Mobile Service */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.mobile_service || false}
                      onChange={(e) => handleFilterChange('mobile_service', e.target.checked)}
                      className="w-4 h-4 text-bnb-accent rounded focus:ring-bnb-accent"
                    />
                    <span className="text-bnb-cream">Mobile Service</span>
                  </label>
                </div>
              </div>

              {/* Actions */}
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-4">Actions</h3>
                <div className="space-y-3">
                  <Button
                    variant="glass"
                    onClick={clearFilters}
                    className="w-full justify-start"
                  >
                    Clear All Filters
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => setShowFilters(false)}
                    className="w-full"
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Results Header */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-bnb-cream mb-2">
              Available Services
            </h1>
            <p className="text-bnb-silver/70">
              {total} service{total !== 1 ? 's' : ''} found
            </p>
          </div>
          
          {/* Results per page */}
          <select
            value={filters.limit.toString()}
            onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
            className="px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
          >
            <option value={12}>12 per page</option>
            <option value={24}>24 per page</option>
            <option value={48}>48 per page</option>
          </select>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(12)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="glass-panel rounded-2xl overflow-hidden">
                  <div className="h-[200px] bg-bnb-silver/10" />
                  <div className="p-5 space-y-3">
                    <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                    <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                    <div className="bg-bnb-silver/10 h-4 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {services.map((service) => (
              <Link key={service.id} href={`/services/${service.id}`} className="group block">
                <div className="glass-panel rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300">
                  {/* Image */}
                  <div className="relative h-[200px] overflow-hidden">
                    <img
                      src={service.images?.[0]?.image_url || '/placeholder-service.jpg'}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
                    
                    {/* Show all photos button - Airbnb style */}
                    {service.images && service.images.length > 1 && (
                      <div className="absolute bottom-3 right-3">
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            window.location.href = `/services/${service.id}#photos`;
                          }}
                          className="flex items-center gap-2 px-3 py-2 bg-black/60 backdrop-blur-sm rounded-lg border border-white/10 hover:bg-black/80 transition-colors"
                        >
                          <div className="w-4 h-4 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-white">
                              <path fillRule="evenodd" d="M3 11.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>
                            </svg>
                          </div>
                          <span className="text-white text-sm font-medium">Show all photos</span>
                        </button>
                      </div>
                    )}
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {service.avg_rating && service.avg_rating >= 4.5 && (
                        <div className="px-2 py-1 bg-bnb-accent text-white text-xs font-bold rounded-full flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          Top Rated
                        </div>
                      )}
                      <div className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        Verified
                      </div>
                      {service.auto_confirm && (
                        <div className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded-full">
                          Instant Book
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="absolute bottom-3 left-3">
                      <div className="px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg">
                        <p className="text-bnb-cream font-bold text-sm">
                          From {formatPrice(service.base_price, service.currency)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-bnb-cream mb-1 line-clamp-2">
                          {service.title}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-bnb-silver/60 mb-2">
                          <div className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span>{service.provider?.name || 'Unknown Provider'}</span>
                          </div>
                          {service.duration_minutes && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatDuration(service.duration_minutes)}</span>
                            </div>
                          )}
                          {service.service_area && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{service.service_area}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Category */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="px-2 py-1 bg-bnb-accent/20 text-bnb-accent text-xs font-medium rounded">
                            {service.category.name}
                          </span>
                          {service.is_mobile_service && (
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs font-medium rounded">
                              Mobile Service
                            </span>
                          )}
                        </div>
                      </div>
                      <button className="p-2 text-bnb-silver/60 hover:text-bnb-accent transition-colors">
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Rating */}
                    {service.avg_rating && (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.floor(service.avg_rating || 0)
                                  ? 'fill-bnb-accent text-bnb-accent'
                                  : 'text-bnb-silver/30'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-medium text-bnb-cream ml-1">
                          {(service.avg_rating || 0).toFixed(1)}
                        </span>
                        <span className="text-sm text-bnb-silver/60">
                          ({service.review_count || 0})
                        </span>
                      </div>
                    )}

                    {/* Description */}
                    <p className="text-bnb-silver/70 text-sm line-clamp-2 mb-3">
                      {service.description}
                    </p>

                    {/* Bookings count */}
                    <div className="flex items-center gap-2 text-xs text-bnb-silver/60 mb-4">
                      <Users className="w-3 h-3" />
                      <span>{service.booking_count || 0} bookings</span>
                    </div>

                    {/* Book Now Button */}
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        window.location.href = `/services/${service.id}#booking`;
                      }} 
                      className="block w-full"
                    >
                      <Button variant="primary" className="w-full">
                        Book Now
                      </Button>
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <Search className="w-12 h-12 text-bnb-silver/40 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-bnb-cream mb-2">
                No services found
              </h3>
              <p className="text-bnb-silver/70 mb-6">
                Try adjusting your filters or search terms to find what you're looking for.
              </p>
              <Button onClick={clearFilters} variant="glass">
                Clear Filters
              </Button>
            </div>
          </div>
        )}

        {/* Load More */}
        {!loading && services.length > 0 && services.length < total && (
          <div className="text-center mt-8">
            <Button onClick={loadMore} variant="glass" size="lg">
              Load More Services
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
