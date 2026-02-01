import React from 'react';
import Link from 'next/link';
import { Room } from '@/types';
import { Button } from '../ui/Button';
import { ArrowRight, Star, Heart, Share2, MapPin } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useShareModal } from '@/hooks/useShareModal';
import axios from 'axios';

interface RoomCardProps {
  room: Room;
  showSaveButton?: boolean;
  showShareButton?: boolean;
}

export const RoomCard = ({ room, showSaveButton = true, showShareButton = true }: RoomCardProps) => {
  const { token } = useAuth();
  const { openShareModal } = useShareModal();
  const [isSaved, setIsSaved] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    // Check if room is saved (would need to be implemented in backend)
    setIsSaved(room.is_saved || false);
  }, [room]);

  const handleSaveToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!token) {
      // Redirect to login
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }

    setIsSaving(true);
    try {
      const response = await axios.post(
        `http://localhost:5000/api/v1/rooms/${room.id}/save`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsSaved(response.data.saved);
    } catch (error) {
      console.error('Error toggling save:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openShareModal({
      roomName: room.name,
      roomId: room.id,
      roomImage: room.images?.[0]
    });
  };
  return (
    <div className="group glass-card-premium overflow-hidden border-white/5 h-full flex flex-col">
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
        
        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          {showShareButton && (
            <button
              onClick={handleShare}
              className="w-10 h-10 bg-bnb-dark/80 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center text-bnb-cream hover:bg-bnb-accent transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
          {showSaveButton && (
            <button
              onClick={handleSaveToggle}
              disabled={isSaving}
              className={`w-10 h-10 bg-bnb-dark/80 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center transition-all ${
                isSaved ? 'bg-red-500 border-red-500' : 'hover:bg-bnb-accent'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : 'text-bnb-cream'}`} />
            </button>
          )}
        </div>
        
        <div className="absolute top-4 left-4 bg-bnb-dark/80 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-sm font-bold shadow-2xl text-bnb-cream">
          ${room.price_per_night} <span className="text-bnb-silver/60 font-medium text-[10px] uppercase ml-1">/ night</span>
        </div>
        
        {room.isGuestFavorite && (
          <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg">
             <Star className="w-3 h-3 text-bnb-accent fill-bnb-accent" />
             <span className="text-[10px] font-bold text-bnb-cream">Guest Favorite</span>
          </div>
        )}
        
        {room.avgRating && (
          <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg">
             <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
             <span className="text-[10px] font-bold text-bnb-cream">{room.avgRating.toFixed(1)}</span>
          </div>
        )}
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
        
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-3 h-3 text-bnb-silver/40" />
          <p className="text-bnb-silver/40 text-sm">{room.address || 'Location available'}</p>
        </div>
        
        <p className="text-bnb-silver/60 text-sm mb-6 line-clamp-2 leading-relaxed font-medium">{room.description || 'Find a place that fits your plans with this unique stay.'}</p>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {room.services?.slice(0, 3).map(service => {
            return (
              <span key={service.id} className="text-[10px] bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
                {service.name}
              </span>
            );
          })}
          {room.capacity && (
            <span className="text-[10px] bg-bnb-accent/10 border border-bnb-accent/20 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-accent tracking-wider">
              {room.capacity} Guests
            </span>
          )}
          {room.bedrooms && (
            <span className="text-[10px] bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
              {room.bedrooms} Beds
            </span>
          )}
          {(!room.services || room.services.length === 0) && (
            <span className="text-[10px] text-bnb-silver/30 italic">Featured stay</span>
          )}
        </div>

        {/* Buttons Action Logic */}
        <div className="flex gap-4 mt-auto">
          <Link href={`/rooms/${room.id}`} className="flex-1">
            <Button variant="ghost" className="btn-glass w-full py-3 text-xs uppercase tracking-widest font-bold">
              View Details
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
