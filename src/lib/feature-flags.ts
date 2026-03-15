/**
 * Mira Platform - Feature Flags System
 * 
 * Centralized feature flag management for environment-specific toggles
 * Supports runtime configuration and A/B testing capabilities
 */

export interface FeatureFlag {
  key: string;
  description: string;
  defaultValue: boolean;
  environments: {
    development?: boolean;
    staging?: boolean;
    production?: boolean;
  };
  category: 'security' | 'payment' | 'ui' | 'api' | 'testing' | 'ai' | 'analytics';
  requiresRestart?: boolean;
}

// Feature flags configuration
export const FEATURE_FLAGS: Record<string, FeatureFlag> = {
  // Security Features
  OTP_MOCK_MODE: {
    key: 'OTP_MOCK_MODE',
    description: 'Use mock OTP service for testing',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: false
    },
    category: 'security',
    requiresRestart: false
  },

  REQUIRE_2FA_FOR_ADMINS: {
    key: 'REQUIRE_2FA_FOR_ADMINS',
    description: 'Require 2FA authentication for admin users',
    defaultValue: true,
    environments: {
      development: false,
      staging: true,
      production: true
    },
    category: 'security',
    requiresRestart: false
  },

  RATE_LIMIT_STRICT: {
    key: 'RATE_LIMIT_STRICT',
    description: 'Enable strict rate limiting',
    defaultValue: false,
    environments: {
      development: false,
      staging: true,
      production: true
    },
    category: 'security',
    requiresRestart: false
  },

  ENABLE_AUDIT_LOGGING: {
    key: 'ENABLE_AUDIT_LOGGING',
    description: 'Enable comprehensive audit logging',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: true
    },
    category: 'security',
    requiresRestart: false
  },

  // Payment Features
  ENABLE_REAL_PAYMENT: {
    key: 'ENABLE_REAL_PAYMENT',
    description: 'Enable real payment processing',
    defaultValue: false,
    environments: {
      development: false,
      staging: false,
      production: true
    },
    category: 'payment',
    requiresRestart: false
  },

  MASKED_MODE: {
    key: 'MASKED_MODE',
    description: 'Use masked data in staging',
    defaultValue: true,
    environments: {
      development: false,
      staging: true,
      production: false
    },
    category: 'payment',
    requiresRestart: false
  },

  // UI Features
  ALLOW_ADMIN_HOST_ACTIONS: {
    key: 'ALLOW_ADMIN_HOST_ACTIONS',
    description: 'Allow admins to perform host actions',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: false
    },
    category: 'ui',
    requiresRestart: false
  },

  ENABLE_DEV_TOOLS: {
    key: 'ENABLE_DEV_TOOLS',
    description: 'Enable development tools in UI',
    defaultValue: false,
    environments: {
      development: true,
      staging: true,
      production: false
    },
    category: 'ui',
    requiresRestart: false
  },

  ENABLE_DEBUG_MODE: {
    key: 'ENABLE_DEBUG_MODE',
    description: 'Enable debug mode with verbose logging',
    defaultValue: false,
    environments: {
      development: true,
      staging: false,
      production: false
    },
    category: 'ui',
    requiresRestart: false
  },

  // API Features
  ENABLE_DATA_COPY_TO_STAGING: {
    key: 'ENABLE_DATA_COPY_TO_STAGING',
    description: 'Allow production data copy to staging',
    defaultValue: false,
    environments: {
      development: false,
      staging: false,
      production: false
    },
    category: 'api',
    requiresRestart: false
  },

  ENABLE_MOCK_DATA: {
    key: 'ENABLE_MOCK_DATA',
    description: 'Use mock data for development',
    defaultValue: false,
    environments: {
      development: false,
      staging: false,
      production: false
    },
    category: 'api',
    requiresRestart: false
  },

  // Testing Features
  ENABLE_PERFORMANCE_MONITORING: {
    key: 'ENABLE_PERFORMANCE_MONITORING',
    description: 'Enable performance monitoring and metrics',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: true
    },
    category: 'testing',
    requiresRestart: false
  },

  ENABLE_E2E_TEST_MODE: {
    key: 'ENABLE_E2E_TEST_MODE',
    description: 'Enable E2E testing mode with special test endpoints',
    defaultValue: false,
    environments: {
      development: false,
      staging: true,
      production: false
    },
    category: 'testing',
    requiresRestart: false
  },

  // AI Features
  ENABLE_AI_FEATURES: {
    key: 'ENABLE_AI_FEATURES',
    description: 'Enable AI-powered features and recommendations',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: true
    },
    category: 'ai',
    requiresRestart: false
  },

  ENABLE_AI_CHATBOT: {
    key: 'ENABLE_AI_CHATBOT',
    description: 'Enable AI chatbot for customer support',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: true
    },
    category: 'ai',
    requiresRestart: false
  },

  // Analytics Features
  ENABLE_ADVANCED_ANALYTICS: {
    key: 'ENABLE_ADVANCED_ANALYTICS',
    description: 'Enable advanced analytics and reporting',
    defaultValue: true,
    environments: {
      development: true,
      staging: true,
      production: true
    },
    category: 'analytics',
    requiresRestart: false
  },

  ENABLE_USER_BEHAVIOR_TRACKING: {
    key: 'ENABLE_USER_BEHAVIOR_TRACKING',
    description: 'Enable user behavior tracking for analytics',
    defaultValue: false,
    environments: {
      development: false,
      staging: true,
      production: true
    },
    category: 'analytics',
    requiresRestart: false
  }
};

