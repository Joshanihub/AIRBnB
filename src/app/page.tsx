'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Wifi, Dumbbell, Wind, Utensils, Flame, ArrowRight, Compass, Anchor, MapPin, Star, Shield, Award, Users, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button, GlassButton, Card, CardContent, PropertyCard, ServiceCard, Badge, RatingBadge, PriceBadge } from '@/components/ui';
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
        const experiences = response.data || [];
        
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
      try {
        const response = await api.get('/search/services?limit=50&sort_by=rating');
        const services = response.data?.data || [];
        
        // Apply fair rotation algorithm for services
        const distributionService = ContentDistributionService.getInstance();
        const distributedServices = await distributionService.distributeWithFairRotation(
          services as ContentItem[], 
          10,
          {
            location: location?.city,
            preferences: ['high_rated', 'verified']
          }
        );
        
        setFeaturedServices(distributedServices);
      } catch (error) {
        console.error('Failed to fetch featured services:', error);
        setFeaturedServices([]);
      }
    };

    fetchFeaturedExperiences();
    fetchFeaturedServices();
  }, [location]);

  const handleLocationSet = (address: string) => {
    if (address) {
      setAndSearchLocation(address);
    }
    localStorage.setItem('bnb-location-prompt-seen', 'true');
  };

  return (
    <div className="w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] md:h-[95vh] w-full flex items-center justify-center bg-bnb-dark overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1493809842364-78817add7ffb")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/90 via-bnb-dark/60 to-bnb-dark/95" />
        
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl pt-20 pb-12">
          {/* Location Display */}
          {location && (
            <div className="mb-6 flex items-center justify-center gap-2 text-bnb-silver animate-fade-in">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span className="text-sm font-medium">{location.address}</span>
            </div>
          )}
          
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 sm:mb-8 text-bnb-cream tracking-tight leading-[1.1] md:leading-[0.9] animate-slide-in-down">
            {t('home.hero')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-8 sm:mb-12 text-bnb-silver font-medium max-w-2xl mx-auto leading-relaxed animate-slide-in-up">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-scale-in">
            <Link href="/explore">
              <Button variant="primary" size="lg" className="w-full sm:w-auto group">
                {t('common.explore')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <button
              onClick={() => setShowLocationModal(true)}
              className="btn-glass w-full sm:w-auto"
              aria-label={location ? t('location.change_location') : t('location.set_location')}
            >
              <MapPin className="w-5 h-5" />
              {location ? t('location.change_location') : t('location.set_location')}
            </button>
            <Link href="#experiences">
              <GlassButton size="lg" className="w-full sm:w-auto">
                {t('common.learn_more')}
              </GlassButton>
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
              className="text-bnb-accent font-bold hover:text-primary-600 transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1 focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 rounded"
            >
               {t('location.view_all')} —
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {nearbyProperties.map((property) => (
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
                location: property.location,
                amenities: [] // TODO: Add amenities when available
              }}
              onClick={() => router.push(`/rooms/${property.id}`)}
              className="animate-fade-in"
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
            className="text-bnb-accent font-bold hover:text-primary-600 transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1 focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 rounded"
          >
             {t('common.explore')} —
          </Link>
        </div>

        {featuredExperiences.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredExperiences.map((exp, index) => (
              <Card
                key={exp.id}
                variant="default"
                hover={true}
                interactive={true}
                onClick={() => router.push(`/experiences/${exp.id}`)}
                className={cn("animate-fade-in", `animation-delay-${index * 100}`)}
              >
                {exp.images?.[0]?.image_url && (
                  <div className="aspect-video w-full overflow-hidden">
                    <Image
                      src={exp.images[0].image_url}
                      alt={exp.name}
                      width={400}
                      height={225}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-bnb-neutral-800 mb-2 line-clamp-2">{exp.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <RatingBadge rating={Number(exp.avg_rating) || 0} showDecimal={true} />
                        {exp.experience_tags?.[0] && (
                          <Badge variant="neutral" size="xs">
                            {exp.experience_tags[0]}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-bnb-neutral-600">Experience</span>
                    <div className="text-right">
                      <PriceBadge 
                        price={exp.price_per_night || 0} 
                        currency={exp.currency || 'USD'}
                      />
                      <span className="text-xs text-bnb-neutral-500 uppercase font-bold tracking-[0.1em] mt-1">{t('common.per_night')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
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
      <section className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto bg-bnb-silver/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
               <Award className="w-4 h-4" aria-hidden="true" />
               {t('home.servicesTitle') || 'Premium Services'}
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-bnb-neutral-800 tracking-tight">{t('home.servicesSubtitle') || 'Professional Services for Your Stay'}</h2>
          </div>
          <Link 
            href="/services" 
            className="text-bnb-accent font-bold hover:text-primary-600 transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1 focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 rounded"
          >
             {t('common.explore')} —
          </Link>
        </div>

        {featuredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredServices.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={{
                  id: service.id,
                  name: service.title,
                  description: service.description || '',
                  price: service.base_price || 0,
                  currency: service.currency || 'USD',
                  image: service.images?.[0]?.image_url || '/placeholder-service.jpg',
                  rating: Number(service.avg_rating) || 0,
                  provider: service.provider?.name || 'Provider',
                  category: service.category?.name || 'Service',
                  isMobile: service.is_mobile_service
                }}
                onClick={() => router.push(`/services/${service.id}`)}
                className={cn("animate-fade-in", `animation-delay-${index * 100}`)}
              />
            ))}
          </div>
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
