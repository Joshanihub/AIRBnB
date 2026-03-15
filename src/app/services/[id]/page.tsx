'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Star, 
  Heart, 
  Share2, 
  Shield, 
  Award,
  Check,
  X,
  ChevronRight,
  Phone,
  Mail,
  DollarSign,
  Timer,
  ArrowLeft,
  Camera,
  Grid3x3
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import api from '@/services/api';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useAuthRedirect } from '@/lib/auth-redirect';

interface Service {
  id: number;
  title: string;
  description: string;
  base_price: number;
  currency: string;
  avg_rating?: number;
  review_count?: number;
  booking_count?: number;
  provider_id: number;
  category_id: number;
  duration_minutes?: number;
  pricing_type?: string;
  max_capacity?: number;
  min_advance_notice?: number;
  cancellation_policy?: string;
  auto_confirm?: boolean;
  is_mobile_service?: boolean;
  service_area?: string;
  requirements?: string;
  is_published: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  provider?: {
    id: number;
    name: string;
    profile_picture_url?: string;
    is_verified?: boolean;
    trust_score?: number;
    business_name?: string;
    provider_rating?: number;
    provider_review_count?: number;
    provider_bio?: string;
    business_phone?: string;
  };
  category?: {
    id: number;
    name: string;
    icon: string;
  };
  images?: Array<{
    id: number;
    service_id: number;
    image_url: string;
    is_primary: boolean;
    created_at: string;
  }>;
  availability?: Array<{
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_available: boolean;
  }>;
  add_ons?: Array<{
    id: number;
    name: string;
    description?: string;
    price: number;
    is_required: boolean;
  }>;
  pricing_tiers?: Array<{
    id: number;
    name: string;
    min_quantity: number;
    max_quantity?: number;
    price_per_unit: number;
  }>;
  what_to_include?: string[];
  what_to_exclude?: string[];
}

interface Review {
  id: number;
  rating: number;
  comment?: string;
  cleanliness_rating?: number;
  communication_rating?: number;
  value_rating?: number;
  user: {
    name: string;
    profile_picture_url?: string;
  };
  created_at: string;
}

function ServiceDetailPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { redirectToLogin } = useAuthRedirect();
  const params = useParams();
  const router = useRouter();
  const serviceId = typeof params?.id === 'string' ? params.id : '';
  const [service, setService] = useState<Service | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedAddOns, setSelectedAddOns] = useState<number[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const fetchService = useCallback(async () => {
    try {
      const response = await api.get(`/services/${serviceId}`);
      setService(response.data || null);
    } catch (error) {
      console.error('Failed to fetch service:', error);
    } finally {
      setLoading(false);
    }
  }, [serviceId]);

  const fetchReviews = useCallback(async () => {
    try {
      const response = await api.get(`/reviews/service/${serviceId}`);
      setReviews(response.data || []);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
  }, [serviceId]);

  useEffect(() => {
    if (!serviceId) {
      setLoading(false);
      return;
    }
    fetchService();
    fetchReviews();
  }, [serviceId, fetchService, fetchReviews]);

  const formatPrice = (price: number, currency: string) => {
    // Convert from cents to dollars since backend stores prices in cents
    const priceInDollars = price / 100;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(priceInDollars);
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes} minutes`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayOfWeek];
  };

  const calculateTotalPrice = () => {
    if (!service) return 0;
    
    let total = service.base_price * selectedQuantity;
    
    // Add selected add-ons
    if (selectedAddOns.length > 0 && service.add_ons) {
      selectedAddOns.forEach(addOnId => {
        const addOn = service.add_ons?.find(a => a.id === addOnId);
        if (addOn) {
          total += addOn.price * selectedQuantity;
        }
      });
    }
    
    // Apply pricing tiers if applicable
    if (service.pricing_tiers && service.pricing_tiers.length > 0) {
      const applicableTier = service.pricing_tiers.find(tier => 
        selectedQuantity >= tier.min_quantity && 
        (!tier.max_quantity || selectedQuantity <= tier.max_quantity)
      );
      if (applicableTier) {
        total = applicableTier.price_per_unit * selectedQuantity;
      }
    }
    
    return total;
  };

  const handleAddOnToggle = (addOnId: number) => {
    setSelectedAddOns(prev => 
      prev.includes(addOnId) 
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const handleBooking = () => {
    if (!selectedDate || !selectedTime) {
      alert('Please select date and time for your booking');
      return;
    }
    
    // Check if user is authenticated and redirect if not
    if (!user) {
      redirectToLogin();
      return;
    }
    
    setShowBookingModal(true);
  };

  const confirmBooking = async () => {
    if (!serviceId) return;
    try {
      const bookingData = {
        service_id: parseInt(serviceId),
        booking_date: selectedDate,
        start_time: selectedTime,
        num_guests: selectedQuantity,
        add_on_selections: selectedAddOns.map(id => ({ add_on_id: id, quantity: 1 })),
        total_amount: calculateTotalPrice()
      };

      const bookingResponse = await api.post('/bookings/service', bookingData);
      const createdBookingId = bookingResponse?.data?.id;
      if (createdBookingId) {
        router.push(`/checkout/payment/${createdBookingId}`);
        return;
      }
      router.push('/checkout/success');
    } catch (error) {
      const status = (error as any)?.response?.status;
      if (status === 404 && service?.provider?.id) {
        alert('Direct service checkout is not available yet. Opening chat with the provider.');
        router.push(`/chat?user=${service.provider.id}`);
        return;
      }
      console.error('Booking failed:', error);
      alert('Booking failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bnb-accent border-t-transparent"></div>
      </div>
    );
  }
  if (!serviceId) {
    return <div>Invalid service ID</div>;
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-bnb-cream mb-4">Service Not Found</h1>
          <p className="text-bnb-silver/70 mb-6">The service you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link href="/services">
            <Button variant="primary">Browse Other Services</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark">
      {/* Modern Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-bnb-dark/80 backdrop-blur-md border-b border-bnb-silver/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/services" className="flex items-center gap-2 text-bnb-cream hover:text-bnb-accent transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Services</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <button className="p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors">
                <Heart className="w-5 h-5" />
              </button>
              <button className="p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Image Section */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden mt-16" id="photos">
        <div className="relative h-full">
          {/* Main Image */}
          <Image
            src={service.images?.[selectedImage]?.image_url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&h=900&fit=crop'}
            alt={service.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark/80 via-transparent to-transparent" />
          
          {/* Floating elements for modern feel */}
          <div className="absolute top-20 left-10 w-32 h-32 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
          
          {/* Modern Photo Gallery Button */}
          {service.images && service.images.length > 1 && (
            <div className="absolute bottom-6 right-6">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const galleryElement = document.getElementById('gallery');
                  if (galleryElement) {
                    galleryElement.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="flex items-center gap-2 px-4 py-3 bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-black/80 transition-all"
              >
                <Camera className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-medium">Show all photos</span>
              </motion.button>
            </div>
          )}
          
          {/* Service Title Overlay */}
          <div className="absolute bottom-6 left-6 right-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-3">
                {service.avg_rating && service.avg_rating >= 4.5 && (
                  <Badge variant="primary" className="flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    Top Rated
                  </Badge>
                )}
                {service.auto_confirm && (
                  <Badge variant="primary">Instant Book</Badge>
                )}
                {service.is_mobile_service && (
                  <Badge variant="primary">Mobile Service</Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-bnb-cream mb-2">
                {service.title}
              </h1>
              <div className="flex items-center gap-4 text-bnb-silver/80">
                {service.avg_rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                    <span className="font-medium">{service.avg_rating.toFixed(1)}</span>
                    <span className="text-sm">({service.review_count || 0})</span>
                  </div>
                )}
                {service.category && (
                  <span className="text-sm">{service.category.name}</span>
                )}
                {service.service_area && (
                  <div className="flex items-center gap-1 text-sm">
                    <MapPin className="w-4 h-4" />
                    {service.service_area}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
          
          {/* Image Thumbnails */}
          {service.images && service.images.length > 1 && (
            <div className="absolute bottom-24 left-6 flex gap-2">
              {service.images.slice(0, 4).map((image, index) => (
                <motion.button
                  key={image.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedImage(index)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === index 
                      ? 'border-bnb-accent scale-110 shadow-lg' 
                      : 'border-bnb-silver/40 hover:border-bnb-accent/60'
                  }`}
                >
                  <Image
                    src={image.image_url}
                    alt={`${service.title} ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </motion.button>
              ))}
              <div className="absolute bottom-2 left-1/2 bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium">
                {selectedImage + 1} / {service.images.length}
              </div>
            </div>
          )}

          {/* Trust Badges */}
          <div className="absolute top-6 left-6 flex gap-2">
            {service.avg_rating && service.avg_rating >= 4.5 && (
              <div className="px-3 py-1.5 bg-bnb-accent text-white text-sm font-bold rounded-full flex items-center gap-2">
                <Award className="w-4 h-4" />
                Top Rated Provider
              </div>
            )}
            <div className="px-3 py-1.5 bg-green-500 text-white text-sm font-bold rounded-full flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Verified Provider
            </div>
            {service.auto_confirm && (
              <div className="px-3 py-1.5 bg-blue-500 text-white text-sm font-bold rounded-full">
                Instant Booking
              </div>
            )}
          </div>

          {/* Price */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <div className="px-4 py-2 bg-black/60 backdrop-blur-sm rounded-xl">
              <p className="text-bnb-cream font-bold text-lg">
                From {formatPrice(service.base_price, service.currency)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title and Basic Info */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-bnb-cream mb-4">
                {service.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-bnb-silver/70 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                  <span className="font-medium text-bnb-cream">
                    {(service.avg_rating ? parseFloat(service.avg_rating.toString()).toFixed(1) : '0.0') || 'New'}
                  </span>
                  <span className="text-bnb-silver/60">
                    ({service.review_count || 0} reviews)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{service.booking_count || 0} bookings</span>
                </div>
                {service.duration_minutes && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(service.duration_minutes)}</span>
                  </div>
                )}
                {service.service_area && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{service.service_area}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-2xl font-bold text-bnb-cream mb-4">About This Service</h2>
              <p className="text-bnb-silver/80 leading-relaxed whitespace-pre-wrap">
                {service.description}
              </p>
            </div>

            {/* What's Included/Excluded */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {service.what_to_include && service.what_to_include.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-bnb-cream mb-3">What&apos;s Included</h3>
                  <ul className="space-y-2">
                    {service.what_to_include.map((item, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-bnb-silver/80">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {service.what_to_exclude && service.what_to_exclude.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-bnb-cream mb-3">What&apos;s Not Included</h3>
                  <ul className="space-y-2">
                    {service.what_to_exclude.map((item, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                        <span className="text-bnb-silver/80">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Requirements */}
            {service.requirements && (
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-3">Requirements</h3>
                <p className="text-bnb-silver/80 bg-bnb-silver/5 p-4 rounded-lg">
                  {service.requirements}
                </p>
              </div>
            )}

            {/* Availability */}
            {service.availability && service.availability.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-bnb-cream mb-3">Availability</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {service.availability.map((avail, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg border ${
                        avail.is_available 
                          ? 'bg-green-500/10 border-green-500/30' 
                          : 'bg-red-500/10 border-red-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-bnb-cream">
                          {getDayName(avail.day_of_week)}
                        </span>
                        <span className={`text-sm font-medium ${
                          avail.is_available ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {avail.is_available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <div className="text-sm text-bnb-silver/70">
                        {avail.start_time} - {avail.end_time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Booking Card */}
            <div className="glass-panel rounded-2xl p-6 sticky top-24">
              <h3 className="text-xl font-bold text-bnb-cream mb-4">Book This Service</h3>
              
              {/* Date Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-bnb-cream mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                />
              </div>

              {/* Time Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-bnb-cream mb-2">
                  Select Time
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                >
                  <option value="">Select time</option>
                  {service.availability?.filter(a => a.is_available).map((avail, index) => (
                    <option key={index} value={avail.start_time}>
                      {avail.start_time} ({getDayName(avail.day_of_week)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              {service.max_capacity && service.max_capacity > 1 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-bnb-cream mb-2">
                    Number of People
                  </label>
                  <select
                    value={selectedQuantity}
                    onChange={(e) => setSelectedQuantity(parseInt(e.target.value))}
                    className="w-full px-3 py-2 bg-bnb-silver/10 border border-bnb-silver/20 rounded-lg text-bnb-cream outline-none focus:border-bnb-accent"
                  >
                    {[...Array(service.max_capacity)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} {i === 0 ? 'person' : 'people'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Add-ons */}
              {service.add_ons && service.add_ons.length > 0 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-bnb-cream mb-2">
                    Available Add-ons
                  </label>
                  <div className="space-y-2">
                    {service.add_ons.map((addOn) => (
                      <label key={addOn.id} className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedAddOns.includes(addOn.id)}
                          onChange={() => handleAddOnToggle(addOn.id)}
                          disabled={addOn.is_required}
                          className="w-4 h-4 text-bnb-accent rounded focus:ring-bnb-accent mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-bnb-cream">{addOn.name}</div>
                          {addOn.description && (
                            <div className="text-sm text-bnb-silver/60">{addOn.description}</div>
                          )}
                          <div className="text-sm text-bnb-accent font-medium">
                            +{formatPrice(addOn.price, service.currency)}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Cancellation Policy */}
              <div className="mb-6">
                <div className="flex items-center gap-2 text-sm text-bnb-silver/70 mb-2">
                  <Timer className="w-4 h-4" />
                  <span>{service.cancellation_policy} cancellation</span>
                </div>
                <p className="text-xs text-bnb-silver/60">
                  {service.min_advance_notice} minutes notice required
                </p>
              </div>

              {/* Total Price */}
              <div className="border-t border-bnb-silver/20 pt-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium text-bnb-cream">Total</span>
                  <span className="text-xl font-bold text-bnb-accent">
                    {formatPrice(calculateTotalPrice(), service.currency)}
                  </span>
                </div>
              </div>

              {/* Book Button */}
              <Button
                onClick={handleBooking}
                variant="primary"
                size="lg"
                className="w-full"
                disabled={!selectedDate || !selectedTime}
              >
                {service.auto_confirm ? 'Book Now' : 'Request Booking'}
              </Button>
            </div>

            {/* Provider Info */}
            {service.provider && (
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="text-lg font-bold text-bnb-cream mb-4">About the Provider</h3>
                
                <div className="flex items-center gap-4 mb-4">
                  <Image
                    src={service.provider.profile_picture_url || '/placeholder-avatar.jpg'}
                    alt={service.provider.name}
                    width={64}
                    height={64}
                    className="rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-bnb-cream">{service.provider.name}</h4>
                    {service.provider.business_name && (
                      <p className="text-sm text-bnb-silver/70">{service.provider.business_name}</p>
                    )}
                    {service.provider.provider_rating && (
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                        <span className="text-bnb-cream">
                          {service.provider.provider_rating.toFixed(1)}
                        </span>
                        <span className="text-bnb-silver/60">
                          ({service.provider.provider_review_count || 0})
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {service.provider.provider_bio && (
                  <p className="text-bnb-silver/80 text-sm mb-4">
                    {service.provider.provider_bio}
                  </p>
                )}

                <div className="space-y-2">
                  {service.provider.business_phone && (
                    <a
                      href={`tel:${service.provider.business_phone}`}
                      className="flex items-center gap-2 text-bnb-accent hover:text-bnb-cream transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span className="text-sm">Contact</span>
                    </a>
                  )}
                  <Link
                    href={`/chat?user=${service.provider.id}`}
                    className="flex items-center gap-2 text-bnb-accent hover:text-bnb-cream transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span className="text-sm">Message</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-bnb-cream mb-8">Reviews</h2>
        
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <div key={review.id} className="glass-panel rounded-2xl p-6">
                <div className="flex items-start gap-4 mb-4">
                  <Image
                    src={review.user.profile_picture_url || '/placeholder-avatar.jpg'}
                    alt={review.user.name}
                    width={48}
                    height={48}
                    className="rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold text-bnb-cream">{review.user.name}</h4>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'fill-bnb-accent text-bnb-accent'
                                : 'text-bnb-silver/30'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-bnb-silver/60 ml-1">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                
                {review.comment && (
                  <p className="text-bnb-silver/80 mb-4">{review.comment}</p>
                )}
                
                {/* Category Ratings */}
                {(review.cleanliness_rating || review.communication_rating || review.value_rating) && (
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {review.cleanliness_rating && (
                      <div>
                        <span className="text-bnb-silver/60">Quality</span>
                      </div>
                    )}
                    {review.communication_rating && (
                      <div>
                        <span className="text-bnb-silver/60">Communication</span>
                        <div className="flex items-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < (review.communication_rating || 0)
                                  ? 'fill-bnb-accent text-bnb-accent'
                                  : 'text-bnb-silver/30'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    {review.value_rating && (
                      <div>
                        <span className="text-bnb-silver/60">Value</span>
                        <div className="flex items-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < (review.value_rating || 0)
                                  ? 'fill-bnb-accent text-bnb-accent'
                                  : 'text-bnb-silver/30'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-bnb-silver/70">No reviews yet. Be the first to review this service!</p>
          </div>
        )}
      </section>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-bnb-cream">Confirm Booking</h3>
              <button
                onClick={() => setShowBookingModal(false)}
                className="p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-bnb-silver/80">Service:</span>
                <span className="text-bnb-cream font-medium">{service.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bnb-silver/80">Date:</span>
                <span className="text-bnb-cream font-medium">{selectedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bnb-silver/80">Time:</span>
                <span className="text-bnb-cream font-medium">{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bnb-silver/80">Guests:</span>
                <span className="text-bnb-cream font-medium">{selectedQuantity}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span className="text-bnb-cream">Total:</span>
                <span className="text-bnb-accent">{formatPrice(calculateTotalPrice(), service.currency)}</span>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button
                variant="glass"
                onClick={() => setShowBookingModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmBooking}
                variant="primary"
                className="flex-1"
              >
                Confirm Booking
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Export with Suspense wrapper ─────────────────────────────────────── */
function ServiceDetailPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bnb-accent border-t-transparent mx-auto mb-4"></div>
          <p className="text-bnb-silver/60">Loading service details...</p>
        </div>
      </div>
    }>
      <ServiceDetailPage />
    </Suspense>
  );
}

export default ServiceDetailPageWrapper;
