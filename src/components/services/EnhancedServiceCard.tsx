'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, Heart, Users, Award, Shield, Clock } from 'lucide-react';
import { CloudinaryImage } from '@/components/ui/CloudinaryImage';
import { useToggleFavorite } from '@/hooks/useUnifiedQuery';
import { formatCurrency, formatDistance } from '@/lib/shared-utils';
import { Service, ListingStatus } from '@/types/shared-types';

interface EnhancedServiceCardProps {
  service: Service;
  currentLanguage: string;
  currentCurrency: string;
  onLanguageChange: (language: string) => void;
  onCurrencyChange: (currency: string) => void;
  className?: string;
}

const EnhancedServiceCard: React.FC<EnhancedServiceCardProps> = ({
  service,
  currentLanguage,
  currentCurrency,
  onLanguageChange,
  onCurrencyChange,
  className = ''
}) => {
  const router = useRouter();
  const toggleFavorite = useToggleFavorite();

  const handleCardClick = () => {
    router.push(`/services/${service.id}`);
  };

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite.mutate({
      itemId: service.id,
      type: 'service',
    });
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'Custom duration';
    if (minutes < 60) return `${minutes} minutes`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours} hours`;
  };

  return (
    <div 
      className={`group relative bg-bnb-glass/60 backdrop-blur-xl border border-bnb-silver/40 rounded-xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 motion-safe:transition-all motion-reduce:transition-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 ${className}`}
      onClick={handleCardClick}
    >
      {/* Image Section - Airbnb Style with Mira Theme */}
      <div className="relative aspect-square overflow-hidden">
        <CloudinaryImage
          publicId={service.images?.[0]?.publicId || 'placeholder'}
          alt={service.title || 'Service image'}
          width={400}
          height={400}
          crop="fill"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Gradient Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Favorite Button - Airbnb Style */}
        <button
          onClick={handleFavoriteToggle}
          className="absolute top-3 right-3 p-2.5 bg-bnb-glass/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 group/favorite border border-bnb-silver/30"
          disabled={toggleFavorite.isPending}
        >
          <Heart className={`w-5 h-5 transition-colors duration-200 ${service.isGuestFavorite ? 'fill-red-500 text-red-500' : 'text-bnb-text-secondary group-hover/favorite:text-red-500'} drop-shadow-lg`} />
        </button>
        
        {/* Top Rated Badge */}
        {service.avg_rating && service.avg_rating >= 4.5 && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-bnb-accent/90 text-white backdrop-blur-sm border border-bnb-accent/30">
              Top Rated
            </span>
          </div>
        )}

        {/* Guest Favorite Badge */}
        {service.isGuestFavorite && (
          <div className="absolute top-16 left-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-black/80 text-white">
              Guest favorite
            </span>
          </div>
        )}
      </div>

      {/* Content Section - Airbnb Style with Mira Theme */}
      <div className="p-3 space-y-1">
        {/* Service Title */}
        <h3 className="text-sm font-semibold text-bnb-text-primary line-clamp-1 group-hover:text-bnb-accent transition-colors duration-200">
          {service.title}
        </h3>

        {/* Provider and Duration */}
        <div className="flex items-center gap-1 text-sm text-bnb-text-secondary">
          <span>{service.provider?.name || 'Professional Service'}</span>
          {service.duration_minutes && (
            <>
              <span className="text-bnb-text-muted">•</span>
              <span>{formatDuration(service.duration_minutes)}</span>
            </>
          )}
        </div>

        {/* Rating */}
        {service.avg_rating && (
          <div className="flex items-center gap-1 text-sm">
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <span className="font-medium text-bnb-text-primary">{service.avg_rating.toFixed(1)}</span>
            {service.review_count && (
              <span className="text-bnb-text-secondary">({service.review_count})</span>
            )}
          </div>
        )}

        {/* Price - Airbnb Style with Mira Theme */}
        <div className="text-sm font-semibold text-bnb-text-primary">
          <span className="text-bnb-accent">{formatCurrency(service.base_price, service.currency, currentLanguage)}</span>
          <span className="font-normal text-bnb-text-secondary"> per service</span>
        </div>

        {/* Additional Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {service.auto_confirm && (
            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-bnb-accent/20 text-bnb-accent border border-bnb-accent/30">
              Instant Book
            </span>
          )}
          {service.is_mobile_service && (
            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-bnb-glass/50 text-bnb-text-primary border border-bnb-silver/30">
              Mobile Service
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedServiceCard;
