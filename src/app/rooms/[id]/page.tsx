'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { useShareModal } from '@/hooks/useShareModal';
import { FavoriteButton } from '@/components/FavoriteButton';
import {
  Wifi,
  MapPin,
  Star,
  ChevronLeft,
  ShieldCheck,
  Users,
  ChevronRight,
  Info,
  Heart,
  Share2,
  Calendar as CalendarIcon,
  Ban,
  MessageCircle,
  Award,
  Lock,
  Check,
  Verified,
  Sparkles,
  Zap,
  Briefcase,
  Waves,
  SmilePlus,
  Meh,
  Frown
} from 'lucide-react';
import { ModernDatePicker } from '@/components/search/ModernDatePicker';
import Link from 'next/link';
import Image from 'next/image';
import { notFound, useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useUnifiedAuth';
import api from '@/services/api';
import { useQuery } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { Toast, ToastType } from '@/components/ui/Toast';
import { SmartStayIntelligence } from '@/components/intelligence/SmartStayIntelligence';
import { AIChatbot } from '@/components/intelligence/AIChatbot';
import { AvailabilitySuggestions } from '@/components/intelligence/AvailabilitySuggestions';
import WeatherWidget from '@/components/weather/WeatherWidget';
import { Cloud } from 'lucide-react';

export default function RoomDetailsPage() {
  const { t } = useTranslation();
  const { openShareModal } = useShareModal();
  const params = useParams();
  const router = useRouter();
  const { user, token } = useAuth();

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean, id?: string}>({
    message: '', type: 'info', visible: false, id: 'room-details-toast'
  });

  const { data: bookedDates = [] } = useQuery({
    queryKey: ['room-booked-dates', params?.id],
    queryFn: async () => {
      const response = await api.get(`/rooms/${params?.id}/booked-dates`);
      return response.data.blocked_dates || [];
    },
    enabled: !!params?.id
  });

  const { data: room, isLoading: loading } = useQuery({
    queryKey: ['room', params?.id],
    queryFn: async () => {
      const res = await api.get(`/rooms/${params?.id}`);
      return res.data?.data || res.data;
    },
    enabled: !!params?.id
  });

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    
    // Parse dates robustly - handle both URL format and date input format
    let start: Date, end: Date;
    
    try {
      // Try parsing as ISO format first (from URL params)
      start = new Date(checkIn);
      end = new Date(checkOut);
      
      // If invalid, try parsing as date input format (YYYY-MM-DD)
      if (isNaN(start.getTime()) && checkIn.includes('/')) {
        const [year, month, day] = checkIn.split('-').map(Number);
        start = new Date(year, month - 1, day);
      }
      
      if (isNaN(end.getTime()) && checkOut.includes('/')) {
        const [year, month, day] = checkOut.split('-').map(Number);
        end = new Date(year, month - 1, day);
      }
    } catch (error) {
      console.error('Date parsing error:', error);
      return 0;
    }
    
    // Validate dates are valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return 0;
    }
    
    // Validate that check-out is after check-in
    if (end.getTime() <= start.getTime()) {
      return 0;
    }
    
    const diff = end.getTime() - start.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [checkIn, checkOut]);

  const totalBasePrice = useMemo(() => (room?.price_per_night || 0) * nights, [room, nights]);
  const cleaningFee = room?.cleaning_fee || 0;
  const serviceFee = room?.price_per_night === 0 ? 0 : 25; // No service fee for FREE rooms
  const luxuryTax = room?.price_per_night === 0 ? 0 : 45; // No tax for FREE rooms
  const total = totalBasePrice + cleaningFee + serviceFee + luxuryTax;

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true });
  };

  const isDateBooked = (dateStr: string) => {
    return bookedDates.includes(dateStr);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const handleDateChange = (dateType: 'checkIn' | 'checkOut', value: string) => {
    if (isDateBooked(value)) {
      showToast('This date is already booked', 'error');
      return;
    }
    
    if (dateType === 'checkIn') {
      setCheckIn(value);
      // Reset checkout if it's before new check-in
      if (checkOut && new Date(value) >= new Date(checkOut)) {
        setCheckOut('');
      }
    } else {
      setCheckOut(value);
    }
  };

  const handleShare = () => {
    openShareModal({
      roomName: room.title || room.name,
      roomId: room.id,
      roomImage: room.images?.[0]?.url || room.images?.[0]?.image_url,
      location: room.location || room.address,
      rating: room.avg_rating || room.avgRating,
      reviews: room.reviews?.length,
      bedrooms: room.bedrooms,
      beds: room.beds || room.bedrooms,
      baths: room.baths,
      type: 'room'
    });
  };

  const handleBookingStart = () => {
    if (!checkIn || !checkOut || nights <= 0) {
      showToast("Please select your travel dates first.", "info");
      return;
    }

    const checkoutPath = `/checkout/${room?.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(checkoutPath)}`);
      return;
    }
    router.push(checkoutPath);
  };

  const handleContactHost = () => {
    if (!user) return router.push(`/login?redirect=${encodeURIComponent('/chat')}`);
    router.push(`/chat?otherUserId=${room.host?.id || room.owner?.id}&context_id=${room.id}`);
  };

  if (loading) return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
    </div>
  );

  if (!room) notFound();

  return (
    <>
    <div className="min-h-screen bg-bnb-dark pt-24 md:pt-32 pb-20 md:pb-20 px-4 sm:px-6 md:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <Toast id={toast.id || 'room-details-toast'} isVisible={toast.visible} message={toast.message} type={toast.type} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
        <Link href="/rooms" className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-all font-bold text-[10px] uppercase tracking-widest">
          <ChevronLeft size={14} /> Back to explore
        </Link>
        <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
          <FavoriteButton
            itemId={room.id}
            itemType="room"
            itemName={room.title || room.name}
            itemImage={room.images?.[0]?.url || room.images?.[0]?.image_url}
            location={room.location || room.address}
            rating={room.avg_rating || room.avgRating}
            reviews={room.reviews?.length}
            price={room.price_per_night}
            showText={false}
            size="sm"
            className="px-3 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl glass-panel border-white/5 text-[10px] font-bold uppercase tracking-widest"
          />
          <button onClick={handleShare} className="flex items-center gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl glass-panel border-white/5 text-bnb-silver hover:text-bnb-accent transition-all text-[10px] font-bold uppercase tracking-widest">
            <Share2 size={14} /> <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 md:gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Gallery */}
          <div className="space-y-3 sm:space-y-4" id="photos">
            <div className="aspect-[16/9] rounded-[24px] sm:rounded-[40px] md:rounded-[48px] overflow-hidden glass-panel border-white/5 relative group">
              <Image 
                src={room.images?.[activeImage]?.url || room.images?.[activeImage]?.image_url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&h=900&fit=crop'} 
                alt={room.title || room.name}
                fill
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
              />
              
              {/* Show all photos button - Hearth style */}
              {room.images && room.images.length > 1 && (
                <div className="absolute bottom-6 right-6">
                  <button 
                    onClick={() => {
                      // Scroll to the photo gallery section
                      const galleryElement = document.getElementById('photos');
                      if (galleryElement) {
                        galleryElement.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-black/60 backdrop-blur-sm rounded-lg border border-white/10 hover:bg-black/80 transition-colors"
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-white">
                        <path fillRule="evenodd" d="M3 11.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>
                      </svg>
                    </div>
                    <span className="text-white text-sm font-medium">Show all photos</span>
                  </button>
                </div>
              )}
              
              {room.isGuestFavorite && (
                <div className="absolute top-8 left-8 flex items-center gap-2 px-5 py-2.5 bg-bnb-accent rounded-full text-[10px] font-bold text-bnb-cream uppercase tracking-widest shadow-2xl animate-in slide-in-from-left-4 duration-500">
                  <Award size={14} /> Guest Favorite
                </div>
              )}
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {room.images?.map((img: any, i: number) => (
                <button key={i} onClick={() => setActiveImage(i)} className={clsx("w-28 h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition-all relative", activeImage === i ? "border-bnb-accent scale-105" : "border-transparent opacity-50 hover:opacity-100")}>
                  <Image 
                    src={img.url || img.image_url} 
                    alt={`Preview ${i + 1}`}
                    fill
                    className="w-full h-full object-cover"
                    sizes="112px"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Title & Stats */}
          <div className="space-y-4 sm:space-y-6">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-bnb-cream tracking-tighter leading-[1.1] sm:leading-[0.9]">{room.title || room.name}</h1>
            <div className="flex flex-wrap items-center gap-3 sm:gap-6 md:gap-8 text-bnb-silver/60">
              <div className="flex items-center gap-2 sm:gap-3 py-1.5 sm:py-2 px-3 sm:px-4 bg-white/5 rounded-full">
                <Users size={16} className="text-bnb-accent sm:w-[18px] sm:h-[18px]" />
                <span className="font-medium text-xs sm:text-sm">{room.max_guests || room.capacity} guests</span>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 py-1.5 sm:py-2 px-3 sm:px-4 bg-white/5 rounded-full">
                <ShieldCheck size={16} className="text-bnb-accent sm:w-[18px] sm:h-[18px]" />
                <span className="font-medium text-xs sm:text-sm">{room.bedrooms} bedrooms</span>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 py-1.5 sm:py-2 px-3 sm:px-4 bg-white/5 rounded-full">
                <Waves size={16} className="text-bnb-accent sm:w-[18px] sm:h-[18px]" />
                <span className="font-medium text-xs sm:text-sm">{room.baths} baths</span>
              </div>
              <div className="flex items-center gap-2">
                <Star size={16} className="text-bnb-accent fill-bnb-accent sm:w-[18px] sm:h-[18px]" />
                <span className="text-xs sm:text-sm font-bold text-bnb-cream">{room.avgRating?.toFixed(1) || 'N/A'} · <Link href={`/rooms/${room.id}/reviews`} className="underline hover:text-bnb-accent">{room.reviews?.length || 0} reviews</Link></span>
              </div>
            </div>
          </div>

          {/* FLAGSHIP: Smart Stay Intelligence™ Integration */}
          <section className="space-y-6">
              <h3 className="text-sm font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Advanced Stay Prediction</h3>
              <SmartStayIntelligence roomId={room.id} mode="client" />
          </section>

          {/* Trust Badge Section */}
          <div className="p-8 rounded-[40px] bg-white/[0.02] border border-white/5 flex flex-wrap gap-8 items-center">
             <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                   <ShieldCheck size={24} />
                </div>
                <div>
                   <p className="text-xs font-bold text-bnb-cream uppercase tracking-wider">Trust Score</p>
                   <p className="text-xl font-black text-bnb-accent">{room.owner?.trust_score || 0}%</p>
                </div>
             </div>
             {room.owner?.is_verified && (
                <div className="flex items-center gap-3">
                   <div className="w-12 h-12 rounded-2xl bg-success/10 flex items-center justify-center text-success">
                      <Verified size={24} />
                   </div>
                   <div>
                      <p className="text-xs font-bold text-bnb-cream uppercase tracking-wider">Identity</p>
                      <p className="text-sm font-bold text-bnb-silver/60">Fully Verified</p>
                   </div>
                </div>
             )}
             <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-info/10 flex items-center justify-center text-info">
                   <Sparkles size={24} />
                </div>
                <div>
                   <p className="text-xs font-bold text-bnb-cream uppercase tracking-wider">Reliability</p>
                   <p className="text-sm font-bold text-bnb-silver/60">0 Cancellations</p>
                </div>
             </div>
          </div>

          <div className="h-[1px] w-full bg-white/5" />

          {/* Outcome Highlights */}
          {room.experience_tags && room.experience_tags.length > 0 && (
            <div className="space-y-6">
                <h3 className="text-sm font-bold text-bnb-silver/40 uppercase tracking-[0.2em]">Designed for your outcomes</h3>
                <div className="grid md:grid-cols-3 gap-4">
                    {room.experience_tags.map((tag: string) => (
                        <div key={tag} className="p-6 rounded-[32px] glass-panel border-white/5 flex flex-col gap-4">
                            {tag === 'remote-work' && <Briefcase className="text-bnb-accent" />}
                            {tag === 'wellness' && <Zap className="text-bnb-accent" />}
                            <p className="font-bold text-bnb-cream capitalize">{tag.replace('-', ' ')}</p>
                        </div>
                    ))}
                </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-bnb-cream tracking-tighter">About this space</h2>
            <p className="text-bnb-silver/60 leading-relaxed text-xl whitespace-pre-line">{room.about_space || room.description}</p>
          </div>

          {/* Weather & Climate Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Cloud className="text-bnb-accent" size={20} />
              <h2 className="text-sm font-bold text-bnb-silver/40 uppercase tracking-[0.2em]">Weather & Climate</h2>
            </div>
            <p className="text-bnb-silver/60 text-sm">
              Check the weather conditions and plan your trip to {room.address || room.location || 'this location'}
            </p>
            {room.latitude && room.longitude ? (
              <WeatherWidget 
                latitude={room.latitude}
                longitude={room.longitude}
                locationName={room.address || room.location || room.name}
                showForecast={true}
                showRecommendations={true}
              />
            ) : (
              <div className="p-8 rounded-[32px] glass-panel border border-white/5 text-center">
                <MapPin className="w-8 h-8 text-bnb-silver/40 mx-auto mb-4" />
                <p className="text-bnb-silver/60 text-sm">Weather data will be available once location coordinates are set for this property.</p>
              </div>
            )}
          </div>

          {/* Rules & Policy Section */}
          <div className="p-10 rounded-[48px] glass-panel border-white/5 space-y-12">
            <div className="grid md:grid-cols-2 gap-16">
              <div className="space-y-8">
                <h3 className="text-2xl font-bold text-bnb-cream tracking-tight">House rules</h3>
                <div className="space-y-6">
                  {room.house_rules?.positive?.map((rule: string, i: number) => (
                    <div key={i} className="flex items-center gap-4 text-bnb-silver/60 text-base">
                      <Check className="text-success" size={20} /> <span className="font-medium">{rule}</span>
                    </div>
                  ))}
                  {room.house_rules?.negative?.map((rule: string, i: number) => (
                    <div key={i} className="flex items-center gap-4 text-error/80 text-base">
                      <Ban size={20} /> <span className="font-medium">{rule}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-8">
                <h3 className="text-2xl font-bold text-bnb-cream tracking-tight">Cancellation policy</h3>
                <div className="space-y-6">
                   <p className="text-base text-bnb-silver/60 leading-relaxed">{room.cancellation_policy || "Full refund for cancellations made within 48 hours of booking."}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews Preview */}
          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-bnb-cream tracking-tighter flex items-center gap-4">
                <Star className="text-bnb-accent fill-bnb-accent" /> {room.avgRating?.toFixed(1) || 'N/A'} · {room.reviews?.length || 0} Verified Reviews
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {room.reviews?.slice(0, 4).map((r: any, i: number) => (
                <div key={i} className="p-10 rounded-[40px] glass-panel border-white/5 space-y-6 group hover:bg-white/[0.02] transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full border-2 border-bnb-accent/20 overflow-hidden relative">
                        <Image 
                          src={r.user?.profile_picture_url || `https://ui-avatars.com/api/?name=${r.user?.name}`} 
                          alt={r.user?.name || 'User'}
                          fill
                          className="w-full h-full rounded-full object-cover"
                          sizes="48px"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                           <p className="font-bold text-bnb-cream">{r.user?.name}</p>
                           {r.user.is_verified && <Verified size={12} className="text-bnb-accent" />}
                        </div>
                        <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">Trust: {r.user?.trust_score || 0}%</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-lg text-bnb-silver/60 leading-relaxed italic">&ldquo;{r.comment}&rdquo;</p>

                  {r.sentiment && (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider
                      ${
                        r.sentiment === 'POSITIVE' ? 'bg-success/10 text-success border border-success/20' :
                        r.sentiment === 'NEGATIVE' ? 'bg-error/10 text-error border border-error/20' :
                        'bg-white/5 text-bnb-silver/50 border border-white/10'
                      }`}
                    >
                      {r.sentiment === 'POSITIVE' ? <SmilePlus size={9} /> : r.sentiment === 'NEGATIVE' ? <Frown size={9} /> : <Meh size={9} />}
                      {r.sentiment.charAt(0) + r.sentiment.slice(1).toLowerCase()}
                    </span>
                  )}

                  {r.host_replies?.map((reply: any) => (
                    <div key={reply.id} className="mt-4 p-4 rounded-2xl bg-bnb-accent/5 border-l-2 border-bnb-accent">
                        <p className="text-xs font-bold text-bnb-accent uppercase mb-1">Host Reply</p>
                        <p className="text-sm text-bnb-silver/80">{reply.content}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <Link href={`/rooms/${room.id}/reviews`}>
               <Button variant="ghost" className="w-full h-16 border border-white/5 bg-white/5 rounded-3xl text-bnb-silver hover:text-bnb-accent font-bold uppercase tracking-widest text-xs transition-all">Show all {room.reviews?.length} reviews</Button>
            </Link>
          </div>

          {/* Host Info */}
          <div className="p-12 rounded-[56px] glass-panel border-bnb-accent/10 bg-bnb-accent/[0.02] flex flex-col md:flex-row gap-12 items-center">
             <div className="w-32 h-32 rounded-full border-4 border-bnb-accent/30 p-1 bg-bnb-dark relative">
                <Image 
                  src={room.owner?.profile_picture_url || `https://ui-avatars.com/api/?name=${room.owner?.name || 'Unknown'}&background=EB5E28&color=fff`} 
                  alt={room.owner?.name || 'Host'}
                  fill
                  className="w-full h-full rounded-full object-cover"
                  sizes="128px"
                />
             </div>
             <div className="flex-1 text-center md:text-left space-y-6">
                <div>
                  <div className="flex items-center justify-center md:justify-start gap-3">
                     <h3 className="text-4xl font-black text-bnb-cream tracking-tighter">Hosted by {room.owner?.business_name || room.owner?.name}</h3>
                     {room.owner?.is_superhost && <Award className="text-bnb-accent" size={32} />}
                  </div>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-3">
                    <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest border border-white/5">Trust Score: {room.owner?.trust_score || 0}%</span>
                    <span className="px-3 py-1 bg-bnb-accent/10 rounded-full text-[10px] font-bold text-bnb-accent uppercase tracking-widest border border-bnb-accent/10">Identified</span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
                   <button onClick={handleContactHost} className="flex items-center gap-3 px-10 py-5 rounded-2xl bg-bnb-accent text-bnb-cream text-sm font-bold shadow-2xl shadow-bnb-accent/30 hover:scale-105 active:scale-95 transition-all">
                      <MessageCircle size={20} /> Chat with Host
                   </button>
                </div>
             </div>
          </div>
        </div>

        {/* Floating Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 glass-panel p-10 rounded-[48px] border-white/10 shadow-2xl bg-bnb-dark/60 backdrop-blur-3xl">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-5xl font-black text-bnb-cream tracking-tighter">${room.price_per_night}</p>
                <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-[0.2em] mt-1">{t('common.per_night')}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-bnb-accent">
                  <Star size={16} className="fill-bnb-accent" />
                  <span className="text-lg font-bold">{room.avgRating?.toFixed(1) || 'N/A'}</span>
                </div>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase underline tracking-tighter">{room.reviews?.length || 0} verified reviews</p>
              </div>
            </div>

            <div className="space-y-4 mb-10">
              <div className="w-full">
                <ModernDatePicker 
                  checkIn={checkIn}
                  checkOut={checkOut}
                  onCheckInChange={(date) => handleDateChange('checkIn', date)}
                  onCheckOutChange={(date) => handleDateChange('checkOut', date)}
                  className="w-full"
                />
              </div>
              <div className="bg-white/5 border border-white/5 rounded-[24px] p-5 flex items-center justify-between">
                <div>
                  <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-[0.2em] block mb-1">Travelers</label>
                  <span className="text-sm font-bold text-bnb-cream">{guests} Guest{guests > 1 ? 's' : ''}</span>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-silver hover:bg-bnb-accent hover:text-bnb-cream transition-all font-bold">-</button>
                  <button onClick={() => setGuests(Math.min(room.capacity, guests + 1))} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-silver hover:bg-bnb-accent hover:text-bnb-cream transition-all font-bold">+</button>
                </div>
              </div>
            </div>

            {/* Show booked dates warning */}
            {bookedDates.length > 0 && (
              <div className="p-4 rounded-[24px] bg-warning/10 border border-warning/20 flex gap-3">
                <Info size={16} className="text-brand-accent shrink-0" />
                <p className="text-xs text-brand-accent/80 leading-relaxed font-medium">
                  Some dates are already booked. Unavailable dates are disabled for selection.
                </p>
              </div>
            )}

            {nights > 0 ? (
              <div className="space-y-5 py-8 border-y border-white/5 mb-10 animate-in fade-in slide-in-from-top-4">
                <div className="flex justify-between text-base text-bnb-silver/60 font-medium">
                  <span>Stay duration ({nights} nights)</span>
                  <span className="font-bold text-bnb-cream">${totalBasePrice}</span>
                </div>
                <div className="flex justify-between text-base text-bnb-silver/60 font-medium">
                  <span>Cleaning Fee</span>
                  <span className="font-bold text-bnb-cream">${cleaningFee}</span>
                </div>
                <div className="flex justify-between text-base text-bnb-silver/60 font-medium">
                  <span>Service Fee</span>
                  <span className="font-bold text-bnb-cream">${serviceFee}</span>
                </div>
                <div className="flex justify-between text-base text-bnb-silver/60 font-medium">
                  <span>Luxury Tax</span>
                  <span className="font-bold text-bnb-cream">${luxuryTax}</span>
                </div>
                <div className="flex justify-between text-2xl font-black text-bnb-cream pt-6 border-t border-white/10 mt-2 tracking-tighter">
                  <span>Total (All fees included)</span>
                  <span className="text-bnb-accent">${total}</span>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-[32px] bg-bnb-accent/[0.03] border border-bnb-accent/10 mb-10 flex gap-4">
                 <Info size={20} className="text-bnb-accent shrink-0" />
                 <p className="text-xs text-bnb-silver/60 leading-relaxed font-medium">Choose your dates to see final pricing inclusive of all premium services and fees.</p>
              </div>
            )}

            <Button onClick={handleBookingStart} className="btn-primary w-full h-20 text-xl font-black group shadow-[0_20px_50px_rgba(235,94,40,0.3)] rounded-[24px]">
              {nights > 0 ? "Reserve Outcome" : "Confirm Availability"}
              <ChevronRight className="ml-2 group-hover:translate-x-2 transition-transform" />
            </Button>

            {/* AI Availability Suggestions */}
            {room && (
              <div className="mt-6">
                <AvailabilitySuggestions
                  roomId={String(room.id)}
                  title={room.title || room.name}
                  location={room.location}
                  pricePerNight={room.price_per_night}
                  category={room.category}
                  bookedDates={bookedDates}
                />
              </div>
            )}

            <div className="mt-8 flex items-center justify-center gap-2">
               <ShieldCheck size={14} className="text-success" />
               <p className="text-[10px] text-bnb-silver/30 uppercase font-bold tracking-[0.2em]">Global Trust Protection</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Room-context-aware AI Chatbot — overrides the global one with property info */}
    {room && (
      <AIChatbot
        roomContext={{
          title: room.name || room.title,
          location: room.location,
          price_per_night: room.price_per_night,
          category: room.category,
          amenities: room.amenities,
          capacity: room.capacity,
        }}
      />
    )}
    </>
  );
}
