'use client';

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useFavorites } from '@/hooks/useFavorites';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useRouter } from 'next/navigation';

interface FavoriteButtonProps {
  itemId: number;
  itemType: 'room' | 'experience' | 'service';
  itemName: string;
  itemImage?: string;
  location?: string;
  rating?: number;
  reviews?: number;
  price?: number;
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  itemId,
  itemType,
  itemName,
  itemImage,
  location,
  rating,
  reviews,
  price,
  className = '',
  showText = false,
  size = 'md'
}) => {
  const { user } = useAuth();
  const router = useRouter();
  const { toggleFavorite, isFavorited } = useFavorites();
  const [loading, setLoading] = useState(false);

  const isFavoritedItem = isFavorited(itemId, itemType);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      const currentPath = window.location.pathname + window.location.search;
      router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    setLoading(true);
    try {
      await toggleFavorite({
        id: itemId,
        name: itemName,
        image: itemImage,
        type: itemType,
        location,
        rating,
        reviews,
        price
      });
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={loading}
      className={`
        flex items-center gap-2 p-2 rounded-full transition-all
        ${isFavoritedItem 
          ? 'text-bnb-accent bg-bnb-accent/10 hover:bg-bnb-accent/20' 
          : 'text-bnb-silver hover:text-bnb-accent hover:bg-white/5'
        }
        ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      title={isFavoritedItem ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart 
        className={`${sizeClasses[size]} ${loading ? 'animate-pulse' : ''}`}
        fill={isFavoritedItem ? 'currentColor' : 'none'}
      />
      {showText && (
        <span className={`${textSizeClasses[size]} font-medium`}>
          {isFavoritedItem ? 'Saved' : 'Save'}
        </span>
      )}
    </button>
  );
};
