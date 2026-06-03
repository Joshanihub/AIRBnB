"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  totalBlockingTime: number;
  memoryUsage: number;
  bundleSize: number;
  renderTime: number;
  apiResponseTime: number;
  cacheHitRate: number;
  errorRate: number;
}

interface OptimizationSettings {
  lazyLoading: boolean;
  imageOptimization: boolean;
  codeSplitting: boolean;
  caching: boolean;
  compression: boolean;
  minification: boolean;
  prefetching: boolean;
  serviceWorker: boolean;
  monitoring: boolean;
}

interface PerformanceAlert {
  id: string;
  type: 'performance' | 'error' | 'warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: Date;
  metric: string;
  threshold: number;
  actualValue: number;
  recommendation: string;
}

interface CacheEntry {
  key: string;
  data: any;
  timestamp: Date;
  ttl: number; // time to live in seconds
  size: number; // size in bytes
}

export const usePerformanceOptimization = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    pageLoadTime: 0,
    firstContentfulPaint: 0,
    largestContentfulPaint: 0,
    firstInputDelay: 0,
    cumulativeLayoutShift: 0,
    totalBlockingTime: 0,
    memoryUsage: 0,
    bundleSize: 0,
    renderTime: 0,
    apiResponseTime: 0,
    cacheHitRate: 0,
    errorRate: 0
  });

  const [settings, setSettings] = useState<OptimizationSettings>({
    lazyLoading: true,
    imageOptimization: true,
    codeSplitting: true,
    caching: true,
    compression: true,
    minification: true,
    prefetching: true,
    serviceWorker: true,
    monitoring: true
  });

  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const [cache, setCache] = useState<Map<string, CacheEntry>>(new Map());
  const [isMonitoring, setIsMonitoring] = useState(false);

  const performanceObserverRef = useRef<PerformanceObserver | null>(null);
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());

  // Initialize performance monitoring
  useEffect(() => {
    const savedSettings = localStorage.getItem('performance_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Initialize Performance Observer API
  const initializePerformanceObservers = useCallback(() => {
    // Observe Core Web Vitals
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'largest-contentful-paint') {
          setMetrics(prev => ({
            ...prev,
            largestContentfulPaint: entry.startTime
          }));
        }
        
        if (entry.entryType === 'first-input') {
          setMetrics(prev => ({
            ...prev,
            firstInputDelay: (entry as any).processingStart - entry.startTime
          }));
        }
        
        if (entry.entryType === 'layout-shift') {
          const layoutShiftEntry = entry as any;
          setMetrics(prev => ({
            ...prev,
            cumulativeLayoutShift: prev.cumulativeLayoutShift + (layoutShiftEntry.value || 0)
          }));
        }
      });
    });

    observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
    performanceObserverRef.current = observer;
  }, []);

  // Initialize Service Worker
  const initializeServiceWorker = useCallback(async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }, []);

  // Calculate bundle size
  const calculateBundleSize = useCallback((): number => {
    // This would typically be calculated during build time
    // Estimate based on loaded resources when the browser does not expose richer metrics.
    const resources = performance.getEntriesByType('resource');
    return resources.reduce((total, resource) => total + ((resource as any).transferSize || 0), 0);
  }, []);

  // Start performance monitoring
  const startPerformanceMonitoring = useCallback(() => {
    setIsMonitoring(true);
    
    // Monitor page load time
    if (performance.timing) {
      const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
      setMetrics(prev => ({ ...prev, pageLoadTime: loadTime }));
    }

    // Monitor memory usage
    if ('memory' in performance) {
      const memoryUsage = (performance as any).memory.usedJSHeapSize / (1024 * 1024); // MB
      setMetrics(prev => ({ ...prev, memoryUsage }));
    }

    // Monitor bundle size
    const bundleSize = calculateBundleSize();
    setMetrics(prev => ({ ...prev, bundleSize }));
  }, [calculateBundleSize]);

  // Initialize performance monitoring features
  useEffect(() => {
    // Initialize performance observers
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      initializePerformanceObservers();
    }

    // Initialize service worker
    if (settings.serviceWorker && 'serviceWorker' in navigator) {
      initializeServiceWorker();
    }

    // Start monitoring
    if (settings.monitoring) {
      startPerformanceMonitoring();
    }
  }, [initializePerformanceObservers, initializeServiceWorker, settings.serviceWorker, settings.monitoring, startPerformanceMonitoring]);

  // Cache management
  const setCacheItem = useCallback((key: string, data: any, ttl: number = 300) => {
    const entry: CacheEntry = {
      key,
      data,
      timestamp: new Date(),
      ttl,
      size: JSON.stringify(data).length
    };
    
    cacheRef.current.set(key, entry);
    setCache(new Map(cacheRef.current));
    
    // Also store in localStorage for persistence
    try {
      localStorage.setItem(`cache_${key}`, JSON.stringify(entry));
    } catch (error) {
      console.warn('Failed to cache item in localStorage:', error);
    }
  }, []);

  const getCacheItem = useCallback((key: string): any | null => {
    // Check memory cache first
    const cached = cacheRef.current.get(key);
    if (cached) {
      const now = new Date();
      const age = (now.getTime() - cached.timestamp.getTime()) / 1000;
      
      if (age < cached.ttl) {
        setMetrics(prev => ({
          ...prev,
          cacheHitRate: prev.cacheHitRate + 1
        }));
        return cached.data;
      }
    }
    
    // Check localStorage
    try {
      const stored = localStorage.getItem(`cache_${key}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        const now = new Date();
        const age = (now.getTime() - new Date(parsed.timestamp).getTime()) / 1000;
        
        if (age < parsed.ttl) {
          // Restore to memory cache
          setCacheItem(key, parsed.data, parsed.ttl);
          return parsed.data;
        }
      }
    } catch (error) {
      console.warn('Failed to retrieve cached item:', error);
    }
    
    return null;
  }, [setCacheItem]);

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
    setCache(new Map());
    
    // Clear localStorage cache
    Object.keys(localStorage)
      .filter(key => key.startsWith('cache_'))
      .forEach(key => localStorage.removeItem(key));
  }, []);

  // Lazy loading utility
  const lazyLoad = useCallback((element: HTMLElement) => {
    if (!settings.lazyLoading) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.src;
          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
          }
        }
      });
    });

    observer.observe(element);
  }, [settings.lazyLoading]);

  // Image optimization
  const optimizeImage = useCallback((img: HTMLImageElement): string => {
    if (!settings.imageOptimization) return img.src;

    // Check if image is already optimized
    if (img.src.includes('?optimize=')) return img.src;

    // Add optimization parameters
    const separator = img.src.includes('?') ? '&' : '?';
    return `${img.src}${separator}optimize=true&quality=80&format=webp`;
  }, [settings.imageOptimization]);

  // Code splitting utility
  const loadChunk = useCallback(async (chunkName: string): Promise<any> => {
    if (!settings.codeSplitting) return null;

    try {
      // Dynamic chunk loading is handled by Next.js/Turbopack automatically.
      // Use next/dynamic for component-level code splitting instead.
      console.warn(`loadChunk("${chunkName}"): use next/dynamic for code splitting`);
      return null;
    } catch (error) {
      console.error(`Failed to load chunk ${chunkName}:`, error);
      throw error;
    }
  }, [settings.codeSplitting]);

  // Prefetching utility
  const prefetchResource = useCallback((url: string) => {
    if (!settings.prefetching) return;

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
  }, [settings.prefetching]);

  // Create performance alert
  const createAlert = useCallback((alert: Omit<PerformanceAlert, 'id'>) => {
    const newAlert: PerformanceAlert = {
      ...alert,
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };
    
    setAlerts(prev => [newAlert, ...prev.slice(-9)]); // Keep last 10 alerts
    
    // Store in localStorage for persistence
    try {
      const existingAlerts = JSON.parse(localStorage.getItem('performance_alerts') || '[]');
      localStorage.setItem('performance_alerts', JSON.stringify([newAlert, ...existingAlerts.slice(-9)]));
    } catch (error) {
      console.warn('Failed to store alert:', error);
    }
  }, []);

  // Performance monitoring
  const measureRenderTime = useCallback((componentName: string, renderFunction: () => void) => {
    const startTime = performance.now();
    renderFunction();
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    setMetrics(prev => ({
      ...prev,
      renderTime: prev.renderTime + renderTime
    }));
    
    // Alert if render time is too slow
    if (renderTime > 100) { // 100ms threshold
      createAlert({
        type: 'performance',
        severity: 'medium',
        title: 'Slow Render Time',
        description: `Component ${componentName} took ${renderTime.toFixed(2)}ms to render`,
        metric: 'renderTime',
        threshold: 100,
        actualValue: renderTime,
        recommendation: 'Consider optimizing component logic or using React.memo',
        timestamp: new Date()
      });
    }
  }, [createAlert]);

  // API performance monitoring
  const measureAPICall = useCallback(async (apiCall: () => Promise<any>, apiName: string): Promise<any> => {
    const startTime = performance.now();
    
    try {
      const result = await apiCall();
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      setMetrics(prev => ({
        ...prev,
        apiResponseTime: (prev.apiResponseTime + responseTime) / 2
      }));
      
      // Alert if API response time is too slow
      if (responseTime > 2000) { // 2 seconds threshold
        createAlert({
          type: 'performance',
          severity: 'medium',
          title: 'Slow API Response',
          description: `API call to ${apiName} took ${responseTime.toFixed(2)}ms`,
          metric: 'apiResponseTime',
          threshold: 2000,
          actualValue: responseTime,
          recommendation: 'Consider API optimization or caching',
          timestamp: new Date()
        });
      }
      
      return result;
    } catch (error) {
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      setMetrics(prev => ({
        ...prev,
        errorRate: prev.errorRate + 1,
        apiResponseTime: (prev.apiResponseTime + responseTime) / 2
      }));
      
      createAlert({
        type: 'error',
        severity: 'high',
        title: 'API Error',
        description: `API call to ${apiName} failed after ${responseTime.toFixed(2)}ms`,
        metric: 'errorRate',
        threshold: 0,
        actualValue: 1,
        recommendation: 'Check API endpoint and implement error handling',
        timestamp: new Date()
      });
      
      throw error;
    }
  }, [createAlert]);

  // Update settings
  const updateSettings = useCallback((newSettings: Partial<OptimizationSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('performance_settings', JSON.stringify(updated));
  }, [settings]);

  // Get performance score
  const getPerformanceScore = useCallback((): number => {
    const weights = {
      pageLoadTime: 0.2,
      firstContentfulPaint: 0.15,
      largestContentfulPaint: 0.15,
      firstInputDelay: 0.1,
      cumulativeLayoutShift: 0.1,
      memoryUsage: 0.1,
      apiResponseTime: 0.1,
      cacheHitRate: 0.1
    };
    
    const scores = {
      pageLoadTime: Math.max(0, 100 - (metrics.pageLoadTime / 50)), // 50ms = 100 score
      firstContentfulPaint: Math.max(0, 100 - (metrics.firstContentfulPaint / 20)), // 2s = 100 score
      largestContentfulPaint: Math.max(0, 100 - (metrics.largestContentfulPaint / 40)), // 4s = 100 score
      firstInputDelay: Math.max(0, 100 - (metrics.firstInputDelay / 10)), // 1s = 100 score
      cumulativeLayoutShift: Math.max(0, 100 - (metrics.cumulativeLayoutShift * 100)), // 0.1 = 100 score
      memoryUsage: Math.max(0, 100 - (metrics.memoryUsage / 50)), // 50MB = 100 score
      apiResponseTime: Math.max(0, 100 - (metrics.apiResponseTime / 50)), // 2s = 100 score
      cacheHitRate: Math.min(100, metrics.cacheHitRate * 10) // 10 hits = 100 score
    };
    
    const totalScore = Object.entries(weights).reduce((total, [metric, weight]) => {
      return total + (scores[metric as keyof typeof scores] * weight);
    }, 0);
    
    return Math.round(totalScore);
  }, [metrics]);

  // Optimize images on page
  useEffect(() => {
    if (settings.imageOptimization) {
      const images = document.querySelectorAll('img[data-src]');
      images.forEach(img => {
        const imageElement = img as HTMLImageElement;
        const optimizedSrc = optimizeImage(imageElement);
        if (optimizedSrc !== imageElement.src) {
          imageElement.src = optimizedSrc;
        }
      });
    }
  }, [settings.imageOptimization, optimizeImage]);

  // Setup lazy loading for images
  useEffect(() => {
    if (settings.lazyLoading) {
      const images = document.querySelectorAll('img[data-src]');
      images.forEach(img => {
        const imageElement = img as HTMLImageElement;
        lazyLoad(imageElement);
      });
    }
  }, [settings.lazyLoading, lazyLoad]);

  // Cleanup old cache entries
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = new Date();
      const cleanedCache = new Map();
      
      cacheRef.current.forEach((entry, key) => {
        const age = (now.getTime() - entry.timestamp.getTime()) / 1000;
        if (age < entry.ttl) {
          cleanedCache.set(key, entry);
        }
      });
      
      cacheRef.current = cleanedCache;
      setCache(new Map(cleanedCache));
    }, 60000); // Cleanup every minute

    return () => clearInterval(cleanup);
  }, []);

  return {
    // State
    metrics,
    settings,
    alerts,
    cache,
    isMonitoring,
    
    // Actions
    updateSettings,
    setCacheItem,
    getCacheItem,
    clearCache,
    
    // Optimization utilities
    lazyLoad,
    optimizeImage,
    loadChunk,
    prefetchResource,
    
    // Monitoring utilities
    measureRenderTime,
    measureAPICall,
    createAlert,
    getPerformanceScore,
    
    // Core Web Vitals
    initializePerformanceObservers,
    initializeServiceWorker
  };
};

export default usePerformanceOptimization;
