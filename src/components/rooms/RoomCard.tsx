'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Room } from '@/types';
import { Button } from '../ui/Button';
import { ArrowRight, Star, Heart, MapPin, Sparkles, Lock, ShieldCheck, Zap, MessageCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useTranslation, TranslationContextType } from '@/hooks/useTranslation';
import api from '@/services/api';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';

interface RoomCardProps {
  room: Room;
  showSaveButton?: boolean;
}

export const RoomCard = ({ room, showSaveButton = true }: RoomCardProps) => {
  const { token } = useAuth();
  const router = useRouter();
  const { hasFeature } = useSubscription();
  const { t, formatPrice }: TranslationContextType = useTranslation();
  const [isSaved, setIsSaved] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    setIsSaved(room.is_saved || false);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [room]);

  const handleChatWithHost = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!token) {
      router.push('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    // Redirect to chat page with host's ID
    router.push(`/chat?otherUserId=${room.owner?.id}&context_id=${room.id}`);
  };

  const handleSaveToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!token) {
      router.push('/login?redirect=' + encodeURIComponent(window.location.pathname));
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
    <div className={clsx(
        "group glass-card-premium overflow-hidden border-white/5 h-full flex flex-col relative transition-all duration-500",
        room.is_spotlight && "border-bnb-accent/30 shadow-[0_0_40px_rgba(235,94,40,0.1)] ring-1 ring-bnb-accent/20"
    )} aria-labelledby={`room-title-${room.id}`}>

      {/* 🚀 SPOTLIGHT BADGE */}
      {room.is_spotlight && (
          <div className="absolute top-0 left-0 right-0 z-20 h-1 bg-gradient-to-r from-transparent via-bnb-accent to-transparent animate-pulse" />
      )}

      <Link href={`/rooms/${room.id}`} className="relative h-64 overflow-hidden block">
        {room.images && room.images.length > 0 ? (
          <>
            <Image
              src={room.images[0] || '/placeholder-property.jpg'}
              alt={`${room.name} — Photo 1 of ${room.images.length}`}
              fill
              className="object-cover group-hover:scale-110 transition duration-700"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            
            {/* Show all photos button - Airbnb style */}
            {room.images.length > 1 && (
              <div className="absolute bottom-4 right-4">
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    router.push(`/rooms/${room.id}#photos`);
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
          </>
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center text-bnb-silver/20 font-bold uppercase tracking-widest text-xs">
            {t('common.no_preview_image')}
          </div>
        )}

        {/* Intelligence Preview */}
        {!hasIntelligence && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 group/intel">
                <Sparkles size={12} className="text-bnb-accent animate-pulse" />
                <span className="text-[10px] font-black text-white uppercase tracking-widest">{t('common.ai_insight')}</span>
            </div>
        )}

        <div className="absolute top-4 right-4 flex gap-2">
          {showSaveButton && (
            <button
              onClick={handleSaveToggle}
              disabled={isSaving}
              aria-label={isSaved ? t('common.removed') : t('common.save')}
              className={clsx(
                "w-10 h-10 bg-bnb-dark/80 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center transition-all",
                isSaved ? 'bg-red-500 border-red-500 shadow-lg shadow-red-500/20' : 'hover:bg-bnb-accent'
              )}
            >
              <Heart className={clsx("w-4 h-4", isSaved ? "fill-white text-white" : "text-bnb-cream")} />
            </button>
          )}
        </div>
        
        {/* 💰 DYNAMIC CURRENCY */}
        <div className="absolute bottom-4 left-4 bg-bnb-dark/80 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-sm font-bold shadow-2xl text-bnb-cream">
          {formatPrice(room.price_per_night, room.currency)} <span className="text-bnb-silver/60 font-medium text-[10px] uppercase ml-1">{t('common.per_night')}</span>
        </div>

        {room.is_spotlight && (
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-bnb-accent px-3 py-1 rounded-full shadow-lg border border-white/10">
                <Zap size={10} className="fill-white text-white" />
                <span className="text-[9px] font-black text-white uppercase tracking-widest">{t('common.spotlight')}</span>
            </div>
        )}
      </Link>

      <div className="p-4 sm:p-6 md:p-8 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2 sm:mb-3">
          <Link href={`/rooms/${room.id}`} className="flex-1 pr-2">
            <h3 id={`room-title-${room.id}`} className="text-base sm:text-lg md:text-xl font-bold text-bnb-cream tracking-tight group-hover:text-bnb-accent transition-colors line-clamp-2">
                {room.name}
            </h3>
          </Link>
        </div>
        
        <p className="text-bnb-silver/40 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-3 sm:mb-4">
            {t('common.entire_place')} · {t('common.guests', { guests: room.capacity })}
        </p>

        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-8">
          {room.experience_tags?.slice(0, isMobile ? 2 : 3).map(tag => (
            <span key={tag} className="text-[9px] sm:text-[10px] bg-white/5 border border-white/10 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg uppercase font-bold text-bnb-silver/60 tracking-wider">
              {tag.replace('-', ' ')}
            </span>
          ))}
        </div>

        {/* Mobile: Stack buttons vertically, Tablet/Desktop: horizontal */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-auto">
          <Link href={`/rooms/${room.id}`} className="w-full sm:flex-1">
            <Button variant="ghost" size="sm" className="w-full border-white/10 text-xs sm:text-sm" aria-label={`${t('common.details')} for ${room.name}`}>
              {t('common.details')}
            </Button>
          </Link>
          <button 
            onClick={handleChatWithHost}
            className="w-full sm:flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/10 border border-white/20 text-bnb-cream text-xs sm:text-sm font-medium hover:bg-white/20 transition-all"
            aria-label={`Chat with host for ${room.name}`}
          >
            <MessageCircle size={14} className="sm:w-4 sm:h-4" />
            <span>Chat</span>
          </button>
          <Link href={`/rooms/${room.id}#booking`} className="w-full sm:flex-1">
            <Button variant="primary" size="sm" className="w-full group/btn text-xs sm:text-sm" aria-label={`Book now for ${room.name}`}>
              {t('common.book')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
