'use client';

import { useState, useMemo, useEffect } from 'react';
import { 
  Wifi, 
  Dumbbell, 
  Wind, 
  Utensils, 
  Flame, 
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
  Clock,
  Ban,
  MessageCircle,
  Award
} from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { Button } from '@/components/ui/Button';
import { Room } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { clsx } from 'clsx';

export default function RoomDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { data: roomsResponse, isLoading } = useAdminData(adminApiService.getRooms);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const room = useMemo(() => {
    const roomsList = Array.isArray(roomsResponse) ? roomsResponse : roomsResponse?.data;
    if (!roomsList || !Array.isArray(roomsList)) return null;
    return roomsList.find((r: Room) => r.id === parseInt(params.id as string));
  }, [roomsResponse, params.id]);

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = end.getTime() - start.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [checkIn, checkOut]);

  const totalBasePrice = useMemo(() => (room?.price_per_night || 0) * nights, [room, nights]);
  const serviceFee = 25;
  const cleaningFee = 15;
  const total = totalBasePrice + serviceFee + cleaningFee;

  const handleBookingStart = () => {
    if (!user) {
      router.push(`/login?redirect=/rooms/${params.id}`);
      return;
    }
    if (!checkIn || !checkOut || nights <= 0) {
      alert("Please select your dates to continue.");
      return;
    }
    router.push(`/checkout/${room?.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
  };

  if (isLoading) return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
    </div>
  );

  if (!room) notFound();

  const reviews = [
    { name: "Sarah J.", date: "October 2023", text: "Incredible stay! The attention to detail and the digital controls made everything so easy. Highly recommend for a modern getaway.", rating: 5 },
    { name: "Michael K.", date: "September 2023", text: "Seamless check-in and beautiful views. The smart home features are a game changer.", rating: 5 }
  ];

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/rooms" className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-all font-bold text-[10px] uppercase tracking-widest">
          <ChevronLeft size={14} /> Back to explore
        </Link>
        <div className="flex gap-4">
          <button onClick={() => setIsFavorite(!isFavorite)} className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl glass-panel transition-all text-[10px] font-bold uppercase tracking-widest", isFavorite ? "text-red-500" : "text-bnb-silver hover:text-bnb-accent")}>
            <Heart size={14} fill={isFavorite ? "currentColor" : "none"} /> {isFavorite ? 'Saved' : 'Save'}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-bnb-silver hover:text-bnb-accent transition-all text-[10px] font-bold uppercase tracking-widest">
            <Share2 size={14} /> Share
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Gallery */}
          <div className="space-y-4">
            <div className="aspect-[16/9] rounded-[40px] overflow-hidden glass-panel border-white/5 relative">
              <img src={room.images?.[activeImage] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'} className="w-full h-full object-cover" alt={room.name} />
              <div className="absolute top-6 left-6 px-4 py-2 bg-bnb-accent rounded-full text-[10px] font-bold text-bnb-cream uppercase tracking-widest shadow-lg">Guest Favorite</div>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              {(room.images || ['https://images.unsplash.com/photo-1566073771259-6a8506099945']).map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={clsx("w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2 transition-all", activeImage === i ? "border-bnb-accent" : "border-transparent opacity-50 hover:opacity-100")}>
                  <img src={img} className="w-full h-full object-cover" alt="Preview" />
                </button>
              ))}
            </div>
          </div>

          {/* Intro */}
          <div className="space-y-6">
            <h1 className="text-5xl font-bold text-bnb-cream tracking-tighter leading-tight">{room.name}</h1>
            <div className="flex flex-wrap items-center gap-8 text-bnb-silver/60">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-bnb-accent" />
                <span className="text-sm font-medium">{room.capacity} guests · 1 bedroom · 1 bed · 1 bath</span>
              </div>
              <div className="flex items-center gap-2">
                <Star size={18} className="text-bnb-accent fill-bnb-accent" />
                <span className="text-sm font-bold text-bnb-cream">4.9 · 128 reviews</span>
              </div>
            </div>
          </div>

          <div className="h-[1px] w-full bg-white/5" />

          {/* Highlights */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0">
                <Award size={24} />
              </div>
              <div>
                <p className="font-bold text-bnb-cream text-sm">Superhost status</p>
                <p className="text-xs text-bnb-silver/40 mt-1">Experienced host with exceptional hospitality records.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <p className="font-bold text-bnb-cream text-sm">Self check-in</p>
                <p className="text-xs text-bnb-silver/40 mt-1">Access the property via smart lock at your convenience.</p>
              </div>
            </div>
          </div>

          <div className="h-[1px] w-full bg-white/5" />

          {/* Description */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">About this space</h2>
            <p className="text-bnb-silver/60 leading-relaxed text-lg">{room.description || "Experience refined comfort in this meticulously designed space. Every corner is curated to provide a balance of style and functionality, perfect for short-term escapes or business travel."}</p>
          </div>

          {/* Amenities */}
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">What this place offers</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
               {room.services?.map((s:any) => (
                 <div key={s.id} className="flex items-center gap-4 text-bnb-silver/60">
                    <ShieldCheck size={18} className="text-bnb-accent" />
                    <span className="text-sm font-medium">{s.name}</span>
                 </div>
               )) || (
                 <>
                   <div className="flex items-center gap-4 text-bnb-silver/60"><Wifi size={18} className="text-bnb-accent" /> <span className="text-sm font-medium">Fast WiFi</span></div>
                   <div className="flex items-center gap-4 text-bnb-silver/60"><Wind size={18} className="text-bnb-accent" /> <span className="text-sm font-medium">AC</span></div>
                   <div className="flex items-center gap-4 text-bnb-silver/60"><Utensils size={18} className="text-bnb-accent" /> <span className="text-sm font-medium">Kitchen</span></div>
                 </>
               )}
            </div>
          </div>

          <div className="h-[1px] w-full bg-white/5" />

          {/* Rules & Policy */}
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-bnb-cream tracking-tight">House rules</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-bnb-silver/60 text-sm">
                  <Clock size={16} /> <span>Check-in: After 3:00 PM</span>
                </div>
                <div className="flex items-center gap-3 text-bnb-silver/60 text-sm">
                  <Clock size={16} /> <span>Checkout: 11:00 AM</span>
                </div>
                <div className="flex items-center gap-3 text-bnb-silver/60 text-sm">
                  <Users size={16} /> <span>{room.capacity} guests maximum</span>
                </div>
                <div className="flex items-center gap-3 text-bnb-silver/60 text-sm text-red-400/60">
                  <Ban size={16} /> <span>No smoking or parties</span>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-bnb-cream tracking-tight">Cancellation policy</h2>
              <p className="text-sm text-bnb-silver/60 leading-relaxed">Full refund for cancellations made within 48 hours of booking, if the check-in date is at least 14 days away. 50% refund after that.</p>
              <button className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest border-b border-bnb-accent/20">Read more</button>
            </div>
          </div>

          <div className="h-[1px] w-full bg-white/5" />

          {/* Reviews */}
          <div className="space-y-10">
            <h2 className="text-2xl font-bold text-bnb-cream tracking-tight flex items-center gap-3">
              <Star className="text-bnb-accent fill-bnb-accent" /> 4.9 · 128 Reviews
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {reviews.map((r, i) => (
                <div key={i} className="p-8 rounded-[32px] glass-panel border-white/5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-bnb-cream">{r.name}</p>
                      <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">{r.date}</p>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(r.rating)].map((_, i) => <Star key={i} size={10} className="text-bnb-accent fill-bnb-accent" />)}
                    </div>
                  </div>
                  <p className="text-sm text-bnb-silver/60 leading-relaxed italic">"{r.text}"</p>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="w-full h-14 border border-white/5 bg-white/5 rounded-2xl text-bnb-silver hover:text-bnb-accent">Show all reviews</Button>
          </div>

          {/* Host Info */}
          <div className="p-10 rounded-[40px] glass-panel border-white/10 bg-bnb-accent/[0.02] flex flex-col md:flex-row gap-10 items-center">
             <div className="w-24 h-24 rounded-full border-4 border-bnb-accent/20 overflow-hidden shrink-0">
                <img src="https://ui-avatars.com/api/?name=Host&background=EB5E28&color=fff" className="w-full h-full object-cover" />
             </div>
             <div className="flex-1 text-center md:text-left space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-bnb-cream tracking-tight">Hosted by {room.owner?.business_name || 'Premium Host'}</h3>
                  <p className="text-xs text-bnb-silver/40 font-bold uppercase tracking-widest mt-1">Verified Stay Partner</p>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                   <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-bnb-accent text-bnb-cream text-xs font-bold shadow-lg shadow-bnb-accent/20">
                      <MessageCircle size={16} /> Contact host
                   </button>
                   <div className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/5 text-bnb-silver text-xs font-bold">
                      <award size={16} className="text-bnb-accent" /> Identity verified
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar Selector */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 glass-panel p-8 rounded-[40px] border-white/10 shadow-2xl bg-bnb-dark/40 backdrop-blur-2xl">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-4xl font-bold text-bnb-cream tracking-tighter">${room.price_per_night}</p>
                <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">per night</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-bnb-accent">
                  <Star size={14} className="fill-bnb-accent" />
                  <span className="text-sm font-bold">4.9</span>
                </div>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase underline">128 reviews</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 focus-within:border-bnb-accent transition-all">
                  <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest block mb-2">Check In</label>
                  <input
                    type="date"
                    className="bg-transparent text-bnb-cream text-xs font-bold outline-none w-full"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                  />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 focus-within:border-bnb-accent transition-all">
                  <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest block mb-2">Check Out</label>
                  <input
                    type="date"
                    className="bg-transparent text-bnb-cream text-xs font-bold outline-none w-full"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                  />
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest block mb-1">Guests</label>
                  <span className="text-xs font-bold text-bnb-cream">{guests} Guest{guests > 1 ? 's' : ''}</span>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-bnb-silver hover:bg-bnb-accent hover:text-bnb-cream transition-all">-</button>
                  <button onClick={() => setGuests(Math.min(room.capacity, guests + 1))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-bnb-silver hover:bg-bnb-accent hover:text-bnb-cream transition-all">+</button>
                </div>
              </div>
            </div>

            {nights > 0 ? (
              <div className="space-y-4 py-6 border-y border-white/5 mb-8 animate-in fade-in slide-in-from-top-4">
                <div className="flex justify-between text-sm text-bnb-silver/60">
                  <span>${room.price_per_night} x {nights} nights</span>
                  <span className="font-bold text-bnb-cream">${totalBasePrice}</span>
                </div>
                <div className="flex justify-between text-sm text-bnb-silver/60">
                  <span>Service fee</span>
                  <span className="font-bold text-bnb-cream">${serviceFee}</span>
                </div>
                <div className="flex justify-between text-sm text-bnb-silver/60">
                  <span>Cleaning fee</span>
                  <span className="font-bold text-bnb-cream">${cleaningFee}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-bnb-cream pt-4 border-t border-white/5 mt-2">
                  <span>Total</span>
                  <span className="text-bnb-accent">${total}</span>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-3xl bg-bnb-accent/5 border border-bnb-accent/10 mb-8 flex gap-3">
                 <Info size={16} className="text-bnb-accent shrink-0 mt-0.5" />
                 <p className="text-[10px] text-bnb-silver/60 leading-relaxed italic">Select your travel dates to see the final price breakdown including fees.</p>
              </div>
            )}

            <Button
              onClick={handleBookingStart}
              className="btn-primary w-full h-16 text-lg group shadow-xl shadow-bnb-accent/20"
            >
              {nights > 0 ? "Reserve Now" : "Check Availability"}
              <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>

            <p className="text-[10px] text-bnb-silver/30 text-center mt-6 uppercase font-bold tracking-[0.2em]">You won't be charged yet</p>
          </div>
        </div>
      </div>
    </div>
  );
}
