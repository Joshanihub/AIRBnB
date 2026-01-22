import React from 'react';
import Link from 'next/link';
import { Room } from '@/types';
import { Button } from '../ui/Button';
import { ArrowRight, Star } from 'lucide-react';

interface RoomCardProps {
  room: Room;
}

export const RoomCard = ({ room }: RoomCardProps) => {
  return (
    <div className="group glass-card-premium overflow-hidden border-white/5 h-full flex flex-col">
      {/* Visual Anchor - Image area now leads to details */}
      <Link href={`/rooms/${room.id}`} className="relative h-64 overflow-hidden block">
        {room.images && room.images.length > 0 ? (
          <img 
            src={room.images[0]} 
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
          />
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center text-bnb-silver/20 font-bold uppercase tracking-widest text-xs">
            No Preview Image
          </div>
        )}
        <div className="absolute top-4 right-4 bg-bnb-dark/80 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-sm font-bold shadow-2xl text-bnb-cream">
          ${room.price_per_night} <span className="text-bnb-silver/60 font-medium text-[10px] uppercase ml-1">/ night</span>
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg">
           <Star className="w-3 h-3 text-bnb-accent fill-bnb-accent" />
           <span className="text-[10px] font-bold text-bnb-cream">4.9 Verified</span>
        </div>
      </Link>

      <div className="p-8 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <Link href={`/rooms/${room.id}`}>
            <h3 className="text-xl font-bold text-bnb-cream tracking-tight group-hover:text-bnb-accent transition-colors">{room.name}</h3>
          </Link>
          <div className={room.is_active ? 'status-badge badge-success' : 'status-badge badge-error'}>
            {room.is_active ? 'Available' : 'Sold Out'}
          </div>
        </div>
        <p className="text-bnb-silver/60 text-sm mb-6 line-clamp-2 leading-relaxed font-medium">{room.description || 'Experience ultimate luxury in our well-appointed coastal suite with premium amenities.'}</p>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {room.services?.slice(0, 3).map(service => (
            <span key={service.id} className="text-[10px] bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
              {service.name}
            </span>
          )) || (
            <span className="text-[10px] text-bnb-silver/30 italic">Elite Collection</span>
          )}
        </div>

        {/* Buttons Action Logic - Both direct to the selection process on detail page */}
        <div className="flex gap-4 mt-auto">
          <Link href={`/rooms/${room.id}`} className="flex-1">
            <Button variant="ghost" className="btn-glass w-full py-3 text-xs uppercase tracking-widest font-bold">
              View Info
            </Button>
          </Link>
          {room.is_active && (
            <Link href={`/rooms/${room.id}`} className="flex-1">
              <Button className="btn-primary w-full py-3 text-xs uppercase tracking-widest font-bold group/btn">
                Book Now
                <ArrowRight className="w-3 h-3 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
