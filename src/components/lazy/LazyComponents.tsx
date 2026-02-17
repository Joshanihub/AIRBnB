// Lazy loaded components for performance optimization
import * as React from 'react';
import { motion } from 'framer-motion';

const { lazy, Suspense } = React;

// Loading fallback component
const LoadingFallback = () => (
  React.createElement(motion.div, {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    className: "flex items-center justify-center p-8"
  },
    React.createElement("div", {
      className: "animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"
    })
  )
);

// Basic lazy loaded components without complex imports
export const LazyPropertyCard = lazy(() => import('../rooms/RoomCard').then(module => ({ default: module.RoomCard })));
export const LazyServiceCard = lazy(() => import('../experiences/EnhancedExperienceCard'));
export const LazyBookingCard = lazy(() => import('../booking/BookingCard').then(module => ({ default: module.BookingCard })));
export const LazyReviewCard = lazy(() => import('../ui/Card').then(module => ({ default: module.Card })));
export const LazyMapComponent = lazy(() => import('../maps/InteractiveMap'));
export const LazyGooglePlacesAutocomplete = lazy(() => import('../maps/GooglePlacesAutocomplete'));

// Heavy components with error boundaries
export const LazyAdminDashboard = lazy(() => 
  import('../admin/EnhancedAdminDashboard').catch(() => ({
    default: () => React.createElement('div', null, 'Error loading dashboard')
  }))
);

export const LazyExplorePage = lazy(() => import('../../app/explore/page'));
export const LazyProfilePage = lazy(() => import('../../app/profile/page'));

// Wrapper component for lazy loading
export const LazyWrapper = ({ 
  children, 
  fallback = React.createElement(LoadingFallback),
  trackName 
}: { 
  children: React.ReactNode;
  fallback?: React.ReactNode;
  trackName?: string;
}) => {
  return React.createElement(
    Suspense,
    { fallback },
    children
  );
};

// Preload critical components
export const preloadCriticalComponents = () => {
  console.log('Preloading critical components...');
};

// Intersection Observer for lazy loading
export const useIntersectionObserver = (
  targetRef: React.RefObject<Element>,
  onIntersect: () => void,
  options: IntersectionObserverInit = {}
) => {
  React.useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onIntersect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
        ...options,
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef, onIntersect, options]);
};

// Image lazy loading hook
export const useLazyImage = (src: string, placeholder?: string) => {
  const [imageSrc, setImageSrc] = React.useState(placeholder || '');
  const [isLoaded, setIsLoaded] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isLoaded) {
          const imgElement = new Image();
          imgElement.onload = () => {
            setImageSrc(src);
            setIsLoaded(true);
          };
          imgElement.onerror = () => {
            setImageSrc(placeholder || '');
          };
          imgElement.src = src;
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(img);
    return () => observer.disconnect();
  }, [src, placeholder, isLoaded]);

  return { imageSrc, isLoaded, imgRef };
};
