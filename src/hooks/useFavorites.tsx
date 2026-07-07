'use client';

import { useAuth } from './useUnifiedAuth';
import api from '@/services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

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
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading: loading, refetch } = useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      const response = await api.get('/favorites');
      return response.data || [];
    },
    enabled: !!user?.id
  });

  const toggleMutation = useMutation({
    mutationFn: async (item: Omit<FavoriteItem, 'addedAt'>) => {
      const isFavorited = favorites.some((fav: FavoriteItem) => 
        fav.id === item.id && fav.type === item.type
      );

      if (isFavorited) {
        await api.delete(`/favorites/${item.type}/${item.id}`);
        return { isFavorited: false, item };
      } else {
        await api.post('/favorites', {
          itemId: item.id,
          type: item.type
        });
        return { isFavorited: true, item };
      }
    },
    onSuccess: (result) => {
      queryClient.setQueryData(['favorites', user?.id], (old: FavoriteItem[] = []) => {
        if (result.isFavorited) {
          return [...old, { ...result.item, addedAt: new Date().toISOString() }];
        } else {
          return old.filter(fav => !(fav.id === result.item.id && fav.type === result.item.type));
        }
      });
    },
    onError: (error) => {
      console.error('Failed to toggle favorite:', error);
    }
  });

  const removeMutation = useMutation({
    mutationFn: async ({ itemId, type }: { itemId: number, type: 'room' | 'experience' | 'service' }) => {
      await api.delete(`/favorites/${type}/${itemId}`);
      return { itemId, type };
    },
    onSuccess: (result) => {
      queryClient.setQueryData(['favorites', user?.id], (old: FavoriteItem[] = []) => {
        return old.filter(fav => !(fav.id === result.itemId && fav.type === result.type));
      });
    },
    onError: (error) => {
      console.error('Failed to remove favorite:', error);
    }
  });

  const isFavorited = (itemId: number, type: 'room' | 'experience' | 'service') => {
    return favorites.some((fav: FavoriteItem) => fav.id === itemId && fav.type === type);
  };

  return {
    favorites,
    loading,
    toggleFavorite: async (item: Omit<FavoriteItem, 'addedAt'>) => {
      if (!user) throw new Error('User not authenticated');
      return toggleMutation.mutateAsync(item);
    },
    isFavorited,
    removeFavorite: async (itemId: number, type: 'room' | 'experience' | 'service') => {
      return removeMutation.mutateAsync({ itemId, type });
    },
    refetch
  };
};
