'use client';

import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { apiClient, ApiResponse, ApiError } from '@/lib/unified-api';
import { queryKeys } from '@/lib/query-client';
import { SharedUser, Booking, Notification, Review, SearchFilters, Message, Conversation } from '@/types/shared-types';

// Enhanced query hook with error handling and loading states
export function useUnifiedQuery<T = any>(
  queryKey: string[],
  queryFn: () => Promise<ApiResponse<T>>,
  options?: Omit<UseQueryOptions<ApiResponse<T>, ApiError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey,
    queryFn,
    ...options,
  });
}

// Enhanced mutation hook with optimistic updates
export function useUnifiedMutation<TData = any, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options?: Omit<UseMutationOptions<ApiResponse<TData>, ApiError, TVariables>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (data, variables, context) => {
      // Invalidate related queries by default
      queryClient.invalidateQueries();
    },
    onError: (error, variables, context) => {
      console.error('Mutation error:', error);
    },
    ...options,
  });
}

// Specific query hooks for common patterns

// Auth queries
export function useAuthUser() {
  return useUnifiedQuery<SharedUser>(
    queryKeys.auth.user,
    () => apiClient.get('/auth/me'),
    {
      staleTime: 1000 * 60 * 5, // 5 minutes
      enabled: false, // Only run when explicitly called
    }
  );
}

