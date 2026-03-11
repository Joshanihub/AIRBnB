/**
 * Authentication Configuration
 * Single source of truth for auth-related constants
 * Production-ready with strict enforcement
 */

import { Role } from '@prisma/client';

// Re-export Role as UserRole for backward compatibility
export { Role as UserRole };

export enum AuthProvider {
  EMAIL = 'EMAIL',
  PHONE = 'PHONE',
  GOOGLE = 'GOOGLE'
}

export const AUTH_CONFIG = {
  // JWT Configuration
  JWT: {
    ACCESS_TOKEN_EXPIRY: '15m',
    REFRESH_TOKEN_EXPIRY: '7d',
    ISSUER: 'bnb-backend',
    AUDIENCE: 'bnb-app'
  },

  // Password Requirements
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
    REQUIRE_SPECIAL: true,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
  },

  // Rate Limiting
  RATE_LIMIT: {
    LOGIN_ATTEMPTS: 5,
    LOGIN_WINDOW_MINUTES: 15,
    OTP_REQUESTS: 3,
    OTP_WINDOW_HOURS: 1,
    REGISTRATION_ATTEMPTS: 3,
    REGISTRATION_WINDOW_HOURS: 1
  },

  // OTP Configuration
  OTP: {
    LENGTH: 6,
    EXPIRY_MINUTES: 10,
    MAX_ATTEMPTS: 3
  },

  // Allowed Roles for Registration
  REGISTRABLE_ROLES: [Role.CLIENT, Role.HOST] as Role[],

  // Roles that require manual provisioning
  ADMIN_ROLES: [Role.SUPER_ADMIN] as Role[], // Super Admin requires manual provisioning

  // Development Credentials (NEVER use in production)
  DEV_CREDENTIALS: {
    CLIENT_EMAIL: {
      email: 'client.dev@bnb.app',
      password: 'Client@12345',
      role: Role.CLIENT,
      provider: AuthProvider.EMAIL
    },
    CLIENT_PHONE: {
      phone: '+254711000001',
      role: Role.CLIENT,
      provider: AuthProvider.PHONE
    },
    HOST_EMAIL: {
      email: 'host.dev@bnb.app',
      password: 'Host@12345',
      role: Role.HOST,
      provider: AuthProvider.EMAIL
    },
    HOST_PHONE: {
      phone: '+254722000002',
      role: Role.HOST,
      provider: AuthProvider.PHONE
    },
    SUPER_ADMIN: {
      email: 'admin@bnb.app',
      password: 'Admin@12345',
      role: Role.SUPER_ADMIN,
      provider: AuthProvider.EMAIL
    }
  }
} as const;

// Role-based route prefixes
export const ROLE_ROUTES = {
  [Role.CLIENT]: '/client',
  [Role.HOST]: '/host',
  [Role.SUPER_ADMIN]: '/admin',
  [Role.ADMIN]: '/admin',
  [Role.GATEKEEPER]: '/admin',
  [Role.STAFF]: '/admin'
} as const;

// Helper function to validate role
export const isValidRole = (role: string): role is Role => {
  return Object.values(Role).includes(role as Role);
};

// Helper function to validate auth provider
export const isValidAuthProvider = (provider: string): provider is AuthProvider => {
  return Object.values(AuthProvider).includes(provider as AuthProvider);
};

// Helper function to check if role can self-register
export const canSelfRegister = (role: Role): boolean => {
  return AUTH_CONFIG.REGISTRABLE_ROLES.includes(role);
};

// Helper function to check if role requires manual provisioning
export const requiresManualProvisioning = (role: Role): boolean => {
  return AUTH_CONFIG.ADMIN_ROLES.includes(role);
};

// Validate password strength
export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (password.length < AUTH_CONFIG.PASSWORD.MIN_LENGTH) {
    errors.push(`Password must be at least ${AUTH_CONFIG.PASSWORD.MIN_LENGTH} characters`);
  }

  if (AUTH_CONFIG.PASSWORD.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (AUTH_CONFIG.PASSWORD.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (AUTH_CONFIG.PASSWORD.REQUIRE_NUMBER && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (AUTH_CONFIG.PASSWORD.REQUIRE_SPECIAL && !/[@$!%*?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

// Get route prefix for role
export const getRoleRoute = (role: Role): string => {
  return ROLE_ROUTES[role];
};

// Check if email/phone is a development credential
export const isDevelopmentCredential = (identifier: string): boolean => {
  const devCreds = AUTH_CONFIG.DEV_CREDENTIALS;
  return (
    identifier === devCreds.CLIENT_EMAIL.email ||
    identifier === devCreds.CLIENT_PHONE.phone ||
    identifier === devCreds.HOST_EMAIL.email ||
    identifier === devCreds.HOST_PHONE.phone ||
    identifier === devCreds.SUPER_ADMIN.email
  );
};
