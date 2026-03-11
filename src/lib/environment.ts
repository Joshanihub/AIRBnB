/**
 * Unified Environment Configuration
 * Provides consistent environment access across web and mobile
 * with enhanced development/production mode switching
 */

import { EnvironmentConfig } from '@/types/shared-types';

// Platform detection (must be defined before use)
export const isWeb = typeof window !== 'undefined' && typeof document !== 'undefined';
export const isMobile = typeof navigator !== 'undefined' && /mobile|android|iphone|ipad/i.test(navigator.userAgent);
export const isNative = typeof navigator !== 'undefined' && navigator.product === 'ReactNative';

// Environment mode detection
export type EnvironmentMode = 'development' | 'staging' | 'production';

export interface ExtendedEnvironmentConfig extends EnvironmentConfig {
  mode: EnvironmentMode;
  isDevelopmentMode: boolean;
  isProductionMode: boolean;
  enableDevTools: boolean;
  enableLogging: boolean;
  enablePerformanceMonitoring: boolean;
  appUrl: string;
  mapboxToken?: string;
  googleMapsApiKey?: string;
  cloudinaryCloudName?: string;
  googleClientId?: string;
  enableSuperAdmin: boolean;
}

// Get environment from variables or detection
const getEnvironment = (): EnvironmentMode => {
  // First check explicit environment variable
  const explicitEnv = process.env.NEXT_PUBLIC_ENV as EnvironmentMode;
  if (explicitEnv && ['development', 'staging', 'production'].includes(explicitEnv)) {
    return explicitEnv;
  }
  
  if (typeof window !== 'undefined') {
    // Browser environment detection
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'development';
    } else if (hostname.includes('staging') || hostname.includes('stg')) {
      return 'staging';
    }
  }
  
  // Fallback to NODE_ENV
  return (process.env.NODE_ENV as EnvironmentMode) || 'development';
};

// Enhanced web environment configuration
export const getWebEnvironmentConfig = (): ExtendedEnvironmentConfig => {
  const env = getEnvironment();
  const isDev = env === 'development';
  const isProd = env === 'production';
  
  const configs: Record<EnvironmentMode, ExtendedEnvironmentConfig> = {
    development: {
      mode: 'development',
      isDevelopmentMode: true,
      isProductionMode: false,
      apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
      wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080',
      environment: 'development',
      enableDebugMode: process.env.NEXT_PUBLIC_ENABLE_DEBUG_MODE === 'true',
      enableMockData: process.env.NEXT_PUBLIC_ENABLE_MOCK_DATA === 'true',
      enableDevTools: process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === 'true',
      enableLogging: process.env.NEXT_PUBLIC_ENABLE_LOGGING === 'true',
      enablePerformanceMonitoring: process.env.NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING === 'true',
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      mapboxToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
      googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      enableSuperAdmin: process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true',
      features: {
        newBookingFlow: process.env.NEXT_PUBLIC_FEATURE_NEW_BOOKING === 'true',
        enhancedSearch: process.env.NEXT_PUBLIC_FEATURE_ENHANCED_SEARCH === 'true',
        realTimeMessaging: process.env.NEXT_PUBLIC_FEATURE_REALTIME === 'true',
        analytics: process.env.NEXT_PUBLIC_FEATURE_ANALYTICS === 'true',
      },
    },
    staging: {
      mode: 'staging',
      isDevelopmentMode: false,
      isProductionMode: false,
      apiUrl: process.env.NEXT_PUBLIC_API_URL || 'https://api-staging.bnb.app/api/v1',
      wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'wss://ws-staging.bnb.app',
      environment: 'staging',
      enableDebugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
      enableMockData: false,
      enableDevTools: process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === 'true',
      enableLogging: process.env.NEXT_PUBLIC_ENABLE_LOGGING === 'true',
      enablePerformanceMonitoring: process.env.NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING === 'true',
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://staging.bnb.app',
      mapboxToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
      googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      enableSuperAdmin: process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true',
      features: {
        newBookingFlow: true,
        enhancedSearch: true,
        realTimeMessaging: true,
        analytics: true,
      },
    },
    production: {
      mode: 'production',
      isDevelopmentMode: false,
      isProductionMode: true,
      apiUrl: process.env.NEXT_PUBLIC_API_URL || 'https://api.bnb.app/api/v1',
      wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'wss://ws.bnb.app',
      environment: 'production',
      enableDebugMode: false,
      enableMockData: false,
      enableDevTools: false,
      enableLogging: false,
      enablePerformanceMonitoring: false,
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://bnb.app',
      mapboxToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
      googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      enableSuperAdmin: process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true',
      features: {
        newBookingFlow: true,
        enhancedSearch: true,
        realTimeMessaging: true,
        analytics: true,
      },
    },
  };

  return configs[env] || configs.development;
};

