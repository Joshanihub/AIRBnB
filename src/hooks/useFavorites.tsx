'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useUnifiedAuth';
import api from '@/services/api';

export interface FavoriteItem {
  id: number;
  name: string;
  image?: string;
  type: 'room' | 'experience' | 'service';
  location?: string;
  rating?: number;
  reviews?: number;
  price?: number;
  addedAt: string;
}

export const useFavorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const response = await api.get('/favorites');
      setFavorites(response.data);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user, fetchFavorites]);

  const toggleFavorite = async (item: Omit<FavoriteItem, 'addedAt'>) => {
    if (!user) throw new Error('User not authenticated');

    const isFavorited = favorites.some(fav => 
      fav.id === item.id && fav.type === item.type
    );

    try {
      if (isFavorited) {
        await api.delete(`/favorites/${item.type}/${item.id}`);
        setFavorites(prev => prev.filter(fav => 
          !(fav.id === item.id && fav.type === item.type)
        ));
      } else {
        await api.post('/favorites', {
          itemId: item.id,
          type: item.type
        });
        setFavorites(prev => [...prev, { ...item, addedAt: new Date().toISOString() }]);
      }
      return !isFavorited;
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      throw error;
    }
  };

  const isFavorited = (itemId: number, type: 'room' | 'experience' | 'service') => {
    return favorites.some(fav => fav.id === itemId && fav.type === type);
  };

  const removeFavorite = async (itemId: number, type: 'room' | 'experience' | 'service') => {
    try {
      await api.delete(`/favorites/${type}/${itemId}`);
      setFavorites(prev => prev.filter(fav => 
        !(fav.id === itemId && fav.type === type)
      ));
    } catch (error) {
      console.error('Failed to remove favorite:', error);
      throw error;
    }
  };

  return {
    favorites,
    loading,
    toggleFavorite,
    isFavorited,
    removeFavorite,
    refetch: fetchFavorites
  };
};
