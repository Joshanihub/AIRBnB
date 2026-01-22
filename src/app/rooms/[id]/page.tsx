'use client';

import { useState, useMemo } from 'react';
import { 
  Wifi, 
  Dumbbell, 
  Wind, 
  Utensils, 
  Flame, 
  MapPin, 
  Star, 
  ChevronLeft, 
  Navigation,
  ShieldCheck,
  Calendar,
  Users,
  ChevronRight,
  Info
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

  // Booking Selection State
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [isLocating, setIsLocating] = useState(false);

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

  const totalBasePrice = useMemo(() => {
    return (room?.price_per_night || 0) * nights;
  }, [room, nights]);

  const handleBookingStart = () => {
    if (!user) {
      // Rule: Redirect to login then back here
      router.push(`/login?redirect=/rooms/${params.id}`);
      return;
    }
    if (!checkIn || !checkOut || nights <= 0) {
      alert("Please select valid dates to continue.");
      return;
    }
    // Proceed to final confirmation/payment with selected preferences
    router.push(`/checkout/${room?.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
  };

  if (isLoading) return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
    </div>
  );

  if (!room) notFound();

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <Link href="/rooms" className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-all mb-10 font-bold text-[10px] uppercase tracking-widest">
        <ChevronLeft size={14} /> Back to Discovery
      </Link>

      <div className="grid lg:grid-cols-3 gap-16">
        {/* Gallery & Description */}
        <div className="lg:col-span-2 space-y-12">
          <div className="aspect-video rounded-[40px] overflow-hidden glass-panel border-white/5 relative group">
            <img src={room.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt={room.name} />
            <div className="absolute top-6 left-6 px-4 py-2 bg-bnb-accent rounded-full text-[10px] font-bold text-bnb-cream uppercase tracking-widest">Elite Collection</div>
          </div>

          <div className="space-y-6">
            <h1 className="text-5xl font-bold text-bnb-cream tracking-tighter leading-tight">{room.name}</h1>
            <div className="flex items-center gap-6 text-bnb-silver/60">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-bnb-accent" />
                <span className="text-sm font-medium">{room.address || 'Coastal Region'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Star size={16} className="text-bnb-accent fill-bnb-accent" />
                <span className="text-sm font-bold text-bnb-cream">4.9 Verified</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8 rounded-[32px] border-white/5">
            <h2 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-8 border-b border-white/5 pb-4">Stay Experience</h2>
            <p className="text-bnb-silver/60 leading-relaxed mb-8">{room.description || "Indulge in the ultimate coastal luxury. This master suite offers panoramic ocean views and contemporary design."}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
               {room.services?.slice(0,6).map((s:any) => (
                 <div key={s.id} className="flex items-center gap-3 text-bnb-silver/40">
                    <ShieldCheck size={14} className="text-bnb-accent" />
                    <span className="text-xs font-bold uppercase">{s.name}</span>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Dynamic Booking Selector */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 glass-panel p-8 rounded-[40px] border-white/10 shadow-2xl bg-bnb-dark/40 backdrop-blur-2xl">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest mb-1">Nightly Rate</p>
                <p className="text-4xl font-bold text-bnb-cream tracking-tighter">${room.price_per_night}</p>
              </div>
              <div className="text-right text-green-400 font-bold text-[10px] uppercase tracking-widest bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                Instantly Confirmable
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                  <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest block mb-2">Check In</label>
                  <input
                    type="date"
                    className="bg-transparent text-bnb-cream text-xs font-bold outline-none w-full"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                  />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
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
                  <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest block mb-1">Total Guests</label>
                  <span className="text-xs font-bold text-bnb-cream">{guests} Adult{guests > 1 ? 's' : ''}</span>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-bnb-silver hover:bg-bnb-accent hover:text-bnb-cream transition-all">-</button>
                  <button onClick={() => setGuests(Math.min(room.capacity, guests + 1))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-bnb-silver hover:bg-bnb-accent hover:text-bnb-cream transition-all">+</button>
                </div>
              </div>
            </div>

            {nights > 0 && (
              <div className="space-y-3 py-6 border-y border-white/5 mb-8 animate-in fade-in zoom-in-95">
                <div className="flex justify-between text-xs text-bnb-silver/60">
                  <span>${room.price_per_night} x {nights} nights</span>
                  <span className="font-bold text-bnb-cream">${totalBasePrice}</span>
                </div>
                <div className="flex justify-between text-xs text-bnb-silver/60">
                  <span>Cleaning fee</span>
                  <span className="font-bold text-bnb-cream">$25</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-bnb-cream pt-2 border-t border-white/5 mt-2">
                  <span>Total</span>
                  <span className="text-bnb-accent">${totalBasePrice + 25}</span>
                </div>
              </div>
            )}

            <Button
              onClick={handleBookingStart}
              className="btn-primary w-full h-16 text-lg group shadow-xl shadow-bnb-accent/20"
            >
              Start Booking Process
              <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>

            <div className="mt-6 flex items-start gap-3 bg-bnb-accent/5 p-4 rounded-2xl border border-bnb-accent/10">
               <Info size={14} className="text-bnb-accent mt-0.5 shrink-0" />
               <p className="text-[10px] text-bnb-silver/60 leading-relaxed">
                 You won't be charged yet. This step selects your preferences and initiates the secure checkout flow.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
