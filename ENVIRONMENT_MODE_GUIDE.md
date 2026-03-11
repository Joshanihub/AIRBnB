# Environment Mode Switching Guide

This guide explains how to use the development/production mode switching system implemented in your AIRBnB application.

## Overview

The application now supports three distinct environment modes:
- **Development**: Full debugging capabilities, mock data, local APIs
- **Staging**: Production-like setup with some debugging enabled
- **Production**: Optimized, secure, production-ready configuration

## Quick Start

### 1. Running in Different Modes

```bash
# Development mode (default)
npm run dev:development

# Production mode (local)
npm run dev:production

# Staging mode
npm run dev:staging

# Build for specific environment
npm run build:production
npm run build:development
npm run build:staging
```

### 2. Manual Environment Switching

```bash
# Switch environment files manually
npm run env:dev      # Sets .env.development as active
npm run env:prod     # Sets .env.production as active
npm run env:staging  # Sets .env.staging as active
```

## Environment Files

### `.env.development`
- **Purpose**: Local development with full debugging
- **API**: `http://localhost:5000/api/v1`
- **Features**: Debug mode, logging, performance monitoring, dev tools
- **Mock Data**: Can be enabled
- **Super Admin**: Enabled

### `.env.staging`
- **Purpose**: Production-like testing environment
- **API**: `https://api-staging.bnb.app/api/v1`
- **Features**: Limited debugging, logging enabled
- **Mock Data**: Disabled
- **Super Admin**: Enabled

### `.env.production`
- **Purpose**: Live production environment
- **API**: `https://api.bnb.app/api/v1`
- **Features**: All debugging disabled, optimized
- **Mock Data**: Disabled
- **Super Admin**: Disabled (by default)

## UI Components

### EnvironmentSwitcher Component

Three variants available:

```tsx
// Compact version (badge + settings icon)
<EnvironmentSwitcher variant="compact" />

// Dropdown version
<EnvironmentSwitcher variant="dropdown" />

// Detailed version (full panel)
<EnvironmentSwitcher variant="detailed" />
```

### DevTools Component

Comprehensive development tools panel with:
- Environment switching
- Console logging
- Performance metrics
- Local storage viewer
- Quick actions

```tsx
<DevTools />
```

## Environment Configuration

### Key Environment Variables

| Variable | Development | Staging | Production |
|----------|-------------|---------|------------|
| `NEXT_PUBLIC_ENV` | development | staging | production |
| `NEXT_PUBLIC_API_URL` | localhost | staging API | production API |
| `NEXT_PUBLIC_ENABLE_DEV_TOOLS` | true | true | false |
| `NEXT_PUBLIC_ENABLE_DEBUG_MODE` | true | false | false |
| `NEXT_PUBLIC_ENABLE_LOGGING` | true | true | false |
| `NEXT_PUBLIC_ENABLE_MOCK_DATA` | false | false | false |

### Dynamic Configuration

The environment system automatically:
- Detects environment changes
- Updates API URLs dynamically
- Enables/disables features based on mode
- Provides appropriate logging levels

## Development Features

### In Development Mode Only:

1. **Environment Switching**: Switch between modes without restart
2. **DevTools Panel**: Comprehensive debugging interface
3. **Mock Data**: Toggle mock data for testing
4. **Performance Monitoring**: Detailed performance metrics
5. **Enhanced Logging**: Full console capture and export
6. **Storage Inspector**: View and manage localStorage

### Production Optimizations:

1. **Console Removal**: Console statements removed in production builds
2. **Bundle Optimization**: Code splitting and minification
3. **Performance Monitoring**: Disabled for better performance
4. **Error Tracking**: Sentry integration for production errors
5. **Analytics**: Google Analytics tracking enabled

## API Configuration

### Dynamic API URLs

The API configuration automatically updates based on environment:

```typescript
// In development
http://localhost:5000/api/v1

// In staging  
https://api-staging.bnb.app/api/v1

// In production
https://api.bnb.app/api/v1
```

### Environment-Aware API Client

The API client (`src/services/api.ts`) automatically:
- Uses environment-specific base URLs
- Updates URLs when environment changes
- Provides environment-aware logging
- Handles authentication tokens appropriately

## Usage Examples

### Adding Environment-Specific Code

```typescript
import { isDevelopmentMode, isProductionMode, logger } from '@/lib/environment';

// Only run in development
if (isDevelopmentMode()) {
  logger.debug('Development-only code');
  // Development-specific features
}

// Production optimizations
if (isProductionMode()) {
  // Production-specific optimizations
}
```

### Feature Flags

```typescript
import { isFeatureEnabled } from '@/lib/environment';

// Check if feature is enabled
if (isFeatureEnabled('realTimeMessaging')) {
  // Enable real-time messaging
}
```

### Environment-Aware Components

```tsx
import { areDevToolsEnabled } from '@/lib/environment';

// Only show dev tools in development
{areDevToolsEnabled() && <DevTools />}

// Show environment switcher
<EnvironmentSwitcher variant="compact" />
```

## Deployment

### Development Deployment

```bash
# Build for development
npm run build:development

# Start development server
npm run start:development
```

### Production Deployment

```bash
# Build for production
npm run build:production

# Start production server
npm run start:production
```

### Environment Variables in Production

Set these in your hosting platform (Vercel, Railway, etc.):

```bash
NEXT_PUBLIC_ENV=production
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api/v1
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_ENABLE_DEV_TOOLS=false
NEXT_PUBLIC_ENABLE_DEBUG_MODE=false
NEXT_PUBLIC_ENABLE_LOGGING=false
```

## Security Considerations

### Development vs Production

1. **API Keys**: Use different keys for each environment
2. **Credentials**: Never use production credentials in development
3. **Data**: Use mock or anonymized data in development
4. **Access**: Restrict development tools to development mode only

### Gatekeeper Configuration

```typescript
// Development (in .env.development)
NEXT_PUBLIC_GATEKEEPER_USERNAME=gatekeeper
NEXT_PUBLIC_GATEKEEPER_PASSWORD=Gatekeeper@12345

// Production (set in hosting platform)
NEXT_PUBLIC_GATEKEEPER_USERNAME=your-secure-username
NEXT_PUBLIC_GATEKEEPER_PASSWORD=your-secure-password
```

## Troubleshooting

### Environment Not Switching

1. Ensure you're in development mode
2. Check that dev tools are enabled
3. Refresh the page after switching
4. Check browser console for errors

### API URL Issues

1. Verify environment variables are set correctly
2. Check that the API server is running
3. Ensure proper CORS configuration
4. Check network tab in browser dev tools

### DevTools Not Showing

1. Verify `NEXT_PUBLIC_ENABLE_DEV_TOOLS=true` in environment
2. Check that you're not in production mode
3. Ensure component is properly imported
4. Check browser console for errors

## Best Practices

1. **Always use environment-specific URLs**
2. **Enable debugging only in development**
3. **Use mock data for development, not production**
4. **Test in staging before production deployment**
5. **Keep production credentials secure**
6. **Monitor performance in production**
7. **Use appropriate logging levels**

## Migration Guide

To migrate existing code:

1. Replace hardcoded API URLs with environment config
2. Add environment checks for development-only features
3. Update environment variables as needed
4. Test each environment mode
5. Update deployment scripts

This environment switching system provides a robust foundation for developing and deploying your AIRBnB application across different environments while maintaining security and performance standards.
