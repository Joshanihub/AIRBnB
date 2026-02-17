# Environment Variables Setup Guide

## Overview

This guide covers setting up environment variables for all platforms in the BNB production deployment.

## Quick Reference

| Platform | Template File | Where to Configure |
|----------|---------------|-------------------|
| Backend (Railway) | `.env.production.template` | Railway Dashboard → Variables |
| Frontend (Vercel) | `.env.vercel.template` | Vercel Dashboard → Environment Variables |
| Mobile (Expo) | `bnb-mobile/.env.production.template` | `bnb-mobile/.env` file |

## Step-by-Step Setup

### 1. Backend Environment Variables (Railway)

1. Go to your Railway project
2. Select the backend service
3. Go to Settings → Variables
4. Copy from `.env.production.template` and fill in values:

#### Required Variables
```bash
# Database (Railway provides this)
DATABASE_URL=postgresql://postgres:password@containers.railway.app:5432/railway

# JWT Secrets (generate secure random strings)
JWT_SECRET=your-super-secure-jwt-secret-min-32-characters
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-min-32-characters

# M-Pesa (Get from Safaricom Developer Portal)
MPESA_CONSUMER_KEY=your-safaricom-consumer-key
MPESA_CONSUMER_SECRET=your-safaricom-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-safaricom-passkey
MPESA_CALLBACK_URL=https://your-app-name.up.railway.app/api/payments/mpesa/callback

# Google OAuth (Get from Google Cloud Console)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email (SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@yourdomain.com

# Cloudinary (Get from Cloudinary Dashboard)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Security
CORS_ORIGIN=https://your-domain.vercel.app
GATEKEEPER_SECRET_KEY=your-gatekeeper-secret-key
GATEKEEPER_USERNAME=gatekeeper
GATEKEEPER_PASSWORD=Gatekeeper@12345
```

### 2. Frontend Environment Variables (Vercel)

1. Go to your Vercel project
2. Settings → Environment Variables
3. Copy from `.env.vercel.template`:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://your-backend-url.up.railway.app/api/v1

# Google Services
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id

# App Configuration
NEXT_PUBLIC_APP_NAME=BNB
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset

# Stripe (if using)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=true
NEXT_PUBLIC_ENABLE_CHAT=true
```

### 3. Mobile App Environment Variables

1. Copy `bnb-mobile/.env.production.template` to `bnb-mobile/.env`
2. Fill in the values:

```bash
# API Configuration
EXPO_PUBLIC_API_URL=https://your-backend-url.up.railway.app/api/v1

# Google Services
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id

# App Configuration
EXPO_PUBLIC_APP_NAME=BNB
EXPO_PUBLIC_APP_VERSION=1.0.0

# Analytics
EXPO_PUBLIC_ENABLE_ANALYTICS=true
EXPO_PUBLIC_SENTRY_DSN=your-sentry-dsn

# Notifications
EXPO_PUBLIC_ENABLE_PUSH=true
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-firebase-project-id
```

## Security Best Practices

### 1. Secret Generation
Use secure methods to generate secrets:

```bash
# Generate JWT secrets
openssl rand -base64 32

# Generate API keys
openssl rand -hex 16
```

### 2. Environment Separation
- **Development**: `.env.local`
- **Staging**: `.env.staging`
- **Production**: Platform-specific configuration

### 3. Access Control
- Limit access to production secrets
- Use different keys for staging/production
- Rotate keys quarterly

### 4. Validation
Add validation to ensure required variables are set:

```javascript
// backend/src/config/env.ts
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'GOOGLE_CLIENT_ID'
];

requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
});
```

## Common Setup Issues

### 1. CORS Errors
```bash
# Make sure this matches your frontend domain
CORS_ORIGIN=https://your-domain.vercel.app
```

### 2. M-Pesa Callbacks
```bash
# Must be publicly accessible HTTPS URL
MPESA_CALLBACK_URL=https://your-app-name.up.railway.app/api/payments/mpesa/callback
```

### 3. Google Maps
```bash
# Enable these APIs in Google Cloud Console:
# - Maps JavaScript API
# - Places API
# - Geocoding API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-key
```

### 4. Cloudinary Uploads
```bash
# Create unsigned upload preset in Cloudinary settings
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset-name
```

## Testing Configuration

### Backend
```bash
# Test environment variables
curl https://your-app-name.up.railway.app/health
```

### Frontend
```bash
# Test API connection
curl https://your-domain.vercel.app/api/health
```

### Mobile
```bash
# Test build
cd bnb-mobile
eas build --profile preview
```

## Deployment Checklist

- [ ] All required variables configured
- [ ] CORS origins set correctly
- [ ] API keys have proper permissions
- [ ] Callback URLs are publicly accessible
- [ ] Secrets are secure (not in code)
- [ ] Different keys for staging/production
- [ ] Monitoring and error tracking configured
- [ ] Rate limiting configured
- [ ] Backup procedures documented

## Troubleshooting

### Common Errors
1. **Database connection failed**: Check `DATABASE_URL`
2. **CORS errors**: Verify `CORS_ORIGIN`
3. **M-Pesa timeouts**: Check callback URL accessibility
4. **Google Maps not loading**: Verify API key and enabled APIs
5. **Image uploads failing**: Check Cloudinary configuration

### Debug Mode
Enable debug logging temporarily:

```bash
# Backend
DEBUG=true

# Frontend
NEXT_PUBLIC_DEBUG=true

# Mobile
EXPO_PUBLIC_DEBUG=true
```

Remember to disable debug mode in production!
