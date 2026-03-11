/**
 * Production Configuration
 * Optimizes the unified data layer for production deployment
 */

import { QueryClient } from '@tanstack/react-query';
import { getEnvironmentConfig, isDebugEnabled } from './environment';

// Production-optimized query client configuration
export const productionQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Optimized cache times for production
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 15 * 60 * 1000, // 15 minutes for production
      // Reduced retry attempts for production
      retry: (failureCount, error) => {
        if (error && typeof error === 'object' && 'status' in error) {
          const status = error.status as number;
          // Don't retry on client errors
          if (status >= 400 && status < 500) {
            return false;
          }
          // Limited retries for server errors
          return failureCount < 2;
        }
        return failureCount < 1; // Single retry for network issues
      },
      // Exponential backoff with jitter for production
      retryDelay: (attemptIndex) => {
        const baseDelay = Math.min(1000 * 2 ** attemptIndex, 10000);
        // Add jitter to prevent thundering herd
        return baseDelay + Math.random() * 1000;
      },
      // Disable window focus refetching for production performance
      refetchOnWindowFocus: false,
      // Enable reconnect refetching for critical data
      refetchOnReconnect: true,
      // Keep previous data for smooth UX
      placeholderData: (previousData) => previousData,
    },
    mutations: {
      // No automatic retries for mutations in production
      retry: false,
      // Manual retry for critical mutations
      retryDelay: 2000,
    },
  },
});

// Production WebSocket configuration
export const productionWebSocketConfig = {
  heartbeatInterval: 30000, // 30 seconds for production
  reconnectDelay: 5000, // 5 seconds for production
  maxReconnectAttempts: 5, // Limited attempts for production
};

// Production performance monitoring
export const productionPerformanceConfig = {
  // Enable performance tracking in production
  enableMonitoring: true,
  // Sample rate for performance tracking (10% of queries)
  sampleRate: 0.1,
  // Performance thresholds
  thresholds: {
    maxResponseTime: 2000, // 2 seconds
    maxErrorRate: 0.05, // 5%
    minCacheHitRate: 0.7, // 70%
    maxRetryRate: 0.1, // 10%
  },
};

// Production error handling
export const productionErrorHandling = {
  // Global error reporting
  enableErrorReporting: true,
  // Error tracking service endpoint
  errorReportingEndpoint: '/api/errors',
  // User feedback for errors
  enableUserFeedback: true,
  // Automatic retry for critical errors
  enableAutoRetry: true,
  // Critical error types
  criticalErrors: [
    'NETWORK_ERROR',
    'SERVER_ERROR', 
    'AUTHENTICATION_ERROR',
    'PERMISSION_ERROR',
  ],
};

// Production caching strategy
export const productionCacheStrategy = {
  // Aggressive caching for production
  enableAggressiveCaching: true,
  // Prefetching strategy
  enablePrefetching: true,
  // Background refetching
  enableBackgroundRefetch: true,
  // Cache warming strategies
  cacheWarming: {
    enabled: true,
    // Common queries to warm
    commonQueries: [
      ['auth', 'user'],
      ['conversations'],
      ['properties', 'list'],
      ['services', 'list'],
    ],
  },
};

// Production optimization flags
export const productionOptimizations = {
  // Enable request deduplication
  enableDeduplication: true,
  // Enable compression
  enableCompression: true,
  // Enable HTTP/2
  enableHttp2: true,
  // Enable service worker caching
  enableServiceWorker: true,
  // Enable lazy loading
  enableLazyLoading: true,
  // Enable code splitting
  enableCodeSplitting: true,
};

// Get production configuration
export function getProductionConfig() {
  const envConfig = getEnvironmentConfig();
  
  return {
    queryClient: productionQueryClient,
    webSocket: productionWebSocketConfig,
    performance: productionPerformanceConfig,
    errorHandling: productionErrorHandling,
    cache: productionCacheStrategy,
    optimizations: productionOptimizations,
    environment: envConfig,
    isProduction: envConfig.environment === 'production',
  };
}

// Production deployment checklist
export const productionDeploymentChecklist = {
  preDeployment: [
    '✅ All TypeScript errors resolved',
    '✅ Performance monitoring configured',
    '✅ Error boundaries implemented',
    '✅ WebSocket integration tested',
    '✅ Cache strategy optimized',
    '✅ Production environment variables set',
    '✅ Build optimization completed',
    '✅ Security headers configured',
    '✅ CDN configuration ready',
    '✅ Service worker registered',
    '✅ Analytics integration ready',
  ],
  postDeployment: [
    '🚀 Monitor error rates and response times',
    '🚀 Track cache hit rates and performance',
    '🚀 Monitor WebSocket connection stability',
    '🚀 Track user experience metrics',
    '🚀 Monitor API usage and costs',
    '🚀 Set up alerting for critical issues',
    '🚀 Enable A/B testing framework',
    '🚀 Configure CDN caching rules',
    '🚀 Set up log aggregation and monitoring',
  ],
  monitoring: {
    metrics: [
      'API Response Time',
      'Cache Hit Rate',
      'Error Rate',
      'WebSocket Connection Time',
      'User Engagement',
      'Page Load Time',
      'Time to Interactive',
    ],
    alerts: [
      'Error Rate > 5%',
      'Response Time > 2s',
      'Cache Hit Rate < 70%',
      'WebSocket Disconnection Rate > 10%',
      'Failed Requests > 100/hour',
    ],
  },
};

const productionConfig = {
  getProductionConfig,
  productionDeploymentChecklist,
};

export default productionConfig;
