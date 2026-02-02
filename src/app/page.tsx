'use client';

import Link from 'next/link';
import { Wifi, Dumbbell, Wind, Utensils, Flame, ArrowRight, Compass, Anchor, MapPin, Star } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import LocationSearchModal from '@/components/search/LocationSearchModal';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { useEffect, useState } from 'react';
import api from '@/services/api';

const services = [
  { name: 'High-Speed WiFi', icon: <Wifi className="w-5 h-5" /> },
  { name: 'Fitness Center', icon: <Dumbbell className="w-5 h-5" /> },
  { name: 'Climate Control', icon: <Wind className="w-5 h-5" /> },
  { name: 'Kitchen', icon: <Utensils className="w-5 h-5" /> },
  { name: 'Outdoor Space', icon: <Flame className="w-5 h-5" /> },
];

export default function HomePage() {
  const { t } = useTranslation();
  const [showLocationModal, setShowLocationModal] = useState(false);
  const { location, setAndSearchLocation, nearbyProperties } = useLocationSearch();
  const [featuredExperiences, setFeaturedExperiences] = useState<any[]>([]);

  useEffect(() => {
    // Show location modal on first visit if no location is set
    const hasSeenLocationPrompt = localStorage.getItem('bnb-location-prompt-seen');
    if (!hasSeenLocationPrompt && !location) {
      setTimeout(() => setShowLocationModal(true), 2000);
    }

    // Fetch featured experiences from API
    const fetchFeaturedExperiences = async () => {
      try {
        const response = await api.get('/rooms/featured?limit=6');
        setFeaturedExperiences(response.data || []);
      } catch (error) {
        console.error('Failed to fetch featured experiences:', error);
        setFeaturedExperiences([]);
      }
    };

    fetchFeaturedExperiences();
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
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/70 via-bnb-dark/40 to-bnb-dark/90" />
        
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl pt-20 pb-12">
          {/* Location Display */}
          {location && (
            <div className="mb-6 flex items-center justify-center gap-2 text-bnb-silver/60">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{location.address}</span>
            </div>
          )}
          
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 sm:mb-8 text-bnb-cream tracking-tighter leading-[1.1] md:leading-[0.9]">
            {t('home.hero')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-8 sm:mb-12 text-bnb-silver/80 font-medium max-w-2xl mx-auto leading-relaxed">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/rooms">
              <Button variant="primary" size="xl" className="w-full sm:w-auto group">
                {t('common.explore')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <button
              onClick={() => setShowLocationModal(true)}
              className="px-8 py-4 glass-panel rounded-2xl font-black text-bnb-cream uppercase tracking-[0.1em] text-sm hover:bg-white/5 border border-white/10 active:scale-[0.98] transition-all duration-500 inline-flex items-center justify-center gap-3 whitespace-nowrap"
            >
              <MapPin className="w-5 h-5" />
              {location ? 'Change Location' : 'Set Location'}
            </button>
            <Link href="#experiences">
              <Button variant="glass" size="xl" className="w-full sm:w-auto">
                {t('common.learn_more')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Nearby Properties Section */}
      {location && nearbyProperties.length > 0 && (
        <section className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div>
              <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
                 <MapPin className="w-4 h-4" />
                 Near You
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-bnb-cream tracking-tighter">
                Properties in {location.city || location.address}
              </h2>
            </div>
            <Link href="/rooms" className="text-bnb-accent font-bold hover:text-bnb-cream transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1">
               View All —
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {nearbyProperties.map((property) => (
              <div key={property.id} className="group cursor-pointer">
                <div className="relative h-[450px] rounded-[32px] overflow-hidden mb-6">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-transparent opacity-60" />
                  <div className="absolute top-6 left-6 flex gap-2">
                    <div className="px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-bnb-cream uppercase tracking-widest">
                      {property.distance?.toFixed(1)} km away
                    </div>
                  </div>
                  <div className="absolute bottom-8 left-8 right-8">
                    <div className="flex items-center gap-2 text-bnb-accent mb-2">
                      <Star className="w-4 h-4 fill-bnb-accent" />
                      <span className="text-xs font-bold text-bnb-cream">{property.rating}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-bnb-cream mb-2">{property.title}</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-bnb-silver/60 text-sm">{property.location}</p>
                      <p className="text-bnb-cream font-bold">From ${property.price}/night</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Experiences Section */}
      <section id="experiences" className="py-24 px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
               <Compass className="w-4 h-4" />
               {t('home.experiencesTitle')}
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-bnb-cream tracking-tighter">{t('home.experiencesSubtitle')}</h2>
          </div>
          <Link href="/rooms" className="text-bnb-accent font-bold hover:text-bnb-cream transition-colors text-sm uppercase tracking-widest border-b-2 border-bnb-accent/20 pb-1">
             {t('common.explore')} —
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredExperiences.length > 0 ? (
            featuredExperiences.map((exp) => (
              <div key={exp.id} className="group cursor-pointer">
                <div className="relative h-[450px] rounded-[32px] overflow-hidden mb-6">
                  <img
                    src={exp.images?.[0]?.image_url || exp.images?.[0] || '/placeholder-property.jpg'}
                    alt={exp.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-transparent opacity-60" />
                  <div className="absolute top-6 left-6 flex gap-2">
                    <div className="px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-bnb-cream uppercase tracking-widest">
                      {exp.experience_tags?.[0] || 'Activity'}
                    </div>
                  </div>
                  <div className="absolute bottom-8 left-8 right-8">
                    <div className="flex items-center gap-2 text-bnb-accent mb-2">
                      <Star className="w-4 h-4 fill-bnb-accent" />
                      <span className="text-xs font-bold text-bnb-cream">{exp.avg_rating?.toFixed(1) || '0.0'}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-bnb-cream mb-2">{exp.name}</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-bnb-silver/60 text-sm">Experience</p>
                      <p className="text-bnb-cream font-bold">From ${exp.price_per_night}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <p className="text-bnb-silver/40">No featured experiences available yet.</p>
            </div>
          )}
        </div>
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
