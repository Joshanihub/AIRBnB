# 🚀 AIRBnB Platform - Go Live Deployment Guide

This comprehensive guide covers everything needed to deploy the AIRBnB platform to production.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Mobile App Deployment](#mobile-app-deployment)
7. [Post-Deployment](#post-deployment)
8. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

### Required Accounts

| Service | Purpose | Link |
|---------|---------|------|
| GitHub | Code hosting | https://github.com |
| Railway/Render | Backend hosting | https://railway.app or https://render.com |
| Vercel | Frontend hosting | https://vercel.com |
| PostgreSQL | Database | https://neon.tech or https://supabase.com |
| Cloudinary | Image storage | https://cloudinary.com |
| Google Cloud | OAuth & Maps | https://console.cloud.google.com |
| Expo | Mobile builds | https://expo.dev |

### Required API Keys

- **Google OAuth Client ID** - For Google Sign-In
- **Google Maps API Key** - For maps on mobile
- **Mapbox Token** - For web maps
- **Cloudinary API Key** - For image uploads
- **M-Pesa Credentials** - For Kenya payments (optional)
- **Stripe Keys** - For international payments (optional)
- **SendGrid API Key** - For emails (optional)
- **OpenWeather API Key** - For weather data (optional)

---

## Environment Setup

### Backend Environment Variables

Create these in your Railway/Render dashboard:

```bash
# Core
DATABASE_URL=postgresql://user:pass@host:5432/dbname
PORT=5000
NODE_ENV=production
BACKEND_URL=https://api.yourdomain.com
FRONTEND_URL=https://yourdomain.com

# Auth
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
REFRESH_SECRET=your-refresh-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-jwt-refresh-secret-min-32-chars

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Payments - M-Pesa
MPESA_CONSUMER_KEY=your-mpesa-consumer-key
MPESA_CONSUMER_SECRET=your-mpesa-consumer-secret
MPESA_PASSKEY=your-mpesa-passkey
MPESA_SHORTCODE=your-shortcode
MPESA_STK_CALLBACK_URL=https://api.yourdomain.com/api/v1/payments/mpesa/callback

# Payments - Stripe (optional)
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Storage
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (optional)
SENDGRID_API_KEY=SG.xxx

# Weather (optional)
OPENWEATHER_API_KEY=your-api-key

# Monitoring (optional)
SENTRY_DSN=https://xxx@sentry.io/xxx
```

### Frontend Environment Variables

Create these in your Vercel dashboard:

```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_ENV=production
NEXT_PUBLIC_ENABLE_SUPER_ADMIN=true
```

---

## Database Setup

### 1. Create PostgreSQL Database

**Option A: Neon (Recommended)**
```bash
# Go to https://neon.tech
# Create a new project
# Copy the connection string
```

**Option B: Supabase**
```bash
# Go to https://supabase.com
# Create a new project
# Get connection string from Settings > Database
```

### 2. Run Migrations

```bash
cd bnb-backend

# Set DATABASE_URL environment variable
export DATABASE_URL="your-connection-string"

# Generate Prisma client
npx prisma generate --schema=./prisma/schema.prisma

# Run migrations
npx prisma migrate deploy --schema=./prisma/schema.prisma
```

### 3. Seed Production Data

```bash
npm run seed:production
```

This will create:
- Subscription plans (Free, Pro, Premium)
- Features for each plan
- Room amenities
- Service categories
- Outcome categories
- Default super admin user

**Important:** Change the default admin password immediately after first login!

---

## Backend Deployment

### Option A: Railway

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login to Railway
railway login

# 3. Initialize project
cd bnb-backend
railway init

# 4. Add PostgreSQL
railway add --plugin postgresql

# 5. Set environment variables
railway variables set JWT_SECRET="your-secret"
railway variables set GOOGLE_CLIENT_ID="your-client-id"
# ... add all other variables

# 6. Deploy
railway up

# 7. Generate public URL
railway domain
```

### Option B: Render

1. Push code to GitHub
2. Go to https://render.com
3. Create new Web Service
4. Connect GitHub repository
5. Configure:
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npm run start`
   - **Environment:** Add all environment variables
6. Deploy

### Post-Deploy Backend Tasks

```bash
# Run migrations (if not auto-run)
curl -X POST https://api.yourdomain.com/api/v1/admin/migrate \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Seed production data
curl -X POST https://api.yourdomain.com/api/v1/admin/seed \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## Frontend Deployment

### Vercel Deployment

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy
vercel

# 4. Deploy to production
vercel --prod
```

### Or via Vercel Dashboard

1. Go to https://vercel.com
2. Import GitHub repository
3. Configure:
   - **Framework Preset:** Next.js
   - **Root Directory:** ./ (default)
   - **Environment Variables:** Add all NEXT_PUBLIC_* variables
4. Deploy

### Configure Custom Domain

1. Go to Project Settings > Domains
2. Add your domain (e.g., `yourdomain.com`)
3. Add DNS records as instructed
4. Wait for SSL certificate provisioning

---

## Mobile App Deployment

### 1. Configure App

Update `bnb-mobile/app.json`:
```json
{
  "expo": {
    "name": "AIRBnb",
    "slug": "bnb-mobile",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.yourcompany.airbnb",
      "config": {
        "googleMapsApiKey": "YOUR_GOOGLE_MAPS_API_KEY"
      }
    },
    "android": {
      "package": "com.yourcompany.airbnb",
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
        }
      }
    },
    "extra": {
      "apiBaseUrl": "https://api.yourdomain.com/api/v1",
      "googleClientId": "YOUR_GOOGLE_CLIENT_ID"
    }
  }
}
```

### 2. Build with EAS

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Or build for both
eas build --platform all
```

### 3. Submit to Stores

**iOS (App Store):**
```bash
eas submit --platform ios
# You'll need:
# - Apple ID
# - App Store Connect App ID
```

**Android (Play Store):**
```bash
eas submit --platform android
# You'll need:
# - Google Service Account JSON key
```

---

## Post-Deployment

### 1. Verify Deployment

**Backend Health Check:**
```bash
curl https://api.yourdomain.com/health
# Expected: {"status":"UP","mode":"production"}
```

**Frontend:**
- Visit https://yourdomain.com
- Test login/registration
- Test property search
- Test booking flow

**Mobile:**
- Install app on test device
- Test all authentication methods
- Test core features

### 2. Create Admin User

```bash
# Use the seeded admin or create new one
# Login at: https://yourdomain.com/super-admin-login
# Default: admin@yourdomain.com / Admin123!@#
# CHANGE PASSWORD IMMEDIATELY!
```

### 3. Configure Payment Webhooks

**M-Pesa Callback URL:**
```
https://api.yourdomain.com/api/v1/payments/mpesa/callback
```

**Stripe Webhook:**
```
https://api.yourdomain.com/api/v1/payments/stripe/webhook
```

### 4. Test Payments

- Test M-Pesa STK Push (sandbox first)
- Test Stripe checkout (test mode)
- Verify webhooks receive correct data

---

## Monitoring & Maintenance

### Health Monitoring

```bash
# Backend health
curl https://api.yourdomain.com/health

# Database connection
curl https://api.yourdomain.com/api/v1/admin/health/db

# All services
curl https://api.yourdomain.com/api/v1/admin/health/all
```

### Logs

**Railway:**
```bash
railway logs
```

**Render:**
- View logs in dashboard

**Vercel:**
- View logs in deployment dashboard

### Error Tracking (Sentry)

1. Create project at https://sentry.io
2. Add DSN to environment variables
3. Errors will automatically be reported

### Regular Maintenance

**Weekly:**
- Check error logs
- Review failed payments
- Monitor API response times

**Monthly:**
- Update dependencies (check security advisories)
- Review database storage
- Check SSL certificate expiration

**Quarterly:**
- Security audit
- Performance optimization
- Database backup verification

---

## Quick Reference Commands

```bash
# Deploy backend
cd bnb-backend && railway up

# Deploy frontend
vercel --prod

# Build mobile
eas build --platform all

# Run migrations
npx prisma migrate deploy

# Seed database
npm run seed:production

# View logs
railway logs
```

---

## Support & Resources

- **Documentation:** `/docs` folder
- **API Reference:** `/docs/API_CONTRACTS.md`
- **Admin Guide:** `/docs/ADMIN_USER_MANUAL.md`
- **Deployment Guide:** `/DEPLOYMENT_GUIDE.md`

---

## Checklist Before Going Live

- [ ] All environment variables configured
- [ ] Database migrated and seeded
- [ ] Admin password changed
- [ ] SSL certificates active
- [ ] Payment webhooks configured
- [ ] Email service configured
- [ ] Error tracking enabled
- [ ] Custom domain configured
- [ ] Mobile apps submitted to stores
- [ ] Test booking completed end-to-end
- [ ] Test payment processed
- [ ] Terms of service page visible
- [ ] Privacy policy page visible
- [ ] Support contact configured

---

**🚀 Your platform is now live!**