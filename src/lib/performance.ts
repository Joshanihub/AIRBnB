// Performance optimization utilities for Mira platform
import React from 'react';

export const performanceUtils = {
  // Debounce function for performance optimization
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): ((...args: Parameters<T>) => void) => {
    let timeout: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  },

  // Throttle function for performance optimization
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean;
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  // Image optimization utilities
  image: {
    // Generate responsive image sizes
    getResponsiveSizes: (baseUrl: string, sizes: number[]) => {
      return sizes.map(size => ({
        src: `${baseUrl}?w=${size}&q=80`,
        width: size,
        height: size,
        loading: 'lazy' as const,
      }));
    },

    // Optimize image loading
    preloadImage: (src: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = src;
      });
    },
  },

  // Memory management
  memory: {
    // Clear unused event listeners
    cleanup: (element: Element, events: string[]) => {
      events.forEach(event => {
        element.removeEventListener(event, () => {});
      });
    },

    // Monitor memory usage
    getMemoryUsage: () => {
      if (typeof window !== 'undefined' && 'memory' in performance) {
        return (performance as any).memory;
      }
      return null;
    },
  },

  // Animation performance
  animation: {
    // Request animation frame with fallback
    requestAnimationFrame: (callback: FrameRequestCallback) => {
      return (
        window.requestAnimationFrame ||
        ((callback) => setTimeout(callback, 1000 / 60)) as any
      )(callback);
    },

    // Cancel animation frame
    cancelAnimationFrame: (id: number) => {
      return (
        window.cancelAnimationFrame ||
        clearTimeout
      )(id);
    },
  },

  // Bundle optimization
  bundle: {
    // Lazy load components
    lazyLoad: <T extends () => Promise<any>>(
      importFunc: T,
      fallback?: React.ComponentType
    ) => {
      return React.lazy(() => 
        importFunc().catch(() => ({ default: fallback || (() => null) }))
      );
    },

    // Preload critical resources
    preloadCritical: (resources: string[]) => {
      resources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource;
        link.as = resource.includes('.css') ? 'style' : 'script';
        document.head.appendChild(link);
      });
    },
  },

  // Network optimization
  network: {
    // Cache API wrapper
    cache: {
      async get(key: string): Promise<any> {
        try {
          const cached = await caches.open('mira-cache');
          const response = await cached.match(key);
          return response ? await response.json() : null;
        } catch {
          return null;
        }
      },

      async set(key: string, data: any, ttl: number = 3600000): Promise<void> {
        try {
          const cached = await caches.open('mira-cache');
          const response = new Response(JSON.stringify(data), {
            headers: { 'Cache-Control': `max-age=${ttl}` }
          });
          await cached.put(key, response);
        } catch {
          // Silent fail for cache errors
        }
      },
    },
  },

  // SEO and Core Web Vitals
  seo: {
    // Report Core Web Vitals
    reportVitals: (metric: any) => {
      if (typeof window !== 'undefined' && 'gtag' in window) {
        (window as any).gtag('event', metric.name, {
          event_category: 'Web Vitals',
          event_label: metric.id,
          value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
          non_interaction: true,
        });
      }
    },

    // Generate structured data
    generateStructuredData: (type: string, data: any) => {
      return {
        '@context': 'https://schema.org',
        '@type': type,
        ...data,
      };
    },
  },
};

// Performance monitoring
export const performanceMonitor = {
  // Track component render times
  trackRender: (componentName: string, startTime: number) => {
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    if (renderTime > 16.67) { // More than 60fps
      console.warn(`Slow render detected: ${componentName} took ${renderTime.toFixed(2)}ms`);
    }
    
    return renderTime;
  },

  // Track user interactions
  trackInteraction: (action: string, element?: string) => {
    const timestamp = Date.now();
    const interaction = {
      action,
      element,
      timestamp,
      url: typeof window !== 'undefined' ? window.location.href : 'unknown',
    };
    
    // Store for analytics (in production, send to analytics service)
    if (process.env.NODE_ENV === 'production') {
      // Send to analytics service
      console.log('Interaction tracked:', interaction);
    }
  },
};

// Export types for better TypeScript support
export type PerformanceUtils = typeof performanceUtils;
export type PerformanceMonitor = typeof performanceMonitor;