// Enhanced mobile environment configuration
export const getMobileEnvironmentConfig = (): ExtendedEnvironmentConfig => {
  const env = getEnvironment();
  
  const configs: Record<EnvironmentMode, ExtendedEnvironmentConfig> = {
    development: {
      mode: 'development',
      isDevelopmentMode: true,
      isProductionMode: false,
      apiUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1',
      wsUrl: process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080',
      environment: 'development',
      enableDebugMode: process.env.EXPO_PUBLIC_DEBUG_MODE === 'true',
      enableMockData: process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA === 'true',
      enableDevTools: process.env.EXPO_PUBLIC_ENABLE_DEV_TOOLS === 'true',
      enableLogging: process.env.EXPO_PUBLIC_ENABLE_LOGGING === 'true',
      enablePerformanceMonitoring: process.env.EXPO_PUBLIC_ENABLE_PERFORMANCE_MONITORING === 'true',
      appUrl: process.env.EXPO_PUBLIC_APP_URL || 'http://localhost:3000',
      mapboxToken: process.env.EXPO_PUBLIC_MAPBOX_TOKEN,
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      cloudinaryCloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME,
      googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
      enableSuperAdmin: process.env.EXPO_PUBLIC_ENABLE_SUPER_ADMIN === 'true',
      features: {
        newBookingFlow: process.env.EXPO_PUBLIC_FEATURE_NEW_BOOKING === 'true',
        enhancedSearch: process.env.EXPO_PUBLIC_FEATURE_ENHANCED_SEARCH === 'true',
        realTimeMessaging: process.env.EXPO_PUBLIC_FEATURE_REALTIME === 'true',
        analytics: process.env.EXPO_PUBLIC_FEATURE_ANALYTICS === 'true',
      },
    },
    staging: {
      mode: 'staging',
      isDevelopmentMode: false,
      isProductionMode: false,
      apiUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api-staging.bnb.app/api/v1',
      wsUrl: process.env.EXPO_PUBLIC_WS_URL || 'wss://ws-staging.bnb.app',
      environment: 'staging',
      enableDebugMode: process.env.EXPO_PUBLIC_DEBUG_MODE === 'true',
      enableMockData: false,
      enableDevTools: process.env.EXPO_PUBLIC_ENABLE_DEV_TOOLS === 'true',
      enableLogging: process.env.EXPO_PUBLIC_ENABLE_LOGGING === 'true',
      enablePerformanceMonitoring: process.env.EXPO_PUBLIC_ENABLE_PERFORMANCE_MONITORING === 'true',
      appUrl: process.env.EXPO_PUBLIC_APP_URL || 'https://staging.bnb.app',
      mapboxToken: process.env.EXPO_PUBLIC_MAPBOX_TOKEN,
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      cloudinaryCloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME,
      googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
      enableSuperAdmin: process.env.EXPO_PUBLIC_ENABLE_SUPER_ADMIN === 'true',
      features: {
        newBookingFlow: true,
        enhancedSearch: true,
        realTimeMessaging: true,
        analytics: true,
      },
    },
    production: {
      mode: 'production',
      isDevelopmentMode: false,
      isProductionMode: true,
      apiUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.bnb.app/api/v1',
      wsUrl: process.env.EXPO_PUBLIC_WS_URL || 'wss://ws.bnb.app',
      environment: 'production',
      enableDebugMode: false,
      enableMockData: false,
      enableDevTools: false,
      enableLogging: false,
      enablePerformanceMonitoring: false,
      appUrl: process.env.EXPO_PUBLIC_APP_URL || 'https://bnb.app',
      mapboxToken: process.env.EXPO_PUBLIC_MAPBOX_TOKEN,
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      cloudinaryCloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME,
      googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
      enableSuperAdmin: process.env.EXPO_PUBLIC_ENABLE_SUPER_ADMIN === 'true',
      features: {
        newBookingFlow: true,
        enhancedSearch: true,
        realTimeMessaging: true,
        analytics: true,
      },
    },
  };

  return configs[env] || configs.development;
};

