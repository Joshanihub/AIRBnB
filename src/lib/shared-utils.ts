/**
 * Shared Frontend Platform Utilities
 * Common formatting and utility functions used across web and mobile
 */

import { CurrencyInfo, LocaleInfo, ListingStatus, BookingStatus, UserRole } from '@/types/shared-types';

// Currency formatting utilities
export const formatCurrency = (
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    // Fallback for unsupported currencies
    return `${currency} ${amount.toFixed(2)}`;
  }
};

// Date formatting utilities
export const formatDate = (
  date: string | Date,
  locale: string = 'en-US',
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };
  
  try {
    return new Intl.DateTimeFormat(locale, options || defaultOptions).format(dateObj);
  } catch (error) {
    return dateObj.toLocaleDateString();
  }
};

export const formatRelativeTime = (
  date: string | Date,
  locale: string = 'en-US'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - dateObj.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return formatDate(dateObj, locale);
};

// Rating utilities
export const formatRating = (rating: number, maxRating: number = 5): string => {
  return `${rating.toFixed(1)}/${maxRating}`;
};

export const getRatingStars = (rating: number, maxRating: number = 5): number[] => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxRating - fullStars - (hasHalfStar ? 1 : 0);
  
  return [
    ...Array(fullStars).fill(1),
    ...(hasHalfStar ? [0.5] : []),
    ...Array(emptyStars).fill(0),
  ];
};

// Status and badge utilities
export const getStatusColor = (status: ListingStatus | BookingStatus): string => {
  const statusColors: Record<string, string> = {
    // Listing status colors
    draft: 'gray',
    pending: 'yellow',
    active: 'green',
    inactive: 'gray',
    suspended: 'red',
    archived: 'gray',
    
    // Booking status colors
    confirmed: 'green',
    checked_in: 'blue',
    checked_out: 'gray',
    cancelled: 'red',
    completed: 'green',
    no_show: 'red',
  };
  
  return statusColors[status] || 'gray';
};

export const getStatusText = (status: ListingStatus | BookingStatus): string => {
  const statusTexts: Record<string, string> = {
    // Listing status texts
    draft: 'Draft',
    pending_review: 'Pending Review',
    active: 'Active',
    inactive: 'Inactive',
    suspended: 'Suspended',
    archived: 'Archived',
    
    // Booking status texts
    booking_pending: 'Pending',
    confirmed: 'Confirmed',
    checked_in: 'Checked In',
    checked_out: 'Checked Out',
    cancelled: 'Cancelled',
    completed: 'Completed',
    no_show: 'No Show',
  };
  
  return statusTexts[status] || status;
};

// Role utilities
export const getRoleDisplayName = (role: UserRole): string => {
  const roleNames: Record<UserRole, string> = {
    [UserRole.CLIENT]: 'Guest',
    [UserRole.HOST]: 'Host',
    [UserRole.ADMIN]: 'Admin',
    [UserRole.SUPER_ADMIN]: 'Super Admin',
    [UserRole.SUPPORT]: 'Support',
  };
  
  return roleNames[role] || role;
};

// Validation utilities
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// String utilities
export const truncateText = (text: string, maxLength: number, suffix: string = '...'): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - suffix.length) + suffix;
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const capitalize = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

export const titleCase = (text: string): string => {
  return text.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
  );
};

// Array utilities
export const unique = <T>(array: T[]): T[] => {
  return [...new Set(array)];
};

export const groupBy = <T, K extends keyof any>(
  array: T[],
  key: (item: T) => K
): Record<K, T[]> => {
  return array.reduce((groups, item) => {
    const group = key(item);
    groups[group] = [...(groups[group] || []), item];
    return groups;
  }, {} as Record<K, T[]>);
};

export const sortBy = <T>(
  array: T[],
  key: keyof T,
  direction: 'asc' | 'desc' = 'asc'
): T[] => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};

// Storage utilities (works across web and mobile)
export const storage = {
  get: (key: string): string | null => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem(key);
    }
    return null;
  },
  
  set: (key: string, value: string): void => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, value);
    }
  },
  
  remove: (key: string): void => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(key);
    }
  },
  
  getJSON: <T = any>(key: string): T | null => {
    const item = storage.get(key);
    try {
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  setJSON: (key: string, value: any): void => {
    storage.set(key, JSON.stringify(value));
  },
};

// Debounce utility
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Throttle utility
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Image utilities
export const getOptimizedImageUrl = (
  url: string,
  width?: number,
  height?: number,
  quality: number = 80
): string => {
  if (!url) return '';
  
  // If using a CDN that supports dynamic resizing
  if (url.includes('cloudinary') || url.includes('imgix')) {
    const params = new URLSearchParams();
    if (width) params.set('w', width.toString());
    if (height) params.set('h', height.toString());
    params.set('q', quality.toString());
    
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}${params.toString()}`;
  }
  
  return url;
};

// Distance calculation
export const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export const formatDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  } else if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)} km`;
  } else {
    return `${Math.round(distanceKm)} km`;
  }
};

// Export all utilities
const sharedUtils = {
  // Currency and date
  formatCurrency,
  formatDate,
  formatRelativeTime,
  
  // Ratings
  formatRating,
  getRatingStars,
  
  // Status and roles
  getStatusColor,
  getStatusText,
  getRoleDisplayName,
  
  // Validation
  isValidEmail,
  isValidPhone,
  isValidUrl,
  
  // String manipulation
  truncateText,
  slugify,
  capitalize,
  titleCase,
  
  // Array operations
  unique,
  groupBy,
  sortBy,
  
  // Storage
  storage,
  
  // Performance
  debounce,
  throttle,
  
  // Images and location
  getOptimizedImageUrl,
  calculateDistance,
  formatDistance,
};

export default sharedUtils;
