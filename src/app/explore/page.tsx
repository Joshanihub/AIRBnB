'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, Filter, Home, Briefcase, Compass, Star, Clock, DollarSign, ChevronRight, Heart, Shield, Award, Wifi, Car, Dumbbell, Utensils, Waves, Mountain, Trees, Building, Camera } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import Link from 'next/link';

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
  type: 'stay' | 'service';
  category?: string;
  provider_name?: string;
}

export default function ExplorePage() {
  const { t } = useTranslation();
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

  useEffect(() => {
    fetchCategories();
    fetchFeaturedItems();
    if (activeTab === 'stays') {
      fetchPopularStays();
      fetchFeaturedStays();
    } else if (activeTab === 'experiences') {
      fetchPopularExperiences();
    }
  }, [activeTab]);

  const fetchCategories = async () => {
    try {
      const endpoint = activeTab === 'services' ? '/search/categories' : '/amenities';
      const response = await api.get(endpoint);
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchFeaturedItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('type', activeTab === 'services' ? 'experience' : activeTab === 'experiences' ? 'experience' : 'stay');
      params.append('limit', '6');
      
      if (userLocation) {
        params.append('latitude', userLocation.lat.toString());
        params.append('longitude', userLocation.lng.toString());
      }
      
      const response = await api.get(`/ranking/featured?${params.toString()}`);
      
      const items = Array.isArray(response.data.items) ? response.data.items.map((item: any) => ({
        ...item,
        type: activeTab === 'services' ? 'service' : 'stay',
        price: activeTab === 'services' ? item.base_price : item.price_per_night,
        rating: activeTab === 'services' ? item.avg_rating : item.avg_rating,
        image_url: activeTab === 'services'
          ? item.images?.[0]?.image_url
          : item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) : [];

      setFeaturedItems(items);
    } catch (error) {
      console.error('Failed to fetch featured items:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPopularStays = async () => {
    try {
      const params = new URLSearchParams();
      params.append('type', 'stay');
      params.append('limit', '8');
      params.append('sort', 'popularity');
      
      if (userLocation) {
        params.append('latitude', userLocation.lat.toString());
        params.append('longitude', userLocation.lng.toString());
      }
      
      const response = await api.get(`/ranking/popular?${params.toString()}`);
      const items = Array.isArray(response.data.items) ? response.data.items.map((item: any) => ({
        ...item,
        type: 'stay',
        price: item.price_per_night,
        rating: item.avg_rating,
        image_url: item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) : [];
      
      setPopularStays(items);
    } catch (error) {
      console.error('Failed to fetch popular stays:', error);
    }
  };

  const fetchPopularExperiences = async () => {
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
        rating: item.avg_rating,
        image_url: item.images?.[0]?.image_url
      })) : [];
      
      setPopularExperiences(items);
    } catch (error) {
      console.error('Failed to fetch popular experiences:', error);
    }
  };

  const fetchFeaturedStays = async () => {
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
        rating: item.avg_rating,
        image_url: item.RoomImage?.[0]?.image_url || item.images?.[0]?.image_url
      })) : [];
      
      setFeaturedStays(items);
    } catch (error) {
      console.error('Failed to fetch featured stays:', error);
    }
  };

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
    window.location.href = `${route}?${params.toString()}`;
  };

  const popularCategories = [
    { name: 'Cleaning', icon: '🧹', color: 'bg-blue-500' },
    { name: 'Private Chef', icon: '👨‍🍳', color: 'bg-orange-500' },
    { name: 'Tour Guide', icon: '🗺', color: 'bg-green-500' },
    { name: 'Airport Pickup', icon: '🚗', color: 'bg-purple-500' },
    { name: 'Babysitting', icon: '👶', color: 'bg-pink-500' },
    { name: 'Personal Training', icon: '💪', color: 'bg-red-500' }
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
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: 'url("https://images.unsplash.com/photo-1566011140675-3ca5d6b4b5f0")',
            backgroundPosition: 'center 30%'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/50 via-bnb-dark/70 to-bnb-dark" />
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-bnb-cream mb-6 tracking-tight">
            {t('explore.hero_title', { type: activeTab === 'stays' ? t('common.stays') : activeTab === 'experiences' ? 'Experiences' : t('explore.tab_services') })}
          </h1>
          <p className="text-xl text-bnb-silver/80 mb-8 max-w-2xl mx-auto">
            {activeTab === 'stays'
              ? t('explore.hero_subtitle_stays')
              : activeTab === 'experiences'
              ? 'Discover amazing experiences hosted by local experts'
              : t('explore.hero_subtitle_services')
            }
          </p>
          
          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="glass-panel rounded-2xl p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                {/* Location Input */}
                <div className="relative">
                  <div className="flex items-center gap-2 bg-bnb-silver/10 rounded-lg px-3 py-2">
                    <button
                      onClick={handleLocationClick}
                      className={`p-1 rounded transition-colors ${
                        locationPermission === 'granted' 
                          ? 'text-green-500 hover:text-green-400' 
                          : 'text-bnb-silver/60 hover:text-bnb-accent'
                      }`}
                      disabled={locationLoading}
                    >
                      {locationLoading ? (
                        <div className="w-4 h-4 border-2 border-bnb-accent border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <MapPin className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      type="text"
                      placeholder={activeTab === 'stays' ? t('explore.search_placeholder_stays') : activeTab === 'experiences' ? 'Search experiences...' : t('explore.search_placeholder_services')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/60 outline-none text-sm"
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                  {locationPermission === 'granted' && (
                    <div className="text-xs text-green-500 mt-1 px-3">Location enabled</div>
                  )}
                </div>

                {/* Check-in Date */}
                <div className="flex items-center gap-2 bg-bnb-silver/10 rounded-lg px-3 py-2">
                  <Calendar className="w-4 h-4 text-bnb-silver/60" />
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/60 outline-none text-sm"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Check-out Date */}
                <div className="flex items-center gap-2 bg-bnb-silver/10 rounded-lg px-3 py-2">
                  <Calendar className="w-4 h-4 text-bnb-silver/60" />
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/60 outline-none text-sm"
                    min={checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Guests */}
                <div className="flex items-center gap-2 bg-bnb-silver/10 rounded-lg px-3 py-2">
                  <Users className="w-4 h-4 text-bnb-silver/60" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    className="flex-1 bg-transparent text-bnb-cream outline-none text-sm"
                  >
                    {[1,2,3,4,5,6,7,8].map(num => (
                      <option key={num} value={num} className="bg-bnb-dark">
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search Button */}
              <Button
                onClick={handleSearch}
                variant="primary"
                size="lg"
                className="w-full"
              >
                <Search className="w-5 h-5 mr-2" />
                {t('explore.search_button')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tab Navigation */}
      <section className="sticky top-0 z-20 bg-bnb-dark/95 backdrop-blur-md border-b border-bnb-silver/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-8">
            <button
              onClick={() => setActiveTab('stays')}
              className={`py-4 px-6 font-bold text-sm uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'stays'
                  ? 'text-bnb-accent border-bnb-accent'
                  : 'text-bnb-silver/60 border-transparent hover:text-bnb-silver/80'
              }`}
            >
              <Home className="w-4 h-4 mr-2" />
              {t('explore.tab_stays')}
            </button>
            <button
              onClick={() => setActiveTab('experiences')}
              className={`py-4 px-6 font-bold text-sm uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'experiences'
                  ? 'text-bnb-accent border-bnb-accent'
                  : 'text-bnb-silver/60 border-transparent hover:text-bnb-silver/80'
              }`}
            >
              <Compass className="w-4 h-4 mr-2" />
              Experiences
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`py-4 px-6 font-bold text-sm uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'services'
                  ? 'text-bnb-accent border-bnb-accent'
                  : 'text-bnb-silver/60 border-transparent hover:text-bnb-silver/80'
              }`}
            >
              <Briefcase className="w-4 h-4 mr-2" />
              {t('explore.tab_services')}
            </button>
          </div>
        </div>
      </section>

      {/* Popular Stays Section - Only for Stays Tab */}
      {activeTab === 'stays' && (
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-bnb-cream">Popular Stays</h2>
            <Link
              href="/rooms?sort=popularity"
              className="text-bnb-accent hover:text-bnb-cream font-bold transition-colors"
            >
              View all stays
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularStays.length > 0 ? popularStays.slice(0, 8).map((item) => (
              <Link 
                key={item.id}
                href={`/rooms/${item.id}`}
                className="group block"
              >
                <div className="glass-panel rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300">
                  <div className="relative h-[200px] overflow-hidden">
                    <img
                      src={item.image_url || '/placeholder.jpg'}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
                    
                    <div className="absolute bottom-3 right-3">
                      <div className="px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg">
                        <p className="text-bnb-cream font-bold text-sm">From ${item.price}/night</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-bnb-cream mb-2 line-clamp-2">{item.title}</h3>
                    {item.rating && (
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                        <span className="text-sm font-medium text-bnb-cream">{item.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )) : (
              [...Array(8)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-bnb-silver/10 rounded-2xl h-[200px] mb-4" />
                  <div className="space-y-2">
                    <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                    <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                  </div>
                </div>
              ))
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
                    <img
                      src={item.image_url || '/placeholder.jpg'}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
                    
                    <div className="absolute top-3 left-3">
                      <div className="px-2 py-1 bg-bnb-accent text-white text-xs font-bold rounded-full">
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
                        <span className="text-sm font-medium text-bnb-cream">{item.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )) : (
              [...Array(8)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-bnb-silver/10 rounded-2xl h-[200px] mb-4" />
                  <div className="space-y-2">
                    <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                    <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                  </div>
                </div>
              ))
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
                href="/rooms"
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
              key={activeTab === 'services' ? category.name : category.name}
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
                      <img
                        src={item.image_url || '/placeholder.jpg'}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
                      
                      {/* Trust Badges */}
                      <div className="absolute top-3 left-3 flex gap-2">
                        {item.rating && item.rating >= 4.8 && (
                          <div className="px-2 py-1 bg-bnb-accent text-white text-xs font-bold rounded-full flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            Top Rated
                          </div>
                        )}
                        {item.rating && item.rating >= 4.5 && (
                          <div className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {item.rating.toFixed(1)}+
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
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(item.rating!)
                                    ? 'fill-bnb-accent text-bnb-accent'
                                    : 'text-bnb-silver/30'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-medium text-bnb-cream ml-1">
                            {item.rating.toFixed(1)} ({Math.floor(Math.random() * 50) + 10} reviews)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              )) : (
                [...Array(6)].map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="bg-bnb-silver/10 rounded-2xl h-[250px] mb-4" />
                    <div className="space-y-3">
                      <div className="bg-bnb-silver/10 h-4 rounded w-3/4" />
                      <div className="bg-bnb-silver/10 h-4 rounded w-1/2" />
                      <div className="bg-bnb-silver/10 h-4 rounded w-1/4" />
                    </div>
                  </div>
                ))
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