// Enhanced unified environment getter
export const getEnvironmentConfig = (): ExtendedEnvironmentConfig => {
  if (isNative) {
    return getMobileEnvironmentConfig();
  } else {
    return getWebEnvironmentConfig();
  }
};

// Enhanced helper functions
export const isFeatureEnabled = (feature: keyof ExtendedEnvironmentConfig['features']): boolean => {
  const config = getEnvironmentConfig();
  return config.features[feature] || false;
};

export const isDebugEnabled = (): boolean => {
  const config = getEnvironmentConfig();
  return config.enableDebugMode;
};

export const isDevelopmentMode = (): boolean => {
  const config = getEnvironmentConfig();
  return config.isDevelopmentMode;
};

export const isProductionMode = (): boolean => {
  const config = getEnvironmentConfig();
  return config.isProductionMode;
};

export const shouldUseMockData = (): boolean => {
  const config = getEnvironmentConfig();
  return config.enableMockData;
};

export const areDevToolsEnabled = (): boolean => {
  const config = getEnvironmentConfig();
  return config.enableDevTools;
};

export const isLoggingEnabled = (): boolean => {
  const config = getEnvironmentConfig();
  return config.enableLogging;
};

export const isPerformanceMonitoringEnabled = (): boolean => {
  const config = getEnvironmentConfig();
  return config.enablePerformanceMonitoring;
};

// Environment-specific logging with mode awareness
export const logger = {
  debug: (message: string, ...args: any[]) => {
    if (isDebugEnabled()) {
      console.log(`[${getEnvironmentConfig().mode.toUpperCase()}] [DEBUG] ${message}`, ...args);
    }
  },
  info: (message: string, ...args: any[]) => {
    if (isLoggingEnabled()) {
      console.info(`[${getEnvironmentConfig().mode.toUpperCase()}] [INFO] ${message}`, ...args);
    }
  },
  warn: (message: string, ...args: any[]) => {
    console.warn(`[${getEnvironmentConfig().mode.toUpperCase()}] [WARN] ${message}`, ...args);
  },
  error: (message: string, ...args: any[]) => {
    console.error(`[${getEnvironmentConfig().mode.toUpperCase()}] [ERROR] ${message}`, ...args);
  },
  dev: (message: string, ...args: any[]) => {
    if (isDevelopmentMode()) {
      console.log(`[DEV-ONLY] ${message}`, ...args);
    }
  },
};

// Performance monitoring - use the full performance monitor with additional simple methods
import fullPerformanceMonitor from './performance-monitor';

// Create enhanced performance monitor with additional methods
const enhancedPerformanceMonitor = {
  ...fullPerformanceMonitor,
  start: (label: string) => {
    if (isPerformanceMonitoringEnabled()) {
      console.time(`${label}`);
    }
  },
  end: (label: string) => {
    if (isPerformanceMonitoringEnabled()) {
      console.timeEnd(`${label}`);
    }
  },
  mark: (name: string) => {
    if (isPerformanceMonitoringEnabled() && typeof performance !== 'undefined') {
      performance.mark(name);
    }
  },
};

export { enhancedPerformanceMonitor as performanceMonitor };

// Environment switcher utility (for development)
export const switchEnvironment = (newMode: EnvironmentMode) => {
  if (isDevelopmentMode()) {
    localStorage.setItem('env_mode', newMode);
    logger.info(`Environment switched to ${newMode}. Please refresh the page.`);
  } else {
    logger.warn('Environment switching is only available in development mode');
  }
};

// Export default config
export default getEnvironmentConfig();
