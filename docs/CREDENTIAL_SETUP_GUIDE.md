# Credential Setup Guide for HEARTH

**Date:** October 31, 2026  
**Status:** Ready for credential input  
**Security:** All templates use empty values - safe to commit

---

## Overview

This guide will walk you through setting up credentials step-by-step. I'll ask for each credential when needed, and you'll provide them one at a time through secure channels.

**IMPORTANT SECURITY RULES:**
- ✅ DO: Paste credentials directly into local `.env` files
- ❌ DON'T: Commit `.env` files to Git
- ❌ DON'T: Share credentials in chat/terminal output
- ✅ DO: Use deployment dashboards for production secrets

---

## Current Status

### ✅ Completed
1. Next.js warnings fixed and committed
2. Security vulnerabilities removed (NEXT_PUBLIC_API_TOKEN, NEXT_PUBLIC_ENABLE_SUPER_ADMIN)
3. Environment templates updated with empty values
4. Backend API endpoint for admin feature check added

### ⏳ Ready for Setup
- Backend environment variables (bnb-backend/.env)
- Web environment variables (.env.local)
- Mobile environment variables (bnb-mobile/.env)

---

## Setup Order

We'll set up credentials in this order:

### Phase 1: Backend Critical (P0 - Required for startup)
1. NODE_ENV & PORT
2. Neon Database (DATABASE_URL, DIRECT_URL)
3. Better Auth Secret
4. Application URLs

### Phase 2: Backend Services (P1 - Required for features)
5. Google OAuth
6. Cloudinary
7. SendGrid (Email)
8. Africa's Talking (SMS)

### Phase 3: Backend Optional (P2 - Can defer)
9. M-PESA Payment Gateway
10. AI Services (Anthropic/OpenAI)

### Phase 4: Frontend (Public configuration)
11. Web environment (.env.local)
12. Mobile environment (.env)

---

## Phase 1: Backend Critical Setup

### Step 1: Runtime Configuration

**File:** `bnb-backend/.env`

```env
# Runtime
NODE_ENV="production"
PORT="4000"
```

**Instructions:**
- NODE_ENV: Use "development" for local, "production" for deployment
- PORT: Default 4000, or your preferred backend port

**Ready to proceed?** When you're ready, I'll ask for the Neon database credentials.

---

### Step 2: Neon Database

You'll need to create a Neon project first:

1. Visit: https://console.neon.tech
2. Click "New Project"
3. Name: `hearth-production` (or your preference)
4. Region: Choose closest to your users (e.g., `aws-us-east-2`)
5. Click "Create Project"

Once created, you'll see two connection strings:

**Pooled connection** (for app runtime):
```
postgresql://user:pass@ep-xxx-pooler.us-east-2.aws.neon.tech/hearth?sslmode=require
```

**Direct connection** (for migrations):
```
postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/hearth?sslmode=require
```

**File:** `bnb-backend/.env`

```env
# Database
DATABASE_URL="[PASTE POOLED CONNECTION HERE]"
DIRECT_URL="[PASTE DIRECT CONNECTION HERE]"
```

**Security:** These contain passwords - never commit this file!

---

### Step 3: Better Auth Secret

Generate a secure secret:

```bash
openssl rand -base64 32
```

Copy the output (will look like: `abcXYZ123...`)

**File:** `bnb-backend/.env`

```env
# Authentication
BETTER_AUTH_SECRET="[PASTE GENERATED SECRET]"
BETTER_AUTH_URL="http://localhost:4000"

# Legacy JWT (for backward compatibility)
JWT_SECRET="[GENERATE ANOTHER: openssl rand -base64 32]"
REFRESH_SECRET="[GENERATE ANOTHER: openssl rand -base64 32]"
```

**Production:** Update BETTER_AUTH_URL to your actual backend URL

---

### Step 4: Application URLs

**File:** `bnb-backend/.env`

```env
# URLs
FRONTEND_URL="http://localhost:3000"
BACKEND_URL="http://localhost:4000"
APP_URL="http://localhost:3000"
```

**Production values:**
```env
FRONTEND_URL="https://hearth.app"
BACKEND_URL="https://api.hearth.app"
APP_URL="https://hearth.app"
```

