'use client';

import { useState, useEffect } from 'react';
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
  Calendar
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { Button } from '@/components/ui/Button';

export default function RoomDetailsPage({ params }: { params: { id: string } }) {
  const { data: rooms, isLoading } = useAdminData(adminApiService.getRooms);
  const room = rooms?.find((r) => r.id === parseInt(params.id));
  const [isLocating, setIsLocating] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-40 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-bnb-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!room) {
    notFound();
  }

  const amenityIcons: Record<string, React.ReactNode> = {
    'WiFi': <Wifi className="w-5 h-5" />,
    'Gym': <Dumbbell className="w-5 h-5" />,
    'AC': <Wind className="w-5 h-5" />,
    'Bar': <Utensils className="w-5 h-5" />,
    'BBQ': <Flame className="w-5 h-5" />,
  };

  const handleGetDirections = () => {
    setIsLocating(true);
    
    // Check for user location
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLocating(false);
          const { latitude, longitude } = position.coords;
          // Destination coordinates from room data
          const destLat = room.latitude || -1.286389; // Fallback or real data
          const destLng = room.longitude || 36.817223;
          
          const url = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${destLat},${destLng}&travelmode=driving`;
          window.open(url, '_blank');
        },
        (error) => {
          setIsLocating(false);
          // If denied, just open maps with destination only
          const destLat = room.latitude || -1.286389;
          const destLng = room.longitude || 36.817223;
          const url = `https://www.google.com/maps/search/?api=1&query=${destLat},${destLng}`;
          window.open(url, '_blank');
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <Link 
        href="/rooms" 
        className="group inline-flex items-center gap-2 text-bnb-silver/60 hover:text-bnb-accent transition-colors mb-10 font-bold text-sm uppercase tracking-widest"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Gallery
      </Link>
      
      <div className="grid lg:grid-cols-5 gap-16">
        {/* Gallery Column */}
        <div className="lg:col-span-3 space-y-6">
          <div className="aspect-[16/9] rounded-[40px] overflow-hidden glass-panel border-white/5 relative group">
            <img 
              src={room.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'} 
              alt={room.name} 
              className="w-full h-full object-cover transition duration-1000 group-hover:scale-105" 
            />
            <div className="absolute top-6 right-6 px-4 py-2 bg-bnb-dark/80 backdrop-blur-md rounded-2xl border border-white/10 text-bnb-accent font-bold">
              ${room.price_per_night} / night
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="aspect-square rounded-[32px] overflow-hidden glass-panel border-white/5">
                <img src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b" className="w-full h-full object-cover opacity-80" />
            </div>
            <div className="aspect-square rounded-[32px] overflow-hidden glass-panel border-white/5">
                 <img src="https://images.unsplash.com/photo-1596464716127-f2a82984de30" className="w-full h-full object-cover opacity-80" />
            </div>
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-2 space-y-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full text-[10px] font-bold text-bnb-accent uppercase tracking-widest">
                Coastal View
              </span>
              <div className="flex items-center gap-1 text-bnb-accent">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-bold text-bnb-cream">4.9</span>
              </div>
            </div>
            <h1 className="text-5xl font-bold text-bnb-cream tracking-tighter mb-4">{room.name}</h1>
            <div className="flex items-center gap-2 text-bnb-silver/40">
              <MapPin className="w-5 h-5 text-bnb-accent" />
              <span className="font-medium">{room.address || 'Mombasa, North Coast'}</span>
            </div>
          </div>

          <div className="glass-panel p-8 rounded-[32px] border-white/5">
            <h2 className="text-lg font-bold text-bnb-cream mb-6">Property Overview</h2>
            <div className="grid grid-cols-2 gap-y-6">
              {room.services?.map((service) => (
                <div key={service.id} className="flex items-center gap-4 text-bnb-silver/80 group">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-bnb-accent group-hover:bg-bnb-accent/20 transition-colors">
                    {amenityIcons[service.name] || <ShieldCheck className="w-5 h-5" />}
                  </div>
                  <span className="text-sm font-bold">{service.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-bnb-cream px-2">Description</h2>
            <p className="text-bnb-silver/60 leading-relaxed px-2">
              {room.description || "Indulge in the ultimate coastal experience. This master suite offers panoramic ocean views, contemporary African decor, and seamless indoor-outdoor living spaces designed for the discerning traveler."}
            </p>
          </div>

          <div className="glass-panel p-8 rounded-[32px] border-bnb-accent/10 bg-bnb-accent/[0.02]">
            <div className="flex items-center justify-between mb-8">
               <div>
                  <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-1">Price per stay</p>
                  <p className="text-3xl font-bold text-bnb-cream">${room.price_per_night}</p>
               </div>
               <div className="text-right">
                  <div className="inline-flex items-center gap-2 text-green-400 bg-green-500/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-green-500/20">
                     <ShieldCheck className="w-3 h-3" /> All inclusive
                  </div>
               </div>
            </div>
            
            <div className="space-y-4">
                <Link href={`/checkout/${room.id}`} className="block">
                    <Button className="btn-primary w-full h-16 text-lg">
                        Reserve Now
                    </Button>
                </Link>
                
                <Button 
                    variant="ghost" 
                    onClick={handleGetDirections}
                    disabled={isLocating}
                    className="btn-glass w-full h-16 gap-3 text-bnb-cream border-white/5"
                >
                    <Navigation className={`w-5 h-5 ${isLocating ? 'animate-pulse' : ''}`} />
                    {isLocating ? 'Calculating Route...' : 'Get Directions'}
                </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
