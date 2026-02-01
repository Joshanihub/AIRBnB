import React from 'react';
import Link from 'next/link';
import { Room } from '@/types';
import { Button } from '../ui/Button';
import { ArrowRight, Star, Heart, Share2, MapPin, Sparkles, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useShareModal } from '@/hooks/useShareModal';
import { useSubscription } from '@/hooks/useSubscription';
import api from '@/services/api';

interface RoomCardProps {
  room: Room;
  showSaveButton?: boolean;
  showShareButton?: boolean;
}

export const RoomCard = ({ room, showSaveButton = true, showShareButton = true }: RoomCardProps) => {
  const { token } = useAuth();
  const { hasFeature } = useSubscription();
  const { openShareModal } = useShareModal();
  const [isSaved, setIsSaved] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    setIsSaved(room.is_saved || false);
  }, [room]);

  const handleSaveToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!token) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }

    setIsSaving(true);
    try {
      const response = await api.post(`/rooms/${room.id}/save`, {});
      setIsSaved(response.data.saved);
    } catch (error) {
      console.error('Error toggling save:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const hasIntelligence = hasFeature('SMART_STAY_INTELLIGENCE_CLIENT');

  return (
    <div className="group glass-card-premium overflow-hidden border-white/5 h-full flex flex-col relative">
      <Link href={`/rooms/${room.id}`} className="relative h-64 overflow-hidden block">
        {room.images && room.images.length > 0 ? (
          <img 
            src={(room.images[0] as any).image_url || room.images[0]}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
          />
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center text-bnb-silver/20 font-bold uppercase tracking-widest text-xs">
            No Preview Image
          </div>
        )}
        
        {/* Intelligence Preview - LOSS AVERSION PSYCHOLOGY */}
        {!hasIntelligence && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 group/intel">
                <Sparkles size={12} className="text-bnb-accent animate-pulse" />
                <span className="text-[10px] font-black text-white uppercase tracking-widest">AI Insight Available</span>
                <div className="absolute left-0 top-full mt-2 w-48 p-3 bg-bnb-dark rounded-xl border border-white/10 opacity-0 group-hover/intel:opacity-100 transition-opacity z-50 pointer-events-none">
                    <p className="text-[9px] text-bnb-silver/60 leading-relaxed">
                        Upgrade to <span className="text-bnb-accent font-bold">Premium</span> to unlock 98% accurate match scores and value analysis for this stay.
                    </p>
                </div>
            </div>
        )}

        <div className="absolute top-4 right-4 flex gap-2">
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
        
        <div className="absolute bottom-4 left-4 bg-bnb-dark/80 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-sm font-bold shadow-2xl text-bnb-cream">
          ${room.price_per_night} <span className="text-bnb-silver/60 font-medium text-[10px] uppercase ml-1">/ night</span>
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
        
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-3 h-3 text-bnb-silver/40" />
          <p className="text-bnb-silver/40 text-sm truncate">{room.address || 'Global Destination'}</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 mt-4">
          {room.experience_tags?.slice(0, 2).map(tag => (
            <span key={tag} className="text-[10px] bg-bnb-accent/10 border border-bnb-accent/20 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-accent tracking-wider">
              {tag.replace('-', ' ')}
            </span>
          ))}
          {room.capacity && (
            <span className="text-[10px] bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
              {room.capacity} Guests
            </span>
          )}
        </div>

        <div className="flex gap-4 mt-auto">
          <Link href={`/rooms/${room.id}`} className="flex-1">
            <Button variant="ghost" className="btn-glass w-full py-3 text-xs uppercase tracking-widest font-bold">
              Explore
            </Button>
          </Link>
          {room.is_active && (
            <Link href={`/rooms/${room.id}`} className="flex-1">
              <Button className="btn-primary w-full py-3 text-xs uppercase tracking-widest font-bold group/btn">
                Book
                <ArrowRight className="w-3 h-3 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