---

## Phase 2: Backend Services Setup

### Step 5: Google OAuth

1. Visit: https://console.cloud.google.com/apis/credentials
2. Create OAuth 2.0 Client ID
3. Application type: Web application
4. Authorized redirect URIs:
   - `http://localhost:4000/api/v1/auth/google/callback` (development)
   - `https://api.hearth.app/api/v1/auth/google/callback` (production)
5. Copy Client ID and Client Secret

**File:** `bnb-backend/.env`

```env
# Google OAuth
GOOGLE_CLIENT_ID="[PASTE CLIENT ID]"
GOOGLE_CLIENT_SECRET="[PASTE CLIENT SECRET]"
```

---

### Step 6: Cloudinary

1. Visit: https://cloudinary.com/console
2. Dashboard shows: Cloud Name, API Key
3. Settings → Security → API Secret

**File:** `bnb-backend/.env`

```env
# Cloudinary
CLOUDINARY_CLOUD_NAME="[YOUR CLOUD NAME]"
CLOUDINARY_API_KEY="[YOUR API KEY]"
CLOUDINARY_API_SECRET="[YOUR API SECRET]"
```

**Security:** Only API_SECRET is sensitive - keep it backend-only!

---

### Step 7: SendGrid (Email)

1. Visit: https://app.sendgrid.com/settings/api_keys
2. Click "Create API Key"
3. Name: `Hearth Backend - 2026-10-31`
4. Permissions: Full Access (or minimal: Mail Send)
5. Copy the API key (shown only once!)

**File:** `bnb-backend/.env`

```env
# Email
SENDGRID_API_KEY="[PASTE API KEY]"
SENDGRID_FROM_EMAIL="noreply@yourdomain.com"
SYSTEM_EMAIL="system@yourdomain.com"
```

**Alternative:** If not using SendGrid, configure SMTP instead (see template)

---

### Step 8: Africa's Talking (SMS)

1. Visit: https://account.africastalking.com/apps
2. Select your app → Settings → API Key
3. Click "Generate New API Key"
4. Copy the key and username

**File:** `bnb-backend/.env`

```env
# SMS
AT_API_KEY="[PASTE API KEY]"
AT_USERNAME="[YOUR USERNAME]"  # "sandbox" for testing
```

---

## Phase 3: Backend Optional Setup

### Step 9: M-PESA (Payment Gateway)

**For testing/sandbox:**

1. Visit: https://developer.safaricom.co.ke
2. Login → My Apps → Select your app
3. Click "Generate New Keys"
4. Copy Consumer Key, Consumer Secret, Passkey

**File:** `bnb-backend/.env`

```env
# M-PESA
MPESA_CONSUMER_KEY="[PASTE CONSUMER KEY]"
MPESA_CONSUMER_SECRET="[PASTE CONSUMER SECRET]"
MPESA_PASSKEY="[PASTE PASSKEY]"
MPESA_SHORTCODE="174379"  # Sandbox shortcode
MPESA_ENVIRONMENT="sandbox"
MPESA_CALLBACK_URL="https://your-backend.railway.app/api/v1/payments/callback"
```

**Production:** Use live credentials after Safaricom approval

---

### Step 10: AI Services (Optional)

**Anthropic (Claude):**

1. Visit: https://console.anthropic.com/settings/keys
2. Click "Create Key"
3. Name: `Hearth Backend - 2026-10-31`
4. Copy the key

**OpenAI (GPT):**

1. Visit: https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Name: `Hearth Backend - 2026-10-31`
4. Copy the key

**File:** `bnb-backend/.env`

```env
# AI Services (Optional)
AI_PROVIDER="anthropic"  # or "openai"
ANTHROPIC_API_KEY="[PASTE IF USING ANTHROPIC]"
OPENAI_API_KEY="[PASTE IF USING OPENAI]"
```

---

## Phase 4: Frontend Environment Setup

### Step 11: Web Environment

