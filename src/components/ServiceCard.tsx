import Image from 'next/image';
import { Star, Heart, Users, Award, Shield, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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

const ServiceCard = ({ service, onBookNow, onClick, onSave, isSaved }: {
  service: Service;
  onBookNow: (e: React.MouseEvent, serviceId: number) => void;
  onClick: (serviceId: number) => void;
  onSave: (e: React.MouseEvent, serviceId: number) => void;
  isSaved: boolean;
}) => {
  if (!service) {
    return <div>Error: Service not available</div>;
  }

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
    <div onClick={() => onClick(service.id)} className="h-full">
      {/* Image */}
      <div className="relative h-[200px] overflow-hidden">
        <Image
          src={service.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop'}
          alt={service.title}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {service.avg_rating && service.avg_rating >= 4.5 && (
            <div className="px-2 py-0.5 bg-bnb-accent text-white text-[10px] font-bold rounded-full flex items-center gap-1">
              <Award className="w-2.5 h-2.5" />
              Top Rated
            </div>
          )}
          <div className="px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
            <Shield className="w-2.5 h-2.5" />
            Verified
          </div>
          {service.auto_confirm && (
            <div className="px-2 py-0.5 bg-blue-500 text-white text-[10px] font-bold rounded-full">
              Instant Book
            </div>
          )}
        </div>

        {/* Price */}
        <div className="absolute bottom-3 left-3">
          <div className="px-3 py-1 bg-black/60 backdrop-blur-sm rounded-lg">
            <p className="text-bnb-cream font-bold text-sm">
              From {formatPrice(service.base_price, service.currency)}
            </p>
          </div>
        </div>

        {/* Save button */}
        <button
          type="button"
          onClick={(e) => onSave(e, service.id)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/70 transition-colors"
          aria-label={isSaved ? 'Remove from saved' : 'Save service'}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isSaved ? 'fill-bnb-accent text-bnb-accent' : 'text-white'
            }`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-3">
          <h3 className="text-base font-bold text-bnb-cream mb-1 line-clamp-2">
            {service.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs text-bnb-silver/60 mb-2">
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
            {service.is_mobile_service && (
              <div className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-[10px] font-semibold rounded">
                Mobile
              </div>
            )}
          </div>
        </div>

        {/* Rating */}
        {service.avg_rating && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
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

        {/* Description */}
        <p className="text-bnb-silver/70 text-xs line-clamp-2 mb-3">
          {service.description}
        </p>

        {/* Bookings count */}
        <div className="flex items-center gap-1.5 text-xs text-bnb-silver/50 mb-4">
          <Users className="w-3 h-3" />
          <span>{service.booking_count || 0} bookings completed</span>
        </div>

        {/* Book Now Button */}
        <Button
          variant="primary"
          className="w-full text-sm"
          onClick={(e) => onBookNow(e, service.id)}
        >
          Book Now
        </Button>
      </div>
    </div>
  );
};

export default ServiceCard;
