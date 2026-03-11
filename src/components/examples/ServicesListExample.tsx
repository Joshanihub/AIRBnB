'use client';

import React from 'react';
import NextImage from 'next/image';
import { useServices, useToggleFavorite } from '@/hooks/useUnifiedQuery';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Star, Heart, Clock, Users } from 'lucide-react';

interface Service {
  id: number;
  title: string;
  description: string;
  base_price: number;
  currency: string;
  avg_rating?: number;
  review_count?: number;
  provider?: {
    id: number;
    name: string;
  };
  images: Array<{
    id: number;
    image_url: string;
  }>;
  duration_minutes?: number;
}

const ServicesListExample: React.FC = () => {
  const {
    data: servicesData,
    isLoading,
    error,
    refetch,
  } = useServices({ limit: 10, include_ratings: true });

  const toggleFavorite = useToggleFavorite();

  const handleFavoriteToggle = (serviceId: number) => {
    toggleFavorite.mutate({
      itemId: serviceId.toString(),
      type: 'service',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bnb-accent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">Error loading services: {(error as any).message}</p>
        <Button onClick={() => refetch()} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  const services = servicesData?.data as Service[] || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-bnb-neutral-800">Featured Services</h2>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <Card key={service.id} className="group hover:shadow-lg transition-shadow duration-300">
            <div className="relative">
              {/* Service Image */}
              <div className="aspect-video bg-bnb-neutral-200 rounded-t-lg overflow-hidden">
                <NextImage
                  src={service.images?.[0]?.image_url || '/api/placeholder/400/300'}
                  alt={service.title}
                  width={400}
                  height={300}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Favorite Button */}
              <button
                onClick={() => handleFavoriteToggle(service.id)}
                className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:shadow-lg transition-all duration-200 group/favorite"
                disabled={toggleFavorite.isPending}
              >
                <Heart className="w-4 h-4 text-bnb-neutral-600 group-hover/favorite:text-red-500 transition-colors" />
              </button>

              {/* Rating Badge */}
              {service.avg_rating && service.avg_rating >= 4.5 && (
                <div className="absolute top-3 left-3">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-bnb-accent text-white">
                    Top Rated
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 space-y-3">
              {/* Service Title */}
              <h3 className="font-semibold text-bnb-neutral-800 line-clamp-1">
                {service.title}
              </h3>

              {/* Provider */}
              <p className="text-sm text-bnb-neutral-600">
                {service.provider?.name || 'Professional Service'}
              </p>

              {/* Rating */}
              {service.avg_rating && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-current" />
                    <span className="text-sm font-medium">{service.avg_rating.toFixed(1)}</span>
                  </div>
                  {service.review_count && (
                    <span className="text-sm text-bnb-neutral-500">
                      ({service.review_count} reviews)
                    </span>
                  )}
                </div>
              )}

              {/* Duration */}
              {service.duration_minutes && (
                <div className="flex items-center gap-1 text-sm text-bnb-neutral-600">
                  <Clock className="w-4 h-4" />
                  <span>
                    {service.duration_minutes < 60 
                      ? `${service.duration_minutes} min`
                      : `${Math.floor(service.duration_minutes / 60)}h ${service.duration_minutes % 60}m`
                    }
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-center justify-between pt-2 border-t border-bnb-silver/30">
                <div className="text-lg font-bold text-bnb-accent">
                  ${service.base_price}
                  <span className="text-sm font-normal text-bnb-neutral-600">
                    {' '}/ service
                  </span>
                </div>
                <Button size="sm" variant="primary">
                  Book Now
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {services.length === 0 && (
        <div className="text-center py-12">
          <p className="text-bnb-neutral-600">No services available at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default ServicesListExample;