// Environment detection
export function getCurrentEnvironment(): 'development' | 'staging' | 'production' {
  if (typeof window !== 'undefined') {
    // Client-side environment detection
    const hostname = window.location.hostname;
    
    if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
      return 'development';
    } else if (hostname.includes('staging') || hostname.includes('test')) {
      return 'staging';
    } else {
      return 'production';
    }
  } else {
    // Server-side environment detection
    const nodeEnv = process.env.NODE_ENV;
    const nextEnv = process.env.NEXT_PUBLIC_ENV;
    
    if (nextEnv === 'development' || nodeEnv === 'development') {
      return 'development';
    } else if (nextEnv === 'staging') {
      return 'staging';
    } else {
      return 'production';
    }
  }
}

// Feature flag evaluation
export function isFeatureEnabled(flagKey: string, environment?: string): boolean {
  const flag = FEATURE_FLAGS[flagKey];
  if (!flag) {
    console.warn(`Feature flag not found: ${flagKey}`);
    return false;
  }

  const currentEnv = environment || getCurrentEnvironment();
  
  // Check environment-specific value
  if (flag.environments[currentEnv] !== undefined) {
    return flag.environments[currentEnv]!;
  }

  // Fall back to default value
  return flag.defaultValue;
}

// Server-side feature flag check (for Next.js API routes)
export function isFeatureEnabledServer(flagKey: string): boolean {
  const flag = FEATURE_FLAGS[flagKey];
  if (!flag) {
    console.warn(`Feature flag not found: ${flagKey}`);
    return false;
  }

  const nodeEnv = process.env.NODE_ENV;
  const nextEnv = process.env.NEXT_PUBLIC_ENV;
  
  let currentEnv: 'development' | 'staging' | 'production';
  
  if (nextEnv === 'development' || nodeEnv === 'development') {
    currentEnv = 'development';
  } else if (nextEnv === 'staging') {
    currentEnv = 'staging';
  } else {
    currentEnv = 'production';
  }

  // Check environment-specific value
  if (flag.environments[currentEnv] !== undefined) {
    return flag.environments[currentEnv]!;
  }

  return flag.defaultValue;
}

// Client-side hook for feature flags
export function useFeatureFlag(flagKey: string): boolean {
  const enabled = isFeatureEnabled(flagKey);
  
  // Log feature flag usage in development
  if (getCurrentEnvironment() === 'development') {
    console.log(`🚩 Feature Flag: ${flagKey} = ${enabled}`);
  }
  
  return enabled;
}

// Get all feature flags for current environment
export function getAllFeatureFlags(): Record<string, boolean> {
  const currentEnv = getCurrentEnvironment();
  const flags: Record<string, boolean> = {};

  Object.entries(FEATURE_FLAGS).forEach(([key, flag]) => {
    flags[key] = isFeatureEnabled(key, currentEnv);
  });

  return flags;
}

// Feature flag validation
export function validateFeatureFlags(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  Object.entries(FEATURE_FLAGS).forEach(([key, flag]) => {
    // Check if flag has at least one environment configured
    const hasEnvironmentConfig = Object.keys(flag.environments).length > 0;
    if (!hasEnvironmentConfig) {
      errors.push(`Feature flag ${key} has no environment configuration`);
    }

    // Check if flag has valid category
    const validCategories = ['security', 'payment', 'ui', 'api', 'testing', 'ai', 'analytics'];
    if (!validCategories.includes(flag.category)) {
      errors.push(`Feature flag ${key} has invalid category: ${flag.category}`);
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

// Feature flag middleware for Next.js
export function featureFlagMiddleware(req: any, res: any, next: any) {
  // Add feature flags to request object for use in API routes
  req.featureFlags = getAllFeatureFlags();
  next();
}

const featureFlags = {
  isFeatureEnabled,
  isFeatureEnabledServer,
  useFeatureFlag,
  getAllFeatureFlags,
  validateFeatureFlags,
  featureFlagMiddleware,
  getCurrentEnvironment,
  FEATURE_FLAGS
};

export default featureFlags;
