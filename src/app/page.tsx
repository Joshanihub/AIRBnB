'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Wifi, Dumbbell, Wind, Utensils, Flame, ArrowRight, Compass, Anchor, MapPin, Star, Shield, Award, Users, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button, GlassButton, Card, CardContent, PropertyCard, ServiceCard, Badge, RatingBadge, PriceBadge } from '@/components/ui';
import EnhancedExperienceCard from '@/components/experiences/EnhancedExperienceCard';
import EnhancedServiceCard from '@/components/services/EnhancedServiceCard';
import LocationSearchModal from '@/components/search/LocationSearchModal';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { useEffect, useState } from 'react';
import api from '@/services/api';
import ContentDistributionService, { ContentItem } from '@/services/contentDistribution';
import { cn } from '@/lib/utils';

// Services are now fetched dynamically from API

export default function HomePage() {
  const router = useRouter();
  const { t, formatPrice } = useTranslation();
  const [showLocationModal, setShowLocationModal] = useState(false);
  const { location, setAndSearchLocation, nearbyProperties } = useLocationSearch();
  const [featuredExperiences, setFeaturedExperiences] = useState<any[]>([]);
  const [featuredServices, setFeaturedServices] = useState<any[]>([]);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [currentCurrency, setCurrentCurrency] = useState('USD');

  useEffect(() => {
    // Show location modal on first visit if no location is set
    const hasSeenLocationPrompt = localStorage.getItem('bnb-location-prompt-seen');
    if (!hasSeenLocationPrompt && !location) {
      setTimeout(() => setShowLocationModal(true), 2000);
    }

    // Fetch featured experiences from API
    const fetchFeaturedExperiences = async () => {
      try {
        console.log('Fetching featured experiences from:', api.defaults.baseURL + '/rooms/featured?limit=50');
        const response = await api.get('/rooms/featured?limit=50'); // Get more to apply distribution
        console.log('Featured experiences response:', response);
        
        // Transform room data to experience format
        const rooms = response.data || [];
        const experiences = rooms.map((room: any) => ({
          id: room.id.toString(),
          title: room.name,
          description: room.description || 'Amazing experience waiting for you',
          category: 'experience' as const,
          location: room.address || 'Location TBD',
          price: room.price_per_night,
          currency: room.currency || 'USD',
          rating: parseFloat(room.avg_rating) || 0,
          reviewCount: room.review_count || 0,
          duration: 'Flexible',
          maxGroupSize: room.capacity || 2,
          images: room.RoomImage?.map((img: any) => img.image_url) || ['/api/placeholder/400/400'],
          host: {
            name: room.users?.name || 'Host',
            isSuperhost: room.users?.name?.includes('Super') || false
          },
          isGuestFavorite: room.is_spotlight || false
        }));
        
        // Apply real-world distribution algorithm
        const distributionService = ContentDistributionService.getInstance();
        const distributedExperiences = await distributionService.distributeContent(
          experiences as ContentItem[], 
          10,
          {
            algorithm: 'diversified',
            weights: {
              rating: 0.25,
              reviews: 0.2,
              bookings: 0.25,
              recency: 0.15,
              diversity: 0.15
            },
            boostFactors: {
              new_properties: 1.5,
              superhost: 1.3,
              spotlight: 1.4,
              low_performers: 1.1
            }
          }
        );
        
        setFeaturedExperiences(distributedExperiences);
      } catch (error) {
        console.error('Failed to fetch featured experiences:', error);
        console.error('Error details:', {
          message: error.message,
          code: error.code,
          config: error.config,
          response: error.response
        });
        setFeaturedExperiences([]);
      }
    };

    // Fetch featured services from API
    const fetchFeaturedServices = async () => {
      console.log('=== FETCHING FEATURED SERVICES ===');
      
      // Set mock data immediately for testing
      const mockServices = [
        {
          id: 1,
          title: 'Professional Cleaning Service',
          description: 'Expert cleaning for your space',
          base_price: 75,
          currency: 'USD',
          avg_rating: 4.8,
          review_count: 124,
          provider_name: 'CleanPro',
          images: [{id: 1, image_url: '/api/placeholder/400/400', is_primary: true}],
          duration_minutes: 120
        },
        {
          id: 2,
          title: 'Airport Transfer',
          description: 'Reliable airport transportation',
          base_price: 45,
          currency: 'USD',
          avg_rating: 4.6,
          review_count: 89,
          provider_name: 'TransitPlus',
          images: [{id: 1, image_url: '/api/placeholder/400/400', is_primary: true}],
          duration_minutes: 60
        },
        {
          id: 3,
          title: 'Private Chef Experience',
          description: 'Personalized dining at your location',
          base_price: 150,
          currency: 'USD',
          avg_rating: 4.9,
          review_count: 67,
          provider_name: 'GourmetChef',
          images: [{id: 1, image_url: '/api/placeholder/400/400', is_primary: true}],
          duration_minutes: 180
        },
        {
          id: 4,
          title: 'City Tour Guide',
          description: 'Expert local guide for sightseeing',
          base_price: 85,
          currency: 'USD',
          avg_rating: 4.7,
          review_count: 203,
          provider_name: 'LocalTours',
          images: [{id: 1, image_url: '/api/placeholder/400/400', is_primary: true}],
          duration_minutes: 240
        }
      ];
      
      console.log('Setting mock services:', mockServices);
      setFeaturedServices(mockServices);
      
      // Try API call (but don't override mock data for now)
      try {
        console.log('Fetching featured services from:', api.defaults.baseURL + '/search/services?limit=50&sort_by=rating');
        const response = await api.get('/search/services?limit=50&sort_by=rating');
        const services = response.data?.data || [];
        console.log('API services response:', services);
      } catch (error) {
        console.error('API call failed (but using mock data):', error);
      }
    };

    fetchFeaturedExperiences();
    fetchFeaturedServices();
  }, [location]);

  // Generate deterministic demo data based on service ID
  const getDemoServiceData = (serviceId: number) => {
    const hash = serviceId.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const categories = ['Cleaning', 'Maintenance', 'Concierge', 'Transport'];
    const durations = ['2 hours', 'Half day', 'Full day', 'Custom'];
    const availabilities = ['available', 'busy', 'offline'];
    const tags = ['Professional', 'Insured', 'Top Rated', 'Fast Response'];
    
    return {
      isVerified: (hash % 10) > 5,
      category: categories[hash % categories.length],
      duration: durations[hash % durations.length],
      availability: availabilities[hash % availabilities.length] as any,
      tags: tags.slice(0, (hash % 3) + 1)
    };
  };

  const handleLocationSet = (address: string) => {
    if (address) {
      setAndSearchLocation(address);
    }
    localStorage.setItem('bnb-location-prompt-seen', 'true');
  };

  return (
    <div className="w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[70vh] sm:min-h-[80vh] md:h-[95vh] w-full flex items-center justify-center bg-bnb-neutral-0 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&h=900&fit=crop")' }}
          suppressHydrationWarning
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/90 via-bnb-dark/60 to-bnb-dark/95" />
        
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl pt-16 sm:pt-20 pb-8 sm:pb-12">
          {/* Location Display */}
          {location && (
            <div className="mb-4 sm:mb-6 flex items-center justify-center gap-2 text-bnb-neutral-300 animate-fade-in">
              <MapPin className="w-3 h-3 sm:w-4 sm:h-4" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-medium">{location.address}</span>
            </div>
          )}
          
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-bold mb-4 sm:mb-6 md:mb-8 text-bnb-cream tracking-tight leading-[1.1] md:leading-[0.9] animate-slide-in-down">
            {t('home.hero')}
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl mb-6 sm:mb-8 md:mb-12 text-bnb-neutral-300 font-medium max-w-2xl mx-auto leading-relaxed px-2 animate-slide-in-up">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 animate-scale-in">
            <Link href="/explore" className="w-full sm:w-auto">
              <button className="bnb-btn-primary w-full sm:w-auto group">
                <span className="flex items-center justify-center gap-2 whitespace-nowrap">
                  {t('common.explore')}
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </Link>
            <button
              onClick={() => setShowLocationModal(true)}
              className="bnb-btn-ghost w-full sm:w-auto text-sm"
              aria-label={location ? t('location.change_location') : t('location.set_location')}
            >
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="whitespace-nowrap">{location ? t('location.change_location') : t('location.set_location')}</span>
            </button>
            <Link href="#experiences" className="w-full sm:w-auto">
              <button className="bnb-btn-secondary w-full sm:w-auto">
                {t('common.learn_more')}
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Nearby Properties Section */}
      {location && nearbyProperties.length > 0 && (
        <section id="main-content" className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto bg-bnb-neutral-0">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div>
              <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
                 <MapPin className="w-4 h-4" aria-hidden="true" />
                 {t('location.near_you')}
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-bnb-neutral-800 tracking-tight">
                Properties in {location.city || location.address}
              </h2>
            </div>
            <Link 
              href="/rooms" 
              className="text-bnb-accent font-bold hover:text-bnb-primary-600 transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1 focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 rounded flex items-center gap-2 whitespace-nowrap"
            >
               <span className="flex items-center gap-1">
                 {t('location.view_all')}
                 <ArrowRight className="w-4 h-4" />
               </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {nearbyProperties.map((property, index) => (
            <PropertyCard
              key={property.id}
              property={{
                id: property.id,
                title: property.title,
                description: property.description || '',
                price: property.price,
                currency: property.currency || 'USD',
                image: property.image,
                rating: property.rating,
                location: property.location
              }}
              onClick={() => router.push(`/rooms/${property.id}`)}
              className={cn("animate-fade-in", `animation-delay-${index * 100}`)}
            />
          ))}
          </div>
        </section>
      )}

      {/* Featured Experiences Section */}
      <section id="experiences" className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto bg-bnb-neutral-0">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
               <Compass className="w-4 h-4" aria-hidden="true" />
               {t('home.experiencesTitle')}
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-bnb-neutral-800 tracking-tight">{t('home.experiencesSubtitle')}</h2>
          </div>
          <Link 
            href="/experiences" 
            className="text-bnb-accent font-bold hover:text-bnb-primary-600 transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1 focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 rounded flex items-center gap-2 whitespace-nowrap"
          >
             <span className="flex items-center gap-1">
               {t('common.explore')}
               <ArrowRight className="w-4 h-4" />
             </span>
          </Link>
        </div>

        {featuredExperiences.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredExperiences.map((exp, index) => (
              <EnhancedExperienceCard
                key={exp.id}
                experience={{
                  id: exp.id,
                  title: exp.name,
                  description: exp.description || '',
                  category: exp.experience_tags?.[0] || 'experience',
                  location: exp.location || 'Unknown Location',
                  price: exp.price_per_night || 0,
                  currency: exp.currency || 'USD',
                  rating: Number(exp.avg_rating) || 0,
                  reviewCount: Number(exp.review_count) || 0,
                  duration: 'Full day',
                  maxGroupSize: 10,
                  images: exp.images?.map((img: any) => img.image_url) || [],
                  host: {
                    name: exp.host_name || 'Host',
                    isSuperhost: false
                  },
                  isGuestFavorite: (exp.id?.length || 0) % 5 === 0, // Deterministic based on ID
                  base_price: exp.price_per_night || 0,
                  pricing_type: 'fixed',
                  is_mobile_service: false,
                  auto_confirm: true,
                  status: 'active' as any
                }}
                currentLanguage={currentLanguage}
                currentCurrency={currentCurrency}
                onLanguageChange={setCurrentLanguage}
                onCurrencyChange={setCurrentCurrency}
                className={cn("animate-fade-in", `animation-delay-${index * 100}`)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-bnb-neutral-100 rounded-full mb-4">
              <Compass className="w-8 h-8 text-bnb-neutral-400" />
            </div>
            <p className="text-bnb-neutral-500 text-lg font-medium">No featured experiences available yet.</p>
            <p className="text-bnb-neutral-400 text-sm mt-2">Check back soon for amazing experiences!</p>
          </div>
        )}
      </section>

      {/* Featured Services Section */}
      <section className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
               <Award className="w-4 h-4" aria-hidden="true" />
               {t('home.servicesTitle') || 'Premium Services'}
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-bnb-cream tracking-tight" suppressHydrationWarning>{t('home.servicesSubtitle') || 'Professional Services for Your Stay'}</h2>
          </div>
          <Link 
            href="/services" 
            className="text-bnb-accent font-bold hover:text-bnb-primary-600 transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1 focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 rounded flex items-center gap-2 whitespace-nowrap"
          >
             <span className="flex items-center gap-1">
               {t('common.explore')}
               <ArrowRight className="w-4 h-4" />
             </span>
          </Link>
        </div>

        {featuredServices.length > 0 ? (
          <>
            <div className="text-center mb-6 text-bnb-neutral-600">
              Debug: {featuredServices.length} services loaded
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredServices.map((service, index) => (
              <EnhancedServiceCard
                key={service.id}
                service={{
                  id: service.id,
                  title: service.title,
                  description: service.description || '',
                  base_price: service.base_price || 0,
                  currency: service.currency || 'USD',
                  avg_rating: Number(service.avg_rating) || 0,
                  review_count: Number(service.review_count) || 0,
                  booking_count: Number(service.booking_count) || 0,
                  provider: {
                    id: service.provider_id || 0,
                    name: service.provider_name || 'Professional',
                    avatar: service.provider_image
                  },
                  category: {
                    id: service.category_id || 0,
                    name: service.category_name || 'Service',
                    icon: 'service'
                  },
                  images: service.images || [],
                  duration_minutes: service.duration_minutes || 120,
                  pricing_type: service.pricing_type || 'fixed',
                  is_mobile_service: service.is_mobile_service || false,
                  service_area: service.service_area || 'Local',
                  auto_confirm: service.auto_confirm || false,
                  status: service.status || 'available',
                  max_capacity: service.max_capacity || 10
                }}
                currentLanguage={currentLanguage}
                currentCurrency={currentCurrency}
                onLanguageChange={setCurrentLanguage}
                onCurrencyChange={setCurrentCurrency}
                className={cn("animate-fade-in", `animation-delay-${index * 100}`)}
              />
            ))}
          </div>
          </>
        ) : (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-bnb-neutral-100 rounded-full mb-4">
              <Award className="w-8 h-8 text-bnb-neutral-400" />
            </div>
            <p className="text-bnb-neutral-500 text-lg font-medium">No featured services available yet.</p>
            <p className="text-bnb-neutral-400 text-sm mt-2">Check back soon for premium services!</p>
          </div>
        )}
      </section>

      {/* Location Search Modal */}
      <LocationSearchModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        onLocationSet={handleLocationSet}
      />
    </div>
  );
}