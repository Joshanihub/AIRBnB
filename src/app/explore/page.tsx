'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Calendar, Users, Filter, Home, Briefcase, Compass, Star, Clock, DollarSign, ChevronRight, Heart, Shield, Award, Wifi, Car, Dumbbell, Utensils, Waves, Mountain, Trees, Building, Camera, Sparkles, Zap, X, SlidersHorizontal, Grid3x3, Loader2, TrendingUp, Navigation, Loader } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button, Card, CardContent, Input, Select, Modal, Avatar } from '@/components/ui';
import api from '@/services/api';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { debounce } from '@/lib/utils';
import clsx from 'clsx';

interface ServiceCategory {
  id: number;
  name: string;
  description?: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
}

interface FeaturedItem {
  id: number;
  title: string;
  description?: string;
  image_url: string;
  price?: number;
  rating?: number;
  location?: string;
  type: 'stay' | 'service' | 'experience';
  category?: string;
  provider_name?: string;
  capacity?: number;
  is_spotlight?: boolean;
  experience_tags?: string[];
  is_saved?: boolean;
  currency?: string;
  avg_rating?: number;
  reviews_count?: number;
}

export default function ExplorePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'stays' | 'services' | 'experiences'>('stays');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [guests, setGuests] = useState<number>(1);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [featuredItems, setFeaturedItems] = useState<FeaturedItem[]>([]);
  const [popularStays, setPopularStays] = useState<FeaturedItem[]>([]);
  const [popularExperiences, setPopularExperiences] = useState<FeaturedItem[]>([]);
  const [featuredStays, setFeaturedStays] = useState<FeaturedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<Array<{location: string, dates: string, timestamp: number}>>([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'popularity' | 'price_low' | 'price_high' | 'rating'>('popularity');
  const [searchLoading, setSearchLoading] = useState(false);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // Worldwide locations data - expanded with more international destinations
  const worldwideLocations = [
    // Kenya
    { name: 'Nairobi, Kenya', reason: 'Because your wishlist has stays in Nairobi', type: 'wishlist' },
    { name: 'Diani Beach', reason: 'For its seaside allure', type: 'seaside' },
    { name: 'Watamu', reason: 'For nature-lovers', type: 'nature' },
    { name: 'Mtwapa, Kenya', reason: 'Near you', type: 'nearby' },
    { name: 'Malindi, Kenya', reason: 'For a trip abroad', type: 'abroad' },
    { name: 'Nanyuki, Kenya', reason: 'For nature-lovers', type: 'nature' },
    { name: 'Palm Beach, Kenya', reason: 'For its seaside allure', type: 'seaside' },
    { name: 'Nakuru, Kenya', reason: 'Known for its lakes', type: 'lakes' },
    { name: 'Kisumu, Kenya', reason: 'For a trip abroad', type: 'abroad' },
    { name: 'Naivasha, Kenya', reason: 'Known for its lakes', type: 'lakes' },
    { name: 'Eldoret, Kenya', reason: 'For a trip abroad', type: 'abroad' },
    { name: 'Voi, Kenya', reason: 'A hidden gem', type: 'hidden' },
    { name: 'Athi River, Kenya', reason: 'For a trip abroad', type: 'abroad' },
    { name: 'Ukunda, Kenya', reason: 'Near you', type: 'nearby' },
    { name: 'Kakamega, Kenya', reason: 'For a trip abroad', type: 'abroad' },
    { name: 'Kilifi County', reason: 'Recent search', type: 'recent' },
    
    // Tanzania
    { name: 'Dar es Salaam, Tanzania', reason: 'A hidden gem', type: 'hidden' },
    { name: 'Zanzibar, Tanzania', reason: 'For its pristine beaches', type: 'seaside' },
    { name: 'Arusha, Tanzania', reason: 'Gateway to safari', type: 'nature' },
    
    // South Africa
    { name: 'Cape Town, South Africa', reason: 'For sights like Kirstenbosch National Botanical Garden', type: 'sights' },
    { name: 'Johannesburg, South Africa', reason: 'Urban adventures await', type: 'urban' },
    { name: 'Durban, South Africa', reason: 'For its golden beaches', type: 'seaside' },
    
    // Europe
    { name: 'Paris, France', reason: 'City of Light and romance', type: 'sights' },
    { name: 'London, United Kingdom', reason: 'Historic landmarks and culture', type: 'sights' },
    { name: 'Rome, Italy', reason: 'Ancient history and cuisine', type: 'sights' },
    { name: 'Barcelona, Spain', reason: 'Beaches and architecture', type: 'seaside' },
    { name: 'Amsterdam, Netherlands', reason: 'Canals and culture', type: 'urban' },
    { name: 'Berlin, Germany', reason: 'History and modern art', type: 'urban' },
    { name: 'Istanbul, Türkiye', reason: 'For sights like Galata Tower', type: 'sights' },
    { name: 'Athens, Greece', reason: 'Ancient civilization', type: 'sights' },
    
    // Americas
    { name: 'New York, USA', reason: 'The city that never sleeps', type: 'urban' },
    { name: 'Los Angeles, USA', reason: 'Entertainment and beaches', type: 'seaside' },
    { name: 'Miami, USA', reason: 'Art deco and nightlife', type: 'seaside' },
    { name: 'Chicago, USA', reason: 'Architecture and deep-dish pizza', type: 'urban' },
    { name: 'Toronto, Canada', reason: 'Multicultural hub', type: 'urban' },
    { name: 'Vancouver, Canada', reason: 'Mountains and ocean', type: 'nature' },
    { name: 'Mexico City, Mexico', reason: 'Rich culture and cuisine', type: 'urban' },
    { name: 'Cancún, Mexico', reason: 'Caribbean paradise', type: 'seaside' },
    
    // Asia
    { name: 'Tokyo, Japan', reason: 'Modern meets traditional', type: 'urban' },
    { name: 'Bangkok, Thailand', reason: 'Street food and temples', type: 'urban' },
    { name: 'Singapore', reason: 'Garden city and food paradise', type: 'urban' },
    { name: 'Dubai, UAE', reason: 'Luxury and innovation', type: 'urban' },
    { name: 'Bali, Indonesia', reason: 'Tropical paradise', type: 'seaside' },
    { name: 'Seoul, South Korea', reason: 'K-culture and technology', type: 'urban' },
    
    // Australia
    { name: 'Sydney, Australia', reason: 'Harbor and beaches', type: 'seaside' },
    { name: 'Melbourne, Australia', reason: 'Arts and coffee culture', type: 'urban' },
    
    // Other
    { name: 'Marrakech, Morocco', reason: 'Exotic markets and culture', type: 'urban' },
    { name: 'Cairo, Egypt', reason: 'Ancient wonders', type: 'sights' },
    { name: 'Rio de Janeiro, Brazil', reason: 'Beaches and carnival', type: 'seaside' },
    { name: 'Buenos Aires, Argentina', reason: 'Tango and wine', type: 'urban' },
    { name: 'Harare, Zimbabwe', reason: 'For a trip abroad', type: 'abroad' },
  ];

  // Debounced search effect
  useEffect(() => {
    const debouncedSearch = debounce((query: string) => {
      setDebouncedSearchQuery(query);
    }, 300);
    
    const cleanup = debouncedSearch(searchQuery);
    return cleanup;
  }, [searchQuery]);

  const saveRecentSearch = (location: string) => {
    const dates = checkIn && checkOut ? `${checkIn} – ${checkOut}` : 'Flexible dates';
    const newSearch = { location, dates, timestamp: Date.now() };
    
    const updated = [newSearch, ...recentSearches.filter(s => s.location !== location)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('bnb-recent-searches', JSON.stringify(updated));
  };

  const fetchCategories = useCallback(async () => {
    try {
      const endpoint = activeTab === 'services' ? '/search/categories' : '/rooms/amenities';
      const response = await api.get(endpoint);
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, [activeTab]);

  const fetchFeaturedItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('type', activeTab === 'services' ? 'experience' : activeTab === 'experiences' ? 'experience' : 'stay');
      params.append('limit', '12');
      
      if (userLocation) {
        params.append('latitude', userLocation.lat.toString());
        params.append('longitude', userLocation.lng.toString());
      }
      
      const response = await api.get(`/ranking/featured?${params.toString()}`);
      
      const items = Array.isArray(response.data.items) ? response.data.items.map((item: any) => ({
        ...item,
        type: activeTab === 'services' ? 'service' : activeTab === 'experiences' ? 'experience' : 'stay',
        price: activeTab === 'services' ? item.base_price : item.price_per_night,
        rating: activeTab === 'services' ? Number(item.avg_rating || 0) : Number(item.avg_rating || 0),
        image_url: activeTab === 'services'
          ? item.images?.[0]?.image_url
          : item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url,
        is_spotlight: Boolean(item.is_spotlight),
        experience_tags: item.experience_tags || [],
        reviews_count: item.reviews_count || 0
      })) : [];

      setFeaturedItems(items);
    } catch (error) {
      console.error('Failed to fetch featured items:', error);
      setFeaturedItems([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, userLocation]);

  const fetchPopularStays = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append('type', 'stay');
      params.append('limit', '12');
      params.append('sort', sortBy);
      
      if (userLocation) {
        params.append('latitude', userLocation.lat.toString());
        params.append('longitude', userLocation.lng.toString());
      }
      
      if (priceRange[0] > 0) params.append('min_price', priceRange[0].toString());
      if (priceRange[1] < 500) params.append('max_price', priceRange[1].toString());
      if (selectedAmenities.length > 0) params.append('amenities', selectedAmenities.join(','));
      
      const response = await api.get(`/ranking/popular?${params.toString()}`);
      const items = Array.isArray(response.data.items) ? response.data.items.map((item: any) => ({
        ...item,
        type: 'stay',
        price: item.price_per_night,
        rating: Number(item.avg_rating || 0),
        image_url: item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url,
        is_spotlight: Boolean(item.is_spotlight),
        experience_tags: [],
        reviews_count: item.reviews_count || 0
      })) : [];
      
      setPopularStays(items);
    } catch (error) {
      console.error('Failed to fetch popular stays:', error);
      setPopularStays([]);
    }
  }, [userLocation, sortBy, priceRange, selectedAmenities]);

  const fetchPopularExperiences = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append('type', 'experience');
      params.append('limit', '8');
      params.append('sort', 'popularity');
      
      if (userLocation) {
        params.append('latitude', userLocation.lat.toString());
        params.append('longitude', userLocation.lng.toString());
      }
      
      const response = await api.get(`/ranking/popular?${params.toString()}`);
      const items = Array.isArray(response.data.items) ? response.data.items.map((item: any) => ({
        ...item,
        type: 'service',
        price: item.base_price,
        rating: Number(item.avg_rating || 0),
        image_url: item.images?.[0]?.image_url
      })) : [];
      
      setPopularExperiences(items);
    } catch (error) {
      console.error('Failed to fetch popular experiences:', error);
    }
  }, [userLocation]);

  const fetchFeaturedStays = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append('type', 'stay');
      params.append('limit', '6');
      params.append('min_rating', '4.5');
      params.append('sort', 'rating');
      
      if (userLocation) {
        params.append('latitude', userLocation.lat.toString());
        params.append('longitude', userLocation.lng.toString());
      }
      
      const response = await api.get(`/ranking/featured?${params.toString()}`);
      const items = Array.isArray(response.data.items) ? response.data.items.map((item: any) => ({
        ...item,
        type: 'stay',
        price: item.price_per_night,
        rating: Number(item.avg_rating || 0),
        image_url: item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) : [];
      
      setFeaturedStays(items);
    } catch (error) {
      console.error('Failed to fetch featured stays:', error);
    }
  }, [userLocation]);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('bnb-recent-searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
    
    fetchCategories();
    fetchFeaturedItems();
    if (activeTab === 'stays') {
      fetchPopularStays();
      fetchFeaturedStays();
    } else if (activeTab === 'experiences') {
      fetchPopularExperiences();
    }
  }, [activeTab, fetchCategories, fetchFeaturedItems, fetchFeaturedStays, fetchPopularStays, fetchPopularExperiences]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.location-search-container')) {
        setShowLocationSuggestions(false);
      }
    };

    if (showLocationSuggestions) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showLocationSuggestions]);


  const requestLocationPermission = async () => {
    setLocationLoading(true);
    try {
      if ('geolocation' in navigator) {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
          });
        });
        
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        
        setUserLocation(location);
        setLocationPermission('granted');
        
        // Refetch featured items with location
        fetchFeaturedItems();
        
      } else {
        setLocationPermission('denied');
      }
    } catch (error) {
      console.error('Location permission denied:', error);
      setLocationPermission('denied');
    } finally {
      setLocationLoading(false);
    }
  };

  const handleLocationClick = () => {
    if (locationPermission === 'prompt') {
      // Show a confirmation dialog before requesting location
      if (confirm('Share your location to find stays and experiences near you?')) {
        requestLocationPermission();
      }
    } else if (locationPermission === 'denied') {
      // Show message that location was denied
      alert('Location access was denied. You can enable it in your browser settings to get personalized recommendations.');
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      alert('Please enter a location');
      return;
    }

    // Validate dates
    if (checkIn && checkOut && new Date(checkIn) >= new Date(checkOut)) {
      alert('Check-out date must be after check-in date');
      return;
    }

    if (checkIn && new Date(checkIn) < new Date(new Date().toDateString())) {
      alert('Check-in date cannot be in the past');
      return;
    }

    // Save recent search
    saveRecentSearch(searchQuery);

    const params = new URLSearchParams();
    if (searchQuery) params.append('location', searchQuery);
    if (selectedCategory) params.append(activeTab === 'services' ? 'service_categories' : 'amenities', selectedCategory);
    if (checkIn) params.append('check_in', checkIn);
    if (checkOut) params.append('check_out', checkOut);
    if (guests > 1) params.append('guests', guests.toString());
    if (userLocation) {
      params.append('latitude', userLocation.lat.toString());
      params.append('longitude', userLocation.lng.toString());
    }
    
    const route = activeTab === 'services' ? '/services' : activeTab === 'experiences' ? '/experiences' : '/rooms';
    router.push(`${route}?${params.toString()}`);
  };

  const handleLocationSelect = (location: string) => {
    setSearchQuery(location);
    setShowLocationSuggestions(false);
  };

  const popularCategories = [
    { name: 'Cleaning', icon: '🧹', color: 'bg-blue-500' },
    { name: 'Private Chef', icon: '👨‍🍳', color: 'bg-orange-500' },
    { name: 'Tour Guide', icon: '🗺', color: 'bg-green-500' },
    { name: 'Airport Pickup', icon: '🚗', color: 'bg-bnb-primary-600' },
    { name: 'Babysitting', icon: '👶', color: 'bg-bnb-accent' },
    { name: 'Personal Training', icon: '💪', color: 'bg-bnb-primary-500' }
  ];

  const comprehensiveAmenities = [
    { name: 'Scenic views', icon: <Mountain className="w-5 h-5" />, category: 'views' },
    { name: 'City skyline view', icon: <Building className="w-5 h-5" />, category: 'views' },
    { name: 'Wifi', icon: <Wifi className="w-5 h-5" />, category: 'connectivity' },
    { name: 'Free parking', icon: <Car className="w-5 h-5" />, category: 'facilities' },
    { name: 'Gym', icon: <Dumbbell className="w-5 h-5" />, category: 'wellness' },
    { name: 'Kitchen', icon: <Utensils className="w-5 h-5" />, category: 'amenities' },
    { name: 'Beach access', icon: <Waves className="w-5 h-5" />, category: 'location' },
    { name: 'Garden', icon: <Trees className="w-5 h-5" />, category: 'outdoor' },
    { name: 'Camera security', icon: <Camera className="w-5 h-5" />, category: 'safety' },
    { name: 'Pool', icon: <Waves className="w-5 h-5" />, category: 'wellness' },
    { name: 'Air conditioning', icon: <Star className="w-5 h-5" />, category: 'comfort' },
    { name: 'Heating', icon: <Star className="w-5 h-5" />, category: 'comfort' },
    { name: 'Washer', icon: <Star className="w-5 h-5" />, category: 'laundry' },
    { name: 'Dryer', icon: <Star className="w-5 h-5" />, category: 'laundry' },
    { name: 'Essentials', icon: <Star className="w-5 h-5" />, category: 'essentials' },
    { name: 'TV', icon: <Star className="w-5 h-5" />, category: 'entertainment' },
    { name: 'Workspace', icon: <Star className="w-5 h-5" />, category: 'work' }
  ];

  return (
    <div className="min-h-screen bg-bnb-dark">
      {/* Hero Section - Modern Glassmorphism */}
      <section className="relative h-[100vh] min-h-[700px] flex items-center justify-center overflow-hidden">
        {/* Multiple background layers for depth */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110"
          style={{ 
            backgroundImage: 'url("https://images.unsplash.com/photo-1566011140675-3ca5d6b4b5f0")',
            backgroundPosition: 'center 30%',
            filter: 'blur(1px)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-bnb-dark/40 via-bnb-dark/60 to-bnb-dark/90" />
        <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-bnb-dark/30" />
        
        {/* Floating elements for modern feel */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl animate-pulse delay-500" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-20 text-center px-4 max-w-5xl mx-auto pt-8"
        >
          {/* Modern badges */}
          <div className="flex justify-center gap-3 mb-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 glass-panel rounded-full border border-white/10"
            >
              <Sparkles className="w-4 h-4 text-bnb-accent" />
              <span className="text-xs font-bold text-bnb-cream uppercase tracking-wider">AI-Powered Search</span>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 px-4 py-2 glass-panel rounded-full border border-white/10"
            >
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-xs font-bold text-bnb-cream uppercase tracking-wider">Trending Destinations</span>
            </motion.div>
          </div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold text-bnb-cream mb-6 tracking-tight leading-tight"
          >
            {t('explore.hero_title', { type: activeTab === 'stays' ? t('common.stays') : activeTab === 'experiences' ? 'Experiences' : t('explore.tab_services') })}
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-xl md:text-2xl text-bnb-silver/80 mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            {activeTab === 'stays'
              ? t('explore.hero_subtitle_stays')
              : activeTab === 'experiences'
              ? 'Discover amazing experiences hosted by local experts'
              : t('explore.hero_subtitle_services')
            }
          </motion.p>
          {/* Enhanced Search Bar - Premium 2026 Design */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="max-w-6xl mx-auto"
          >
            <div className="glass-card-premium p-8 border border-white/10 shadow-2xl">
              {/* Smart Search Suggestions */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-bnb-accent/20 to-bnb-accent/10 rounded-full border border-bnb-accent/30">
                    <Sparkles className="w-4 h-4 text-bnb-accent" />
                    <span className="text-xs font-bold text-bnb-cream uppercase tracking-wider">AI-Powered Search</span>
                  </div>
                  {debouncedSearchQuery && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-bnb-glass/20 rounded-full border border-white/10">
                      <Loader2 className="w-3 h-3 text-bnb-silver/60 animate-spin" />
                      <span className="text-xs text-bnb-silver/60">Searching...</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Quick Filters */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                    className="text-bnb-silver/60 hover:text-bnb-cream border border-white/10 hover:border-bnb-accent/30 transition-all duration-300"
                  >
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters
                    {selectedAmenities.length > 0 && (
                      <span className="ml-2 px-2 py-0.5 bg-bnb-accent text-white text-xs rounded-full animate-pulse">
                        {selectedAmenities.length}
                      </span>
                    )}
                  </Button>
                  
                  {/* View Mode Toggle */}
                  <div className="flex items-center gap-1 bg-bnb-glass/20 rounded-xl p-1 border border-white/10">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={clsx(
                        'p-2.5 rounded-lg transition-all duration-300',
                        viewMode === 'grid' 
                          ? 'bg-bnb-accent text-white shadow-lg' 
                          : 'text-bnb-silver/60 hover:text-bnb-cream hover:bg-white/5'
                      )}
                    >
                      <Grid3x3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={clsx(
                        'p-2.5 rounded-lg transition-all duration-300',
                        viewMode === 'list' 
                          ? 'bg-bnb-accent text-white shadow-lg' 
                          : 'text-bnb-silver/60 hover:text-bnb-cream hover:bg-white/5'
                      )}
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Sort Options */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-bnb-glass/20 border border-bnb-silver/20 rounded-xl px-4 py-2.5 text-bnb-cream text-sm outline-none focus:border-bnb-accent/50 focus:ring-2 focus:ring-bnb-accent/20 transition-all duration-300"
                  >
                    <option value="popularity">Trending Now</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>
              
              {/* Main Search Inputs - Enhanced 2026 Design */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                {/* Location Input with Smart Suggestions */}
                <div className="relative location-search-container group">
                  <div className="flex items-center gap-3 bg-bnb-glass/20 rounded-2xl px-5 py-4 border border-bnb-silver/20 hover:border-bnb-accent/30 focus-within:border-bnb-accent/50 transition-all duration-300">
                    <button
                      onClick={handleLocationClick}
                      className={clsx(
                        'p-2.5 rounded-xl transition-all duration-300',
                        locationPermission === 'granted' 
                          ? 'text-green-500 bg-green-500/10 shadow-lg shadow-green-500/20' 
                          : 'text-bnb-silver/60 hover:text-bnb-accent hover:bg-bnb-accent/10'
                      )}
                      disabled={locationLoading}
                    >
                      {locationLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Navigation className="w-5 h-5" />
                      )}
                    </button>
                    <input
                      type="text"
                      placeholder={activeTab === 'stays' ? 'Where to?' : activeTab === 'experiences' ? 'Find experiences...' : 'Find services...'}
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowLocationSuggestions(e.target.value.length > 0);
                      }}
                      onFocus={() => setShowLocationSuggestions(true)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/50 outline-none text-base font-medium placeholder:font-normal truncate"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="p-2 rounded-xl text-bnb-silver/40 hover:text-bnb-cream hover:bg-white/10 transition-all duration-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Enhanced Date Pickers */}
                <div className="flex items-center gap-3 bg-bnb-glass/20 rounded-2xl px-5 py-4 border border-bnb-silver/20 hover:border-bnb-accent/30 focus-within:border-bnb-accent/50 transition-all duration-300 group">
                  <Calendar className="w-5 h-5 text-bnb-silver/60 group-hover:text-bnb-accent transition-colors" />
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="flex-1 bg-transparent text-bnb-cream outline-none text-base font-medium placeholder:text-bnb-silver/50"
                    placeholder="Check-in"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="flex items-center gap-3 bg-bnb-glass/20 rounded-2xl px-5 py-4 border border-bnb-silver/20 hover:border-bnb-accent/30 focus-within:border-bnb-accent/50 transition-all duration-300 group">
                  <Calendar className="w-5 h-5 text-bnb-silver/60 group-hover:text-bnb-accent transition-colors" />
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="flex-1 bg-transparent text-bnb-cream outline-none text-base font-medium placeholder:text-bnb-silver/50"
                    placeholder="Check-out"
                    min={checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Enhanced Guest Selector */}
                <div className="flex items-center gap-3 bg-bnb-glass/20 rounded-2xl px-5 py-4 border border-bnb-silver/20 hover:border-bnb-accent/30 focus-within:border-bnb-accent/50 transition-all duration-300 group">
                  <Users className="w-5 h-5 text-bnb-silver/60 group-hover:text-bnb-accent transition-colors" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    className="flex-1 bg-transparent text-bnb-cream outline-none text-base font-medium appearance-none cursor-pointer"
                  >
                    {[1,2,3,4,5,6,7,8].map(num => (
                      <option key={num} value={num} className="bg-bnb-dark text-bnb-cream">
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                  <ChevronRight className="w-4 h-4 text-bnb-silver/40 pointer-events-none" />
                </div>
              </div>

              {/* Enhanced Search Button */}
              <Button
                onClick={handleSearch}
                variant="primary"
                size="lg"
                className="w-full h-16 text-base font-bold tracking-wide bg-gradient-to-r from-bnb-accent to-bnb-primary-600 hover:from-bnb-primary-600 hover:to-bnb-accent shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5 transition-all duration-300"
                isLoading={searchLoading}
              >
                <Search className="w-6 h-6 mr-3" />
                {searchLoading ? 'Searching...' : (
                  <span className="flex items-center gap-2">
                    {activeTab === 'stays' ? 'Find Stays' : activeTab === 'experiences' ? 'Discover Experiences' : 'Find Services'}
                  </span>
                )}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Enhanced Location Suggestions Dropdown - 2026 Design */}
      <AnimatePresence key="location-suggestions">
        {showLocationSuggestions && (
          <motion.div 
            key="location-suggestions-dropdown"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="max-w-6xl mx-auto mt-2 px-4 relative z-30"
          >
            <div className="glass-card-premium border border-white/10 shadow-2xl p-10 backdrop-blur-xl">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="mb-10 pb-8 border-b border-white/10">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-bnb-accent/20 to-bnb-primary-500/10 rounded-xl flex items-center justify-center">
                        <Clock className="w-4 h-4 text-bnb-accent" />
                      </div>
                      <h4 className="text-sm font-bold text-bnb-cream uppercase tracking-wider">Recent Searches</h4>
                    </div>
                    <button
                      onClick={() => {
                        setRecentSearches([]);
                        localStorage.removeItem('bnb-recent-searches');
                      }}
                      className="text-xs text-bnb-silver/40 hover:text-bnb-accent transition-colors duration-300 font-medium"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recentSearches.slice(0, 6).map((search) => (
                      <motion.button
                        key={`${search.location}-${search.timestamp}`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: recentSearches.indexOf(search) * 0.1 }}
                        onClick={() => handleLocationSelect(search.location)}
                        className="text-left p-5 rounded-2xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-accent/30 group hover:shadow-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-bnb-accent/10 to-bnb-primary-500/5 rounded-xl flex items-center justify-center group-hover:from-bnb-accent/20 group-hover:to-bnb-primary-500/10 transition-all duration-300">
                            <Clock className="w-5 h-5 text-bnb-accent" />
                          </div>
                          <div className="flex-1">
                            <p className="text-bnb-cream font-medium mb-1">{search.location}</p>
                            <p className="text-bnb-silver/40 text-xs">{search.dates}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-bnb-silver/20 group-hover:text-bnb-accent transition-colors" />
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Destinations */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500/20 to-emerald-500/10 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <h4 className="text-sm font-bold text-bnb-cream uppercase tracking-wider">Trending Destinations</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {worldwideLocations.filter(loc => loc.type === 'seaside' || loc.type === 'urban').slice(0, 8).map((location, index) => (
                    <motion.button
                      key={location.name}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleLocationSelect(location.name)}
                      className="text-left p-4 rounded-2xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-accent/30 group hover:shadow-lg"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-purple-500/5 rounded-xl flex items-center justify-center group-hover:from-blue-500/20 group-hover:to-purple-500/10 transition-all duration-300">
                          {location.type === 'seaside' && '🏖️'}
                          {location.type === 'urban' && '🏙️'}
                          {location.type === 'nature' && '🏔️'}
                          {location.type === 'hidden' && '✨'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-bnb-cream font-medium text-sm mb-1 truncate">{location.name}</p>
                          <p className="text-bnb-silver/40 text-xs line-clamp-2">{location.reason}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Popular Categories */}
              <div>
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 bg-gradient-to-br from-bnb-accent/20 to-bnb-primary-500/10 rounded-xl flex items-center justify-center">
                    <Compass className="w-4 h-4 text-purple-400" />
                  </div>
                  <h4 className="text-sm font-bold text-bnb-cream uppercase tracking-wider">Popular Categories</h4>
                </div>
                <div className="flex flex-wrap gap-3">
                  {popularCategories.map((category, index) => (
                    <motion.button
                      key={category.name}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => {
                        setSearchQuery(category.name);
                        setShowLocationSuggestions(false);
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 bg-bnb-glass/20 hover:bg-bnb-accent/10 border border-bnb-silver/20 hover:border-bnb-accent/30 rounded-xl transition-all duration-300 group"
                    >
                      <span className="text-lg">{category.icon}</span>
                      <span className="text-bnb-cream text-sm font-medium group-hover:text-bnb-accent transition-colors">{category.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

              {showLocationSuggestions && (
              <div key="suggested-destinations">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 bg-gradient-to-br from-bnb-accent/20 to-bnb-primary-500/10 rounded-xl flex items-center justify-center">
                    <Compass className="w-4 h-4 text-purple-400" />
                  </div>
                  <h4 className="text-sm font-bold text-bnb-cream uppercase tracking-wider">Suggested Destinations</h4>
                </div>
                
                {/* Near me option */}
                {locationPermission !== 'denied' && (
                  <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    onClick={() => {
                      setSearchQuery('Near me');
                      setShowLocationSuggestions(false);
                    }}
                    className="w-full text-left p-4 rounded-xl hover:bg-bnb-glass/20 transition-all duration-300 mb-6 border border-bnb-accent/30 bg-bnb-accent/5 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-bnb-accent/20 rounded-xl flex items-center justify-center group-hover:bg-bnb-accent/30 transition-colors">
                        <Navigation className="w-6 h-6 text-bnb-accent" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">Find what&apos;s around you</p>
                        <p className="text-xs text-bnb-silver/60">Nearby locations based on your GPS</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-bnb-silver/40 group-hover:text-bnb-accent transition-colors" />
                    </div>
                  </motion.button>
                )}

                {/* Worldwide Locations Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {worldwideLocations.slice(0, 15).map((location, index) => (
                    <motion.button
                      key={location.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      onClick={() => handleLocationSelect(location.name)}
                      className="text-left p-4 rounded-xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-silver/30 group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors">{location.name}</p>
                          <p className="text-xs text-bnb-silver/60 mt-1">{location.reason}</p>
                        </div>
                        <div className="ml-3">
                          {location.type === 'nearby' && (
                            <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                              <MapPin className="w-4 h-4 text-green-400" />
                            </div>
                          )}
                          {location.type === 'recent' && (
                            <div className="w-8 h-8 bg-bnb-accent/20 rounded-lg flex items-center justify-center">
                              <Clock className="w-4 h-4 text-bnb-accent" />
                            </div>
                          )}
                          {location.type === 'seaside' && (
                            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🏖️</span>
                            </div>
                          )}
                          {location.type === 'nature' && (
                            <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🌿</span>
                            </div>
                          )}
                          {location.type === 'urban' && (
                            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🏙️</span>
                            </div>
                          )}
                          {location.type === 'sights' && (
                            <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🏛️</span>
                            </div>
                          )}
                          {location.type === 'lakes' && (
                            <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🏞️</span>
                            </div>
                          )}
                          {location.type === 'hidden' && (
                            <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                              <span className="text-sm">💎</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
              )}
      </AnimatePresence>

      {/* Advanced Filter Panel */}
      <AnimatePresence key="advanced-filters">
        {showAdvancedFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-bnb-dark/95 backdrop-blur-xl border-b border-bnb-silver/10 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-6 py-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-bnb-cream flex items-center gap-2">
                  <Filter className="w-5 h-5 text-bnb-accent" />
                  Advanced Filters
                </h3>
                <button
                  onClick={() => setShowAdvancedFilters(false)}
                  className="text-bnb-silver/60 hover:text-bnb-cream transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-bnb-cream mb-3">Price Range</label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-bnb-silver/60">${priceRange[0]}</span>
                      <input
                        type="range"
                        min="0"
                        max="500"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
                        className="flex-1 accent-bnb-accent"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-bnb-silver/60">${priceRange[1]}</span>
                      <input
                        type="range"
                        min="0"
                        max="500"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                        className="flex-1 accent-bnb-accent"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Popular Amenities */}
                <div>
                  <label className="block text-sm font-medium text-bnb-cream mb-3">Popular Amenities</label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {comprehensiveAmenities.slice(0, 6).map((amenity) => (
                      <label key={amenity.name} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedAmenities.includes(amenity.name)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedAmenities([...selectedAmenities, amenity.name]);
                            } else {
                              setSelectedAmenities(selectedAmenities.filter(a => a !== amenity.name));
                            }
                          }}
                          className="rounded border-bnb-silver/30 bg-bnb-dark text-bnb-accent focus:ring-bnb-accent focus:ring-offset-bnb-dark"
                        />
                        <div className="flex items-center gap-2 flex-1">
                          {amenity.icon}
                          <span className="text-sm text-bnb-cream">{amenity.name}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Property Type */}
                <div>
                  <label className="block text-sm font-medium text-bnb-cream mb-3">Property Type</label>
                  <div className="space-y-2">
                    {['Entire Place', 'Private Room', 'Shared Room', 'Unique Stay'].map((type) => (
                      <label key={type} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="propertyType"
                          value={type}
                          className="border-bnb-silver/30 bg-bnb-dark text-bnb-accent focus:ring-bnb-accent focus:ring-offset-bnb-dark"
                        />
                        <span className="text-sm text-bnb-cream">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-bnb-silver/10">
                <button
                  onClick={() => {
                    setPriceRange([0, 500]);
                    setSelectedAmenities([]);
                  }}
                  className="text-sm text-bnb-silver/60 hover:text-bnb-cream transition-colors"
                >
                  Clear all filters
                </button>
                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={() => {
                    setShowAdvancedFilters(false);
                    fetchPopularStays();
                  }}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Tab Navigation */}
      <section className="sticky top-0 z-20 bg-bnb-dark/95 backdrop-blur-xl border-b border-bnb-silver/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-2 md:gap-8">
            {[
              { id: 'stays', icon: Home, label: t('explore.tab_stays') },
              { id: 'experiences', icon: Compass, label: 'Experiences' },
              { id: 'services', icon: Briefcase, label: t('explore.tab_services') }
            ].map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className="relative group"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2 px-6 py-4">
                  <tab.icon className={clsx(
                    'w-4 h-4 transition-colors',
                    activeTab === tab.id ? 'text-bnb-accent' : 'text-bnb-silver/60 group-hover:text-bnb-silver/80'
                  )} />
                  <span className={clsx(
                    'font-bold text-sm uppercase tracking-wider transition-colors',
                    activeTab === tab.id ? 'text-bnb-accent' : 'text-bnb-silver/60 group-hover:text-bnb-silver/80'
                  )}>
                    {tab.label}
                  </span>
                </div>
                
                {/* Animated underline */}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-bnb-accent"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                
                {/* Hover effect */}
                <div className={clsx(
                  'absolute bottom-0 left-0 right-0 h-0.5 bg-bnb-accent/30 transition-opacity duration-300',
                  activeTab === tab.id ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'
                )} />
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Stays Section - Only for Stays Tab */}
      {activeTab === 'stays' && (
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-bnb-cream">Popular Stays</h2>
              <div className="flex items-center gap-2 px-3 py-1 bg-bnb-accent/10 rounded-full">
                <Sparkles className="w-4 h-4 text-bnb-accent" />
                <span className="text-xs font-bold text-bnb-accent uppercase tracking-wider">Trending</span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Link
                href="/rooms?sort=popularity"
                className="inline-flex items-center gap-2 text-bnb-accent hover:text-bnb-cream font-bold transition-colors group"
              >
                View all stays
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>

          <div className={clsx(
            'gap-6 transition-all duration-500',
            viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'flex flex-col space-y-4'
          )}>
            {popularStays.length > 0 ? popularStays.slice(0, viewMode === 'grid' ? 8 : 4).map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={clsx(
                  'group',
                  viewMode === 'grid' ? 'block' : 'flex gap-6'
                )}
              >
                <Link 
                  href={`/rooms/${item.id}`}
                  className={clsx(
                    'glass-card-premium overflow-hidden transition-all duration-500 hover:scale-[1.02] relative',
                    viewMode === 'grid' ? 'block h-full' : 'flex-1 h-48 rounded-2xl'
                  )}
                >
                  {/* Spotlight Badge */}
                  {item.is_spotlight && (
                    <div className="absolute top-0 left-0 right-0 z-20 h-1 bg-gradient-to-r from-transparent via-bnb-accent to-transparent animate-pulse" />
                  )}
                  
                  <div className={clsx(
                    'relative overflow-hidden',
                    viewMode === 'grid' ? 'h-64' : 'h-full'
                  )}>
                    <Image
                      src={item.image_url || '/placeholder.jpg'}
                      alt={item.title || `${item.type || 'Property'} image`}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/90 via-transparent to-transparent" />
                    
                    {/* Floating Action Buttons */}
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="w-10 h-10 bg-bnb-dark/80 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center hover:bg-bnb-accent transition-colors">
                        <Heart className="w-4 h-4 text-bnb-cream" />
                      </button>
                      {item.is_spotlight && (
                        <div className="flex items-center gap-1.5 bg-bnb-accent px-3 py-1.5 rounded-full shadow-lg border border-bnb-silver/20">
                          <Zap className="w-3 h-3 fill-white text-white" />
                          <span className="text-[9px] font-black text-white uppercase tracking-widest">Spotlight</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Price Badge */}
                    <div className="absolute bottom-4 left-4">
                      <div className="px-4 py-2 bg-black/60 backdrop-blur-sm rounded-xl border border-white/10">
                        <p className="text-bnb-cream font-bold text-sm">From ${item.price}/night</p>
                      </div>
                    </div>
                  </div>
                  
                  {viewMode === 'grid' && (
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-bnb-cream mb-3 line-clamp-2 group-hover:text-bnb-accent transition-colors">
                        {item.title}
                      </h3>
                      
                      <div className="flex items-center justify-between mb-4">
                        {item.rating && (
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                            <span className="text-sm font-medium text-bnb-cream">{Number(item.rating || 0).toFixed(1)}</span>
                            {item.reviews_count && (
                              <span className="text-xs text-bnb-silver/60">({item.reviews_count} reviews)</span>
                            )}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-1 text-bnb-silver/60">
                          <Users className="w-3 h-3" />
                          <span className="text-xs">{item.capacity || 2} guests</span>
                        </div>
                      </div>
                      
                      {/* Experience Tags */}
                      {item.experience_tags && item.experience_tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {item.experience_tags.slice(0, 2).map(tag => (
                            <span key={tag} className="text-[10px] bg-bnb-glass/20 border border-bnb-silver/20 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
                              {tag.replace('-', ' ')}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <Button variant="ghost" size="sm" className="flex-1 border border-white/10">
                          Details
                        </Button>
                        <Button size="sm" className="flex-1">
                          Book
                        </Button>
                      </div>
                    </div>
                  )}
                </Link>
                
                {viewMode === 'list' && (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-bnb-cream mb-2 line-clamp-2 group-hover:text-bnb-accent transition-colors">
                        {item.title}
                      </h3>
                      
                      <div className="flex items-center gap-4 mb-3">
                        {item.rating && (
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                            <span className="text-sm font-medium text-bnb-cream">{Number(item.rating || 0).toFixed(1)}</span>
                            {item.reviews_count && (
                              <span className="text-xs text-bnb-silver/60">({item.reviews_count} reviews)</span>
                            )}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-1 text-bnb-silver/60">
                          <Users className="w-3 h-3" />
                          <span className="text-xs">{item.capacity || 2} guests</span>
                        </div>
                      </div>
                      
                      {/* Experience Tags */}
                      {item.experience_tags && item.experience_tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {item.experience_tags.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[10px] bg-bnb-glass/20 border border-bnb-silver/20 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
                              {tag.replace('-', ' ')}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-bnb-cream">${item.price}<span className="text-sm font-normal text-bnb-silver/60">/night</span></p>
                      </div>
                      
                      <div className="flex gap-3">
                        <Button variant="ghost" size="sm" className="border border-white/10">
                          Details
                        </Button>
                        <Button size="sm">
                          Book
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )) : (
              // Loading Skeletons
              <>
                {Array.from({ length: viewMode === 'grid' ? 8 : 4 }).map((_, index) => (
                  <div key={`skeleton-${viewMode}-${index}`} className={clsx(
                    'animate-pulse',
                    viewMode === 'grid' ? 'block' : 'flex gap-6'
                  )}>
                    <div className={clsx(
                      'bg-bnb-silver/10 rounded-2xl',
                      viewMode === 'grid' ? 'h-64 mb-4' : 'h-48 w-64'
                    )} />
                    {viewMode === 'grid' && (
                      <div className="space-y-3">
                        <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                        <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                        <div className="bg-bnb-silver/10 h-4 rounded w-1/4" />
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </section>
      )}

      {/* Popular Experiences Section - Only for Experiences Tab */}
      {activeTab === 'experiences' && (
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-bnb-cream">Popular Experiences</h2>
            <Link
              href="/experiences?sort=popularity"
              className="text-bnb-accent hover:text-bnb-cream font-bold transition-colors"
            >
              View more experiences
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularExperiences.length > 0 ? popularExperiences.slice(0, 8).map((item) => (
              <Link 
                key={item.id}
                href={`/experiences/${item.id}`}
                className="group block"
              >
                <div className="glass-panel rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300">
                  <div className="relative h-[200px] overflow-hidden">
                    <Image
                      src={item.image_url || '/placeholder.jpg'}
                      alt={item.title || `${item.type || 'Experience'} image`}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
                    
                    <div className="absolute top-3 left-3">
                      <div className="px-2 py-1 bg-bnb-accent text-bnb-cream text-xs font-bold rounded-full">
                        Experience
                      </div>
                    </div>
                    
                    <div className="absolute bottom-3 right-3">
                      <div className="px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg">
                        <p className="text-bnb-cream font-bold text-sm">From ${item.price}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-bnb-cream mb-2 line-clamp-2">{item.title}</h3>
                    {item.rating && (
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                        <span className="text-sm font-medium text-bnb-cream">{Number(item.rating || 0).toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )) : (
              <>
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={`experience-skeleton-${index}`} className="animate-pulse">
                    <div className="bg-bnb-silver/10 rounded-2xl h-[200px] mb-4" />
                    <div className="space-y-2">
                      <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                      <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </section>
      )}

      {/* Comprehensive Amenities Section - Only for Stays Tab */}
      {activeTab === 'stays' && (
        <section className="py-16 px-6 bg-bnb-silver/5">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-bnb-cream mb-4 text-center">What this place offers</h2>
            <p className="text-bnb-silver/70 text-center mb-12 max-w-3xl mx-auto">
              Browse stays with specific amenities to find your perfect accommodation
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {comprehensiveAmenities.map((amenity, index) => (
                <Link
                  key={amenity.name}
                  href={`/rooms?amenity=${encodeURIComponent(amenity.name)}`}
                  className="group p-4 rounded-2xl border border-bnb-silver/20 bg-bnb-silver/5 hover:border-bnb-accent hover:bg-bnb-accent/10 transition-all"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="p-3 rounded-xl bg-bnb-accent/10 text-bnb-accent mb-3 group-hover:scale-110 transition-transform">
                      {amenity.icon}
                    </div>
                    <p className="text-sm font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors">
                      {amenity.name}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            
            <div className="text-center mt-12">
              <Link
                href="/amenities"
                className="inline-flex items-center text-bnb-accent hover:text-bnb-cream font-bold transition-colors"
              >
                View all amenities
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-bnb-cream mb-8 text-center">
          {activeTab === 'stays' ? t('explore.categories_title_stays') : t('explore.categories_title_services')}
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
          {(activeTab === 'services' ? popularCategories : categories.slice(0, 6)).map((category, index) => (
            <Link
              key={activeTab === 'services' ? `service-${category.name}` : `amenity-${category.name}`}
              href={activeTab === 'services' 
                ? `/services?category=${encodeURIComponent(category.name)}` 
                : `/rooms?amenity=${encodeURIComponent(category.name)}`
              }
              className={`group block p-6 rounded-2xl border transition-all hover:scale-105 ${
                selectedCategory === (activeTab === 'services' ? category.name : category.name)
                  ? 'border-bnb-accent bg-bnb-accent/10 shadow-lg shadow-bnb-accent/20'
                  : 'border-bnb-silver/20 bg-bnb-silver/5 hover:border-bnb-silver/40 hover:bg-bnb-silver/10'
              }`}
            >
              <div className={`text-3xl mb-3 transition-transform group-hover:scale-110 ${
                activeTab === 'services' 
                  ? `${(category as any).color} p-3 rounded-xl shadow-lg` 
                  : 'bg-bnb-accent text-white p-3 rounded-xl shadow-lg'
              }`}>
                {activeTab === 'services' ? (category as any).icon : '🏠'}
              </div>
              <p className="text-sm font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors">
                {activeTab === 'services' ? category.name : category.name}
              </p>
              {activeTab === 'services' && (
                <p className="text-xs text-bnb-silver/60 mt-1">
                  {(category as any).description || 'Professional service'}
                </p>
              )}
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link
            href={activeTab === 'services' ? '/services' : '/rooms'}
            className="inline-flex items-center text-bnb-accent hover:text-bnb-cream font-bold transition-colors"
          >
            {t('explore.view_all_categories')}
            <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </section>

      {/* Featured Stays with Highest Ratings - Only for Stays Tab */}
      {activeTab === 'stays' && (
        <section className="py-16 px-6 bg-bnb-silver/5">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-bnb-cream">Featured Stays with Highest Ratings</h2>
              <Link
                href="/rooms?sort=rating&min_rating=4.5"
                className="text-bnb-accent hover:text-bnb-cream font-bold transition-colors"
              >
                View all featured stays
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredStays.length > 0 ? featuredStays.map((item) => (
                <Link 
                  key={item.id}
                  href={`/rooms/${item.id}`}
                  className="group block"
                >
                  <div className="glass-panel rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300">
                    <div className="relative h-[250px] overflow-hidden">
                      <Image
                        src={item.image_url || '/placeholder.jpg'}
                        alt={item.title || `${item.type || 'Property'} image`}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
                      
                      {/* Trust Badges */}
                      <div className="absolute top-3 left-3 flex gap-2">
                        {item.rating && item.rating >= 4.8 && (
                          <div className="px-2 py-1 bg-bnb-accent text-bnb-cream text-xs font-bold rounded-full flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            Top Rated
                          </div>
                        )}
                        {item.rating && item.rating >= 4.5 && (
                          <div className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {Number(item.rating || 0).toFixed(1)}+
                          </div>
                        )}
                      </div>

                      {/* Price */}
                      <div className="absolute bottom-3 right-3">
                        <div className="px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg">
                          <p className="text-bnb-cream font-bold text-sm">From ${item.price}/night</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-bnb-cream mb-1 line-clamp-2">{item.title}</h3>
                          <div className="flex items-center gap-3 text-sm text-bnb-silver/60">
                            {item.location && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span>{item.location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button className="p-2 text-bnb-silver/60 hover:text-bnb-accent transition-colors">
                          <Heart className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Rating */}
                      {item.rating && (
                        <div className="flex items-center gap-2">
                          <div className="flex items-center">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(Number(item.rating || 0))
                                    ? 'fill-bnb-accent text-bnb-accent'
                                    : 'text-bnb-silver/30'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-medium text-bnb-cream ml-1">
                            {Number(item.rating || 0).toFixed(1)} ({item.reviews_count || 0} reviews)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              )) : (
                <>
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div key={`featured-stay-skeleton-${index}`} className="animate-pulse">
                      <div className="bg-bnb-silver/10 rounded-2xl h-[250px] mb-4" />
                      <div className="space-y-3">
                        <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                        <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                        <div className="bg-bnb-silver/10 h-4 rounded w-1/4" />
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Trust & Safety Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-bnb-cream mb-4">
            {t('explore.trust_title')}
          </h2>
          <p className="text-lg text-bnb-silver/80 max-w-2xl mx-auto">
            {activeTab === 'stays'
              ? t('explore.trust_subtitle_stays')
              : t('explore.trust_subtitle_services')
            }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-bnb-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-xl font-bold text-bnb-cream mb-2">{t('explore.trust_verified_title')}</h3>
            <p className="text-bnb-silver/70">
              {activeTab === 'stays'
                ? t('explore.trust_verified_desc_stays')
                : t('explore.trust_verified_desc_services')
              }
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-bnb-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-xl font-bold text-bnb-cream mb-2">{t('explore.trust_rated_title')}</h3>
            <p className="text-bnb-silver/70">
              {t('explore.trust_rated_desc', { users: activeTab === 'stays' ? 'guests' : 'customers' })}
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-bnb-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-8 h-8 text-bnb-accent" />
            </div>
            <h3 className="text-xl font-bold text-bnb-cream mb-2">{t('explore.trust_pricing_title')}</h3>
            <p className="text-bnb-silver/70">
              {activeTab === 'stays'
                ? t('explore.trust_pricing_desc_stays')
                : t('explore.trust_pricing_desc_services')
              }
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