// Properties/Services queries
export function useProperties(filters: any = {}) {
  return useUnifiedQuery(
    queryKeys.properties.list(filters),
    () => apiClient.get('/properties', { params: filters }),
    {
      staleTime: 1000 * 60 * 10, // 10 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

export function useProperty(id: string) {
  return useUnifiedQuery(
    queryKeys.properties.detail(id),
    () => apiClient.get(`/properties/${id}`),
    {
      enabled: !!id,
      staleTime: 1000 * 60 * 15, // 15 minutes
    }
  );
}

export function useServices(filters: any = {}) {
  return useUnifiedQuery(
    queryKeys.services.list(filters),
    () => apiClient.get('/services', { params: filters }),
    {
      staleTime: 1000 * 60 * 10, // 10 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

export function useService(id: string) {
  return useUnifiedQuery(
    queryKeys.services.detail(id),
    () => apiClient.get(`/services/${id}`),
    {
      enabled: !!id,
      staleTime: 1000 * 60 * 15, // 15 minutes
    }
  );
}

export function useExperiences(filters: any = {}) {
  return useUnifiedQuery(
    queryKeys.experiences.list(filters),
    () => apiClient.get('/experiences', { params: filters }),
    {
      staleTime: 1000 * 60 * 10, // 10 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

export function useExperience(id: string) {
  return useUnifiedQuery(
    queryKeys.experiences.detail(id),
    () => apiClient.get(`/experiences/${id}`),
    {
      enabled: !!id,
      staleTime: 1000 * 60 * 15, // 15 minutes
    }
  );
}

// Bookings queries
export function useUserBookings(userId: string, status?: string) {
  return useUnifiedQuery(
    status ? queryKeys.bookings.list(status) : queryKeys.bookings.user(userId),
    () => apiClient.get(`/bookings/user/${userId}`, status ? { params: { status } } : undefined),
    {
      enabled: !!userId,
      staleTime: 1000 * 60 * 5, // 5 minutes
    }
  );
}

export function useBooking(id: string) {
  return useUnifiedQuery(
    queryKeys.bookings.detail(id),
    () => apiClient.get(`/bookings/${id}`),
    {
      enabled: !!id,
      staleTime: 1000 * 60 * 10, // 10 minutes
    }
  );
}

// User queries
export function useUserProfile(id: string) {
  return useUnifiedQuery(
    queryKeys.users.profile(id),
    () => apiClient.get(`/users/${id}/profile`),
    {
      enabled: !!id,
      staleTime: 1000 * 60 * 10, // 10 minutes
    }
  );
}

export function useUserFavorites(userId: string) {
  return useUnifiedQuery(
    queryKeys.users.favorites(userId),
    () => apiClient.get(`/users/${userId}/favorites`),
    {
      enabled: !!userId,
      staleTime: 1000 * 60 * 5, // 5 minutes
    }
  );
}

// Search queries
export function useSearchProperties(query: any) {
  return useUnifiedQuery(
    queryKeys.search.properties(query),
    () => apiClient.post('/search/properties', query),
    {
      enabled: !!(query && Object.keys(query).length),
      staleTime: 1000 * 60 * 5, // 5 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

export function useSearchServices(query: any) {
  return useUnifiedQuery(
    queryKeys.search.services(query),
    () => apiClient.post('/search/services', query),
    {
      enabled: !!(query && Object.keys(query).length),
      staleTime: 1000 * 60 * 5, // 5 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

export function useSearchExperiences(query: any) {
  return useUnifiedQuery(
    queryKeys.search.experiences(query),
    () => apiClient.post('/search/experiences', query),
    {
      enabled: !!(query && Object.keys(query).length),
      staleTime: 1000 * 60 * 5, // 5 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

// Location queries
export function useLocationAutocomplete(query: string) {
  return useUnifiedQuery(
    queryKeys.locations.autocomplete(query),
    () => apiClient.get('/locations/autocomplete', { params: { query } }),
    {
      enabled: !!query && query.length >= 2,
      staleTime: 1000 * 60 * 30, // 30 minutes
      placeholderData: (previousData) => previousData,
    }
  );
}

// Currency queries
export function useExchangeRates() {
  return useUnifiedQuery(
    queryKeys.currency.rates,
    () => apiClient.get('/currency/rates'),
    {
      staleTime: 1000 * 60 * 60, // 1 hour
      refetchInterval: 1000 * 60 * 30, // Refetch every 30 minutes
    }
  );
}

// Notifications queries
export function useUnreadNotifications() {
  return useUnifiedQuery(
    queryKeys.notifications.unread(),
    () => apiClient.get('/notifications/unread'),
    {
      staleTime: 1000 * 60 * 2, // 2 minutes
      refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
    }
  );
}

export function useNotificationCount() {
  return useQuery<number, ApiError>({
    queryKey: queryKeys.notifications.count(),
    queryFn: async () => {
      const response = await apiClient.get('/notifications/count');
      return response.data as number;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  });
}

// Mutation hooks for common operations

// Booking mutations
export function useCreateBooking() {
  const queryClient = useQueryClient();
  
  return useUnifiedMutation(
    (bookingData: any) => apiClient.post('/bookings', bookingData),
    {
      onSuccess: () => {
        // Invalidate booking-related queries
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      },
    }
  );
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  
  return useUnifiedMutation(
    ({ id, status, reason }: { id: string; status: string; reason?: string }) => 
      apiClient.patch(`/bookings/${id}/status`, { status, reason }),
    {
      onSuccess: (_, { id }) => {
        // Invalidate specific booking and booking lists
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(id) });
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      },
    }
  );
}

// User mutations
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  
  return useUnifiedMutation(
    (profileData: any) => apiClient.put('/users/profile', profileData),
    {
      onSuccess: () => {
        // Invalidate user-related queries
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.user });
        queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      },
    }
  );
}

// Favorites mutations with optimistic updates
export function useToggleFavorite() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ itemId, type }: { itemId: string; type: 'service' | 'property' | 'experience' }) => 
      apiClient.post(`/favorites/toggle`, { itemId, type }),
    onMutate: async ({ itemId, type }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: [type, itemId] });
      await queryClient.cancelQueries({ queryKey: ['favorites'] });
      
      // Snapshot the previous value
      const previousItem = queryClient.getQueryData([type, itemId]);
      
      // Optimistically update to the new value
      queryClient.setQueryData([type, itemId], (old: any) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: {
            ...old.data,
            isGuestFavorite: !old.data.isGuestFavorite
          }
        };
      });
      
      return { previousItem, itemId, type };
    },
    onError: (err, { itemId, type }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousItem) {
        queryClient.setQueryData([type, context.itemId], context.previousItem);
      }
    },
    onSettled: (data, error, { itemId, type }) => {
      // Always refetch after error or success to ensure we have the correct state
      queryClient.invalidateQueries({ queryKey: [type, itemId] });
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}

// Review mutations
export function useCreateReview() {
  const queryClient = useQueryClient();
  
  return useUnifiedMutation(
    (reviewData: any) => apiClient.post('/reviews', reviewData),
    {
      onSuccess: (_, { bookingId }) => {
        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(bookingId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      },
    }
  );
}

// Messaging queries
export function useConversations() {
  return useUnifiedQuery(
    queryKeys.messaging.conversations(),
    () => apiClient.get('/messaging/conversations'),
    {
      staleTime: 1000 * 60 * 2, // 2 minutes
      refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
    }
  );
}

export function useConversation(conversationId: string) {
  return useUnifiedQuery(
    queryKeys.messaging.conversation(conversationId),
    () => apiClient.get(`/messaging/conversations/${conversationId}`),
    {
      staleTime: 1000 * 60 * 1, // 1 minute
      enabled: !!conversationId,
    }
  );
}

export function useMessages(conversationId: string, limit = 50) {
  return useUnifiedQuery(
    queryKeys.messaging.messages(conversationId),
    () => apiClient.get(`/messaging/conversations/${conversationId}/messages`, { 
      params: { limit } 
    }),
    {
      staleTime: 1000 * 60 * 1, // 1 minute
      enabled: !!conversationId,
    }
  );
}

// Messaging mutations
export function useSendMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ conversationId, content, type = 'text' }: { 
      conversationId: string; 
      content: string; 
      type?: 'text' | 'image' | 'file' | 'location';
    }) => apiClient.post(`/messaging/conversations/${conversationId}/messages`, {
      content,
      type,
    }),
    onMutate: async ({ conversationId, content }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.messaging.messages(conversationId) });
      await queryClient.cancelQueries({ queryKey: queryKeys.messaging.conversations() });
      
      // Create optimistic message
      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        conversationId,
        senderId: 'current-user', // Would get from auth context
        senderName: 'You',
        senderAvatar: '',
        content,
        timestamp: new Date(),
        type: 'text',
        status: 'sending',
      };
      
      // Add optimistic message to cache
      queryClient.setQueryData(queryKeys.messaging.messages(conversationId), (old: any) => {
        const currentData = old?.data || [];
        return {
          ...old,
          data: [...currentData, optimisticMessage],
        };
      });
      
      return { optimisticMessage, conversationId };
    },
    onError: (error, { conversationId }, context) => {
      // Update message status to failed
      if (context?.optimisticMessage) {
        queryClient.setQueryData(queryKeys.messaging.messages(conversationId), (old: any) => {
          const currentData = old?.data || [];
          return {
            ...old,
            data: currentData.map((msg: Message) => 
              msg.id === context.optimisticMessage.id 
                ? { ...msg, status: 'failed' }
                : msg
            ),
          };
        });
      }
    },
    onSuccess: (data, { conversationId }, context) => {
      // Replace optimistic message with real one
      queryClient.setQueryData(queryKeys.messaging.messages(conversationId), (old: any) => {
        const currentData = old?.data || [];
        return {
          ...old,
          data: currentData.map((msg: Message) => 
            msg.id === context?.optimisticMessage?.id 
              ? data.data 
              : msg
          ),
        };
      });
    },
    onSettled: () => {
      // Always refetch conversations list to update last message
      queryClient.invalidateQueries({ queryKey: queryKeys.messaging.conversations() });
    },
  });
}