**File:** `.env.local` (create if doesn't exist)

```env
# Web Frontend
NEXT_PUBLIC_API_URL="http://localhost:4000/api/v1"
NEXT_PUBLIC_AUTH_URL="http://localhost:4000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_ENV="development"

# Maps (Optional)
NEXT_PUBLIC_MAPBOX_TOKEN="[YOUR MAPBOX TOKEN]"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="[YOUR GOOGLE MAPS KEY]"

# Cloudinary (Public)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="[YOUR CLOUD NAME]"
NEXT_PUBLIC_CLOUDINARY_API_KEY="[YOUR API KEY]"  # Public key only

# Google OAuth (Public Client ID)
NEXT_PUBLIC_GOOGLE_CLIENT_ID="[SAME AS BACKEND]"
```

**Production (.env.local on Vercel):**
```env
NEXT_PUBLIC_API_URL="https://api.hearth.app/api/v1"
NEXT_PUBLIC_AUTH_URL="https://api.hearth.app"
NEXT_PUBLIC_APP_URL="https://hearth.app"
NEXT_PUBLIC_ENV="production"
```

---

### Step 12: Mobile Environment

**File:** `bnb-mobile/.env` (create if doesn't exist)

```env
# Mobile App
EXPO_PUBLIC_ENV="development"
EXPO_PUBLIC_APP_NAME="Hearth"
EXPO_PUBLIC_APP_VERSION="1.0.0"
EXPO_PUBLIC_API_BASE_URL="http://localhost:4000/api/v1"
EXPO_PUBLIC_AUTH_URL="http://localhost:4000"

# Maps (Optional)
EXPO_PUBLIC_MAPBOX_TOKEN="[YOUR MAPBOX TOKEN]"
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY="[YOUR GOOGLE MAPS KEY]"
EXPO_PUBLIC_GOOGLE_CLIENT_ID="[YOUR CLIENT ID]"
```

**Production (use EAS Secrets):**
```bash
cd bnb-mobile
# Create .env.production (DO NOT COMMIT)
# Then: eas secret:push --scope project --env-file .env.production
# Delete .env.production after upload
```

---

## Configuration Flags

**File:** `bnb-backend/.env`

```env
# Runtime Modes
EXTERNAL_PROVIDER_MODE="mock"  # or "sandbox" or "production"
STORAGE_MODE="local"  # or "s3"
DISABLE_REDIS="true"  # or "false" if using Redis
DEBUG_LOGGING="false"

# Feature Flags
ADMIN_SETUP_ENABLED="true"
MAINTENANCE_MODE="false"
ALLOW_REGISTRATIONS="true"
PAYMENTS_ENABLED="true"
```

---

## Deployment Platforms

### Railway (Backend)

1. Visit: https://railway.app/dashboard
2. Select project → Variables tab
3. Add each variable manually
4. Click "Deploy"

### Vercel (Web)

1. Visit: https://vercel.com/dashboard
2. Select project → Settings → Environment Variables
3. Add for "Production" environment
4. Redeploy

### EAS (Mobile)

```bash
cd bnb-mobile
eas secret:push --scope project --env-file .env.production
rm .env.production  # Delete after upload
eas build --platform all --profile production
```

---

## Verification Checklist

### Backend
- [ ] Backend starts: `cd bnb-backend && npm run dev`
- [ ] No environment errors in logs
- [ ] Database connection successful
- [ ] Health check passes: `curl http://localhost:4000/health`

### Web
- [ ] Web starts: `npm run dev`
- [ ] No environment errors
- [ ] Can connect to backend API
- [ ] Maps load (if configured)

### Mobile
- [ ] Mobile starts: `cd bnb-mobile && npm start`
- [ ] No environment errors
- [ ] Can connect to backend API

---

## Security Reminders

✅ **DO:**
- Use deployment dashboards for production secrets
- Generate unique secrets per environment
- Rotate credentials if exposed
- Keep `.env` files in `.gitignore`

❌ **DON'T:**
- Commit `.env` files to Git
- Share credentials in chat/email
- Reuse secrets across environments
- Use weak or default secrets

---

## Next Steps

**When ready:**
1. I'll ask for each credential one at a time
2. You provide them via secure method
3. I'll guide you to paste them in the correct files
4. We'll verify each step works

**Ready to start?** Let me know when you want to begin credential setup!

---

**Document Version:** 1.0  
**Last Updated:** October 31, 2026  
**Related:** Phase 1C Preparation, Security Audit
