'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Search, Filter, MapPin, Clock, Star, Heart, Users, Award, Shield, Grid, List, Map as MapIcon, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import api from '@/services/api';
import { motion, AnimatePresence } from 'framer-motion';
import ServiceCard from '@/components/ServiceCard';

/* ── Type Definitions ─────────────────────────────────────── */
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
  max_capacity?: number;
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
  new_filter?: string;
}

/* ── Service List Item Component ─────────────────────────────────── */
const ServiceListItem = ({ 
  service, 
  onBookNow, 
  onClick, 
  onSave, 
  isSaved 
}: {
  service: Service;
  onBookNow: (e: React.MouseEvent, serviceId: number) => void;
  onClick: (serviceId: number) => void;
  onSave: (e: React.MouseEvent, serviceId: number) => void;
  isSaved: boolean;
}) => {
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
    <div onClick={() => onClick(service.id)} className="w-full">
      <div className="w-48 h-32 relative overflow-hidden flex-shrink-0">
        <Image
          src={service.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop'}
          alt={service.title}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-500"
          sizes="192px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
        
        {/* Price */}
        <div className="absolute bottom-3 left-3">
          <div className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg">
            <p className="text-bnb-cream font-bold text-xs">
              From {formatPrice(service.base_price, service.currency)}
            </p>
          </div>
        </div>

        {/* Save button */}
        <button
          type="button"
          onClick={(e) => onSave(e, service.id)}
          className="absolute top-3 right-3 w-6 h-6 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/70 transition-colors"
          aria-label={isSaved ? 'Remove from saved' : 'Save service'}
        >
          <Heart
            className={`w-3 h-3 transition-colors ${
              isSaved ? 'fill-bnb-accent text-bnb-accent' : 'text-white'
            }`}
          />
        </button>
      </div>

      <div className="flex-1 p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-bnb-cream mb-1 line-clamp-1">
              {service.title}
            </h3>
            <div className="flex items-center gap-2 text-sm text-bnb-silver/70 mb-2">
              {service.provider?.name && (
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  <span>{service.provider.name}</span>
                </div>
              )}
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

            {/* Category badges */}
            <div className="flex items-center gap-1.5 flex-wrap mb-2">
              <span className="px-2 py-0.5 bg-bnb-accent/20 text-bnb-accent text-[10px] font-semibold rounded">
                {service.category.name}
              </span>
              {service.is_mobile_service && (
                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-[10px] font-semibold rounded">
                  Mobile
                </span>
              )}
            </div>
          </div>

          {/* Rating */}
          {service.avg_rating && (
            <div className="flex items-center gap-1.5 ml-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < Math.floor(service.avg_rating || 0)
                        ? 'fill-bnb-accent text-bnb-accent'
                        : 'text-bnb-silver/30'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-bnb-cream">
                {(service.avg_rating).toFixed(1)}
              </span>
              <span className="text-xs text-bnb-silver/60">
                ({service.review_count || 0})
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-bnb-silver/70 text-sm line-clamp-2 mb-3">
          {service.description}
        </p>

        {/* Bookings count and button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-bnb-silver/50">
            <Users className="w-3 h-3" />
            <span>{service.booking_count || 0} bookings</span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={(e) => onBookNow(e, service.id)}
          >
            Book Now
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Services Page Component ─────────────────────────────────── */
function ServicesPageContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [savedServices, setSavedServices] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [error, setError] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 12
  });

  const fetchCategories = async () => {
    try {
      const response = await api.get(`/search/categories`);
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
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
      const newServices = response.data?.data || [];
      
      if (filters.page === 1) {
        setServices(newServices);
      } else {
        setServices(prev => [...prev, ...newServices]);
      }
      
      setTotal(response.data?.pagination?.total || 0);
    } catch (error: any) {
      console.error('Failed to fetch services:', error);
      setError(error.response?.data?.message || 'Failed to load services. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1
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
    setFilters({ page: 1, limit: 12 });
  };

  const loadMore = () => {
    handleFilterChange('page', filters.page + 1);
  };

  const toggleSave = (e: React.MouseEvent, serviceId: number) => {
    e.preventDefault();
    e.stopPropagation();
    setSavedServices(prev => {
      const next = new Set(prev);
      if (next.has(serviceId)) next.delete(serviceId);
      else next.add(serviceId);
      return next;
    });
  };

  const handleServiceClick = (service: Service) => {
    setSelectedService(service);
    setShowServiceModal(true);
  };

  const handleBookNow = (e: React.MouseEvent, serviceId: number) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/services/${serviceId}#booking`);
  };

  const handleCardClick = (serviceId: number) => {
    router.push(`/services/${serviceId}`);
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

  const activeFilterCount = [
    filters.service_categories?.length,
    filters.min_price,
    filters.max_price,
    filters.rating_min,
    filters.instant_book,
    filters.mobile_service
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-bnb-dark pt-32">
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110"
          style={{ 
            backgroundImage: 'url("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&h=900&fit=crop")',
            backgroundPosition: 'center 30%',
            filter: 'blur(1px)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-bnb-dark/40 via-bnb-dark/60 to-bnb-dark/90" />
        <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-bnb-dark/30" />
        
        {/* Floating elements for modern feel */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl animate-pulse delay-500" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        
        <div className="relative z-10 h-full flex items-center justify-center text-center">
          <div className="max-w-4xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="primary" className="mb-6">
                Professional Services
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-bnb-cream mb-6 tracking-tight">
                Exceptional Services for Your Stay
              </h1>
              <p className="text-xl text-bnb-silver/80 mb-8 max-w-2xl mx-auto">
                Discover trusted professionals offering premium services to enhance your travel experience.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="primary" size="lg" className="px-8">
                  Explore Services
                </Button>
                <Button variant="glass" size="lg" className="px-8">
                  Become a Provider
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* Header / Search */}
      <section className="sticky top-0 z-20 bg-bnb-dark/95 backdrop-blur-md border-b border-bnb-silver/10">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 w-full">
              <div className="glass-panel rounded-xl p-3 flex items-center gap-3">
                <Search className="w-5 h-5 text-bnb-silver/60 shrink-0" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={filters.location || ''}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/60 outline-none text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* View Mode Toggle */}
              <div className="flex bg-bnb-silver/10 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'grid' ? 'bg-bnb-accent text-bnb-cream' : 'text-bnb-silver/60 hover:text-bnb-cream'
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'list' ? 'bg-bnb-accent text-bnb-cream' : 'text-bnb-silver/60 hover:text-bnb-cream'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'map' ? 'bg-bnb-accent text-bnb-cream' : 'text-bnb-silver/60 hover:text-bnb-cream'
                  }`}
                >
                  <MapIcon className="w-4 h-4" />
                </button>
              </div>
              <Button
                variant="glass"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 shrink-0"
              >
                <Filter className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 bg-bnb-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Panel */}
      {showFilters && (
        <section className="bg-bnb-silver/5 border-b border-bnb-silver/10">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Categories */}
              <div>
                <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-4">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <label key={category.id} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filters.service_categories?.includes(category.name) || false}
                        onChange={() => handleCategoryToggle(category.name)}
                        className="w-4 h-4 accent-bnb-accent rounded"
                      />
                      <span className="text-bnb-silver group-hover:text-bnb-cream text-sm transition-colors">{category.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-4">Price Range</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-bnb-silver/70 mb-1 block">Min Price</label>
                    <input
                      type="number"
                      placeholder="No minimum"
                      value={filters.min_price?.toString() || ''}
                      onChange={(e) => handleFilterChange('min_price', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-bnb-silver/70 mb-1 block">Max Price</label>
                    <input
                      type="number"
                      placeholder="No maximum"
                      value={filters.max_price?.toString() || ''}
                      onChange={(e) => handleFilterChange('max_price', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Sort */}
              <div>
                <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-4">Sort By</h3>
                <select
                  value={filters.sort_by || 'created_at'}
                  onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                  className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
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
                <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-4">More Filters</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-bnb-silver/70 mb-1 block">Minimum Rating</label>
                    <select
                      value={filters.rating_min?.toString() || ''}
                      onChange={(e) => handleFilterChange('rating_min', e.target.value ? parseFloat(e.target.value) : undefined)}
                      className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                    >
                      <option value="">Any Rating</option>
                      <option value="4">4+ Stars</option>
                      <option value="4.5">4.5+ Stars</option>
                      <option value="5">5 Stars</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={filters.instant_book || false}
                      onChange={(e) => handleFilterChange('instant_book', e.target.checked)}
                      className="w-4 h-4 accent-bnb-accent rounded"
                    />
                    <span className="text-bnb-silver group-hover:text-bnb-cream text-sm transition-colors">Instant Book</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={filters.mobile_service || false}
                      onChange={(e) => handleFilterChange('mobile_service', e.target.checked)}
                      className="w-4 h-4 accent-bnb-accent rounded"
                    />
                    <span className="text-bnb-silver group-hover:text-bnb-cream text-sm transition-colors">Mobile Service</span>
                  </label>
                </div>
              </div>

              {/* Actions */}
              <div>
                <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-4">Actions</h3>
                <div className="space-y-3">
                  <Button variant="glass" onClick={clearFilters} className="w-full justify-center text-sm">
                    Clear All Filters
                  </Button>
                  <Button variant="primary" onClick={() => setShowFilters(false)} className="w-full justify-center text-sm">
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Results Header */}
      <section className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-bnb-cream mb-1">Available Services</h1>
            <p className="text-bnb-silver/70 text-sm">
              {loading ? 'Searching...' : `${total} service${total !== 1 ? 's' : ''} found`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {error && (
              <div className="text-error text-sm">
                {error}
              </div>
            )}
            <select
              value={filters.limit.toString()}
              onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
              className="px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
            >
              <option value={12}>12 per page</option>
              <option value={24}>24 per page</option>
              <option value={48}>48 per page</option>
            </select>
          </div>
        </div>
      </section>

      {/* Services Grid/List */}
      <section className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 pb-12">
        {loading && filters.page === 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <Card variant="glass" className="overflow-hidden">
                  <div className="h-[200px] bg-bnb-silver/10" />
                  <div className="p-5 space-y-3">
                    <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                    <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                    <div className="bg-bnb-silver/10 h-8 rounded w-full mt-4" />
                  </div>
                </Card>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-error" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Something went wrong</h3>
              <p className="text-bnb-silver/70 mb-6 text-sm">{error}</p>
              <Button onClick={() => fetchServices()} variant="primary">
                Try Again
              </Button>
            </div>
          </div>
        ) : services.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div 
              key={viewMode}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"}
            >
              {services.map((service, index) => {
                if (!service) {
                  return null;
                }
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={viewMode === 'grid' ? '' : 'flex gap-6'}
                  >
                    {viewMode === 'grid' ? (
                      <Card variant="glass" className="group overflow-hidden hover:scale-[1.02] transition-all duration-300 cursor-pointer">
                        <ServiceCard service={service} onBookNow={handleBookNow} onClick={handleCardClick} onSave={toggleSave} isSaved={savedServices.has(service.id)} />
                      </Card>
                    ) : (
                      <Card variant="glass" className="group overflow-hidden hover:scale-[1.01] transition-all duration-300 cursor-pointer">
                        <ServiceListItem service={service} onBookNow={handleBookNow} onClick={handleCardClick} onSave={toggleSave} isSaved={savedServices.has(service.id)} />
                      </Card>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-bnb-silver/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-bnb-silver/40" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">No services found</h3>
              <p className="text-bnb-silver/70 mb-6 text-sm">
                Try adjusting your filters or search terms to find what you&apos;re looking for.
              </p>
              <Button onClick={clearFilters} variant="glass">
                Clear Filters
              </Button>
            </div>
          </div>
        )}

        {/* Load More */}
        {!loading && services.length > 0 && services.length < total && (
          <div className="text-center mt-10">
            <Button onClick={loadMore} variant="glass" size="lg">
              Load More Services
            </Button>
          </div>
        )}
      </section>

      {/* Service Detail Modal */}
      <AnimatePresence>
        {showServiceModal && selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowServiceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-bnb-silver/20 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-bnb-cream">{selectedService.title}</h2>
                <button
                  onClick={() => setShowServiceModal(false)}
                  className="p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <p className="text-bnb-silver/80 mb-4">{selectedService.description}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-4 bg-bnb-silver/10 rounded-lg">
                    <Clock className="w-6 h-6 text-bnb-accent mx-auto mb-2" />
                    <p className="text-sm text-bnb-silver/60">Duration</p>
                    <p className="font-bold text-bnb-cream">
                      {selectedService.duration_minutes ? `${Math.floor(selectedService.duration_minutes / 60)}h ${selectedService.duration_minutes % 60}m` : 'Flexible'}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-bnb-silver/10 rounded-lg">
                    <Users className="w-6 h-6 text-bnb-accent mx-auto mb-2" />
                    <p className="text-sm text-bnb-silver/60">Capacity</p>
                    <p className="font-bold text-bnb-cream">
                      {selectedService.max_capacity ? `${selectedService.max_capacity} people` : '1 person'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="glass"
                    onClick={() => setShowServiceModal(false)}
                    className="flex-1"
                  >
                    Close
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setShowServiceModal(false);
                      router.push(`/services/${selectedService.id}`);
                    }}
                    className="flex-1"
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ServicesPageContent;