export function useMarkMessageAsRead() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ conversationId, messageId }: { 
      conversationId: string; 
      messageId: string;
    }) => apiClient.post(`/messaging/conversations/${conversationId}/messages/${messageId}/read`),
    onSuccess: (_, { conversationId }) => {
      // Update conversation unread count
      queryClient.setQueryData(queryKeys.messaging.conversations(), (old: any) => {
        const conversations = old?.data || [];
        return {
          ...old,
          data: conversations.map((conv: Conversation) => 
            conv.id === conversationId 
              ? { ...conv, unreadCount: 0 }
              : conv
          ),
        };
      });
    },
  });
}

export function useTypingIndicator() {
  const queryClient = useQueryClient();
  
  return {
    startTyping: (conversationId: string) => {
      // This would typically use WebSocket
      console.log(`User started typing in conversation ${conversationId}`);
    },
    stopTyping: (conversationId: string) => {
      // This would typically use WebSocket
      console.log(`User stopped typing in conversation ${conversationId}`);
    },
    subscribeToTyping: (conversationId: string, callback: (userId: string, isTyping: boolean) => void) => {
      // WebSocket subscription would go here
      console.log(`Subscribed to typing indicators for conversation ${conversationId}`);
    },
  };
}

// Export all hooks
const unifiedQueryHooks = {
  // Query hooks
  useUnifiedQuery,
  useAuthUser,
  useProperties,
  useProperty,
  useServices,
  useService,
  useExperiences,
  useExperience,
  useUserBookings,
  useBooking,
  useUserProfile,
  useUserFavorites,
  useSearchProperties,
  useSearchServices,
  useSearchExperiences,
  useLocationAutocomplete,
  useExchangeRates,
  useUnreadNotifications,
  useNotificationCount,
  
  // Messaging hooks
  useConversations,
  useConversation,
  useMessages,
  
  // Mutation hooks
  useUnifiedMutation,
  useCreateBooking,
  useUpdateBookingStatus,
  useUpdateProfile,
  useToggleFavorite,
  useCreateReview,
  useSendMessage,
  useMarkMessageAsRead,
};

export default unifiedQueryHooks;
