'use client';

import { QueryClient } from '@tanstack/react-query';
import { performanceQueryConfig } from './performance-monitor';

// Create a client
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Time in milliseconds that data remains fresh
      staleTime: 5 * 60 * 1000, // 5 minutes
      // Time in milliseconds that inactive queries will remain in cache
      gcTime: 10 * 60 * 1000, // 10 minutes (previously cacheTime)
      // Retry failed requests up to 3 times
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors except 408, 429
        if (error && typeof error === 'object' && 'status' in error) {
          const status = error.status as number;
          if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
            return false;
          }
        }
        return failureCount < 3;
      },
      // Retry delay with exponential backoff
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on window focus (can be disabled for performance)
      refetchOnWindowFocus: false,
      // Refetch on reconnect
      refetchOnReconnect: true,
      // Keep previous data while fetching new data
      placeholderData: (previousData) => previousData,
    },
    mutations: {
      // Retry mutations once
      retry: 1,
      // Don't retry mutations on 4xx errors
      retryDelay: 1000,
    },
  },
});

// Query keys factory for consistent cache management
export const queryKeys = {
  // Auth queries
  auth: {
    user: ['auth', 'user'],
    session: ['auth', 'session'],
  },
  
  // Property/Service queries
  properties: {
    all: ['properties'],
    lists: () => [...queryKeys.properties.all, 'list'],
    list: (filters: any) => [...queryKeys.properties.lists(), filters],
    details: () => [...queryKeys.properties.all, 'detail'],
    detail: (id: string) => [...queryKeys.properties.details(), id],
    search: (query: string) => [...queryKeys.properties.all, 'search', query],
  },
  
  services: {
    all: ['services'],
    lists: () => [...queryKeys.services.all, 'list'],
    list: (filters: any) => [...queryKeys.services.lists(), filters],
    details: () => [...queryKeys.services.all, 'detail'],
    detail: (id: string) => [...queryKeys.services.details(), id],
    categories: () => [...queryKeys.services.all, 'categories'],
  },
  
  experiences: {
    all: ['experiences'],
    lists: () => [...queryKeys.experiences.all, 'list'],
    list: (filters: any) => [...queryKeys.experiences.lists(), filters],
    details: () => [...queryKeys.experiences.all, 'detail'],
    detail: (id: string) => [...queryKeys.experiences.details(), id],
  },
  
  // Booking queries
  bookings: {
    all: ['bookings'],
    lists: () => [...queryKeys.bookings.all, 'list'],
    list: (status: string) => [...queryKeys.bookings.lists(), status],
    details: () => [...queryKeys.bookings.all, 'detail'],
    detail: (id: string) => [...queryKeys.bookings.details(), id],
    user: (userId: string) => [...queryKeys.bookings.all, 'user', userId],
  },
  
  // User queries
  users: {
    all: ['users'],
    details: () => [...queryKeys.users.all, 'detail'],
    detail: (id: string) => [...queryKeys.users.details(), id],
    profile: (id: string) => [...queryKeys.users.all, 'profile', id],
    favorites: (userId: string) => [...queryKeys.users.all, 'favorites', userId],
    reviews: (userId: string) => [...queryKeys.users.all, 'reviews', userId],
  },
  
  // Messaging queries
  messaging: {
    all: ['messaging'],
    conversations: () => [...queryKeys.messaging.all, 'conversations'],
    conversation: (id: string) => [...queryKeys.messaging.all, 'conversation', id],
    messages: (conversationId: string) => [...queryKeys.messaging.all, 'messages', conversationId],
  },
  
  // Admin queries
  admin: {
    dashboard: ['admin', 'dashboard'],
    users: () => ['admin', 'users'],
    properties: () => ['admin', 'properties'],
    bookings: () => ['admin', 'bookings'],
    analytics: () => ['admin', 'analytics'],
  },
  
  // Messaging queries
  messages: {
    all: ['messages'],
    conversations: () => [...queryKeys.messages.all, 'conversations'],
    conversation: (id: string) => [...queryKeys.messages.conversations(), id],
    messages: (conversationId: string) => [...queryKeys.messages.all, 'conversation', conversationId],
  },
  
  // Search queries
  search: {
    all: ['search'],
    properties: (query: any) => [...queryKeys.search.all, 'properties', query],
    services: (query: any) => [...queryKeys.search.all, 'services', query],
    experiences: (query: any) => [...queryKeys.search.all, 'experiences', query],
    suggestions: (query: string) => [...queryKeys.search.all, 'suggestions', query],
  },
  
  // Location queries
  locations: {
    all: ['locations'],
    autocomplete: (query: string) => [...queryKeys.locations.all, 'autocomplete', query],
    details: (id: string) => [...queryKeys.locations.all, 'detail', id],
  },
  
  // Currency/Exchange queries
  currency: {
    rates: ['currency', 'rates'],
    convert: (from: string, to: string) => ['currency', 'convert', from, to],
  },
  
  // Notifications queries
  notifications: {
    all: ['notifications'],
    unread: () => [...queryKeys.notifications.all, 'unread'],
    count: () => [...queryKeys.notifications.all, 'count'],
  },
};

export default queryClient;
