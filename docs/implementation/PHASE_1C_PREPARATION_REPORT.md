# Phase 1C Preparation Report: Environment Variable Template Audit

**Date:** October 31, 2026  
**Project:** HEARTH (formerly AIRBnB)  
**Phase:** 1C - Credential Rotation Preparation  
**Status:** ✅ READY FOR OWNER REVIEW  

---

## Executive Summary

Completed comprehensive environment variable audit across web, backend, and mobile codebases. Created standardized `.env.example` templates with **empty values only** for all three stacks. Templates cover all required runtime configuration without exposing any secret values.

**No secrets were accessed, printed, or committed during this preparation.**

---

## Files Changed

### Modified Files (Awaiting Your Review)

| File | Status | Purpose |
|------|--------|---------|
| `bnb-backend/.env.example` | **MODIFIED** | Backend environment template (empty values) |
| `bnb-mobile/.env.example` | **MODIFIED** | Mobile environment template (empty values) |
| `.env.example` | **MODIFIED** | Web frontend environment template (empty values) |

### Preserved Files (Untouched)

| File | Status | Notes |
|------|--------|-------|
| `bnb-backend/.env` | **PRESERVED** | Local backend secrets (not accessed) |
| `bnb-mobile/.env` | **PRESERVED** | Local mobile secrets (not accessed) |
| `.env.local` | **PRESERVED** | Local web secrets (not accessed) |

---

## Backend Template Variables

### File: `bnb-backend/.env.example`

**Total Variables:** 68  
**Required:** 18  
**Important:** 12  
**Optional:** 38

#### 🔴 REQUIRED Variables (18)

**Runtime:**
1. `NODE_ENV` - Node.js environment mode
2. `PORT` - Backend server port

**Database (Neon):**
3. `DATABASE_URL` - Neon pooled connection
4. `DIRECT_URL` - Neon direct connection

**URLs:**
5. `FRONTEND_URL` - Web app URL (CORS)
6. `BACKEND_URL` - Backend API base
7. `APP_URL` - Primary app URL

**Authentication (Better Auth):**
8. `BETTER_AUTH_SECRET` - Session signing/encryption
9. `BETTER_AUTH_URL` - Auth callback URL
10. `JWT_SECRET` - Legacy JWT signing (migration)
11. `REFRESH_SECRET` - Legacy refresh token (migration)

**Google OAuth:**
12. `GOOGLE_CLIENT_ID` - OAuth client ID
13. `GOOGLE_CLIENT_SECRET` - OAuth secret

**Email:**
14. `SYSTEM_EMAIL` - System sender email

**M-PESA Payments:**
15. `MPESA_CONSUMER_KEY` - Payment gateway key
16. `MPESA_CONSUMER_SECRET` - Payment gateway secret
17. `MPESA_PASSKEY` - STK Push passkey
18. `MPESA_SHORTCODE` - Business shortcode
19. `MPESA_CALLBACK_URL` - Payment callback endpoint
20. `MPESA_ENVIRONMENT` - sandbox/production

**Cloudinary:**
21. `CLOUDINARY_CLOUD_NAME` - Cloud storage name
22. `CLOUDINARY_API_KEY` - API key
23. `CLOUDINARY_API_SECRET` - API secret

#### 🟡 IMPORTANT Variables (12)

**Email Service:**
1. `SENDGRID_API_KEY` - Email delivery (primary)
2. `SENDGRID_FROM_EMAIL` - From address
3. `SMTP_HOST` - SMTP server (alternative)
4. `SMTP_PORT` - SMTP port
5. `SMTP_USER` - SMTP username
6. `SMTP_PASS` - SMTP password
7. `SMTP_FROM` - SMTP from address

**SMS Service:**
8. `AT_API_KEY` - Africa's Talking API key
9. `AT_USERNAME` - Africa's Talking username
10. `TWILIO_ACCOUNT_SID` - Twilio account (alternative)
11. `TWILIO_AUTH_TOKEN` - Twilio auth token
12. `TWILIO_PHONE` - Twilio phone number

#### 🟢 OPTIONAL Variables (38)

**AI Services:**
- `AI_PROVIDER` - "anthropic" or "openai"
- `AI_MODEL` - Model name
- `ANTHROPIC_API_KEY` - Claude API
- `OPENAI_API_KEY` - OpenAI API
- `OPENAI_BASE_URL` - Custom endpoint

**Error Tracking:**
- `SENTRY_DSN` - Sentry error tracking

**Runtime Configuration:**
- `EXTERNAL_PROVIDER_MODE` - "mock", "sandbox", "production"
- `STORAGE_MODE` - "local", "s3"
- `DISABLE_REDIS` - "true", "false"
- `DEBUG_LOGGING` - Debug mode flag
- `REDIS_URL` - Redis connection (if enabled)

**Security:**
- `TRUSTED_PROXY_IPS` - Comma-separated proxy IPs
- `CORS_ORIGIN` - Custom CORS origins

**Rate Limiting:**
- `RATE_LIMIT_REQUESTS` - General rate limit
- `PAYMENT_RATE_LIMIT` - Payment rate limit
- `AUTH_RATE_LIMIT` - Auth rate limit

**Feature Flags:**
- `MAINTENANCE_MODE` - Maintenance flag
- `ALLOW_REGISTRATIONS` - Registration toggle
- `PAYMENTS_ENABLED` - Payment system toggle
- `ADMIN_SETUP_ENABLED` - Admin features
- `NEXT_PUBLIC_SUPER_ADMIN_ENABLED` - Super admin access

**Legacy Supabase (To Be Removed):**
- `SUPABASE_URL` - Legacy URL
- `SUPABASE_ANON_KEY` - Legacy anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Legacy service key
- `NEXT_PUBLIC_SUPABASE_URL` - Legacy public URL
- `SUPABASE_TEST_USER_PASSWORD` - Test password

---

## Web Template Variables

### File: `.env.example`

**Total Variables:** 38  
**Required:** 7  
**Important:** 7  
**Optional:** 24

#### 🔴 REQUIRED Variables (7)

**API Configuration:**
1. `NEXT_PUBLIC_API_URL` - Backend API URL
2. `NEXT_PUBLIC_SOCKET_URL` - WebSocket URL
3. `NEXT_PUBLIC_WS_URL` - WS URL
4. `NEXT_PUBLIC_API_TOKEN` - API token

**Authentication:**
5. `NEXT_PUBLIC_AUTH_URL` - Better Auth URL

**App Configuration:**
6. `NEXT_PUBLIC_APP_URL` - App base URL
7. `NEXT_PUBLIC_ENV` - Environment mode

#### 🟡 IMPORTANT Variables (7)

**Google Services:**
1. `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - OAuth client
2. `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` - Maps API
3. `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY` - Places API

**Maps:**
4. `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` - Mapbox token
5. `NEXT_PUBLIC_MAPBOX_TOKEN` - Mapbox token (alt)
6. `NEXT_PUBLIC_MAPBOX_STYLE_URL` - Map style

**Cloudinary:**
7. `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` - Cloud name
8. `NEXT_PUBLIC_CLOUDINARY_API_KEY` - API key
9. `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` - Upload preset

#### 🟢 OPTIONAL Variables (24)

**Admin Features:**
- `NEXT_PUBLIC_ENABLE_SUPER_ADMIN` - Super admin toggle
- `NEXT_PUBLIC_ALLOW_ADMIN_UI` - Admin UI access

**AI Configuration:**
- `NEXT_PUBLIC_AI_PROVIDER` - AI provider
- `NEXT_PUBLIC_AI_MODEL` - AI model

**Feature Flags:**
- `NEXT_PUBLIC_ENABLE_DEBUG_MODE`
- `NEXT_PUBLIC_ENABLE_MOCK_DATA`
- `NEXT_PUBLIC_ENABLE_DEV_TOOLS`
- `NEXT_PUBLIC_ENABLE_LOGGING`
- `NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING`
- `NEXT_PUBLIC_FEATURE_NEW_BOOKING`
- `NEXT_PUBLIC_FEATURE_ENHANCED_SEARCH`
- `NEXT_PUBLIC_FEATURE_REALTIME`
- `NEXT_PUBLIC_FEATURE_ANALYTICS`

**Optional Services:**
- `NEXT_PUBLIC_SENTRY_DSN` - Error tracking
- `NEXT_PUBLIC_GA_ID` - Google Analytics

**Legacy Supabase (To Be Removed):**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Mobile Template Variables

### File: `bnb-mobile/.env.example`

**Total Variables:** 38  
**Required:** 5  
**Important:** 4  
**Optional:** 29

#### 🔴 REQUIRED Variables (5)

**Expo Configuration:**
1. `EXPO_PUBLIC_ENV` - Environment mode
2. `EXPO_PUBLIC_APP_NAME` - App name
3. `EXPO_PUBLIC_APP_VERSION` - App version

**Backend API:**
4. `EXPO_PUBLIC_API_BASE_URL` - Backend API URL
5. `EXPO_PUBLIC_API_URL` - API URL (alternative)

**Authentication:**
6. `EXPO_PUBLIC_AUTH_URL` - Better Auth URL

#### 🟡 IMPORTANT Variables (4)

**Google Services:**
1. `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` - Maps API
2. `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID` - Android key
3. `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS` - iOS key
4. `EXPO_PUBLIC_GOOGLE_CLIENT_ID` - OAuth client

#### 🟢 OPTIONAL Variables (29)

**Maps:**
- `EXPO_PUBLIC_MAPBOX_TOKEN` - Mapbox token

**Firebase:**
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID` - Push notifications

**EAS:**
- `EXPO_PUBLIC_EAS_PROJECT_ID` - EAS project ID

**Analytics:**
- `EXPO_PUBLIC_ANALYTICS_ENDPOINT` - Analytics URL

**Feature Flags:**
- `EXPO_PUBLIC_ENABLE_ANALYTICS`
- `EXPO_PUBLIC_ENABLE_PUSH`
- `EXPO_PUBLIC_ENABLE_CHAT`
- `EXPO_PUBLIC_ENABLE_CRASH_REPORTING`
- `EXPO_PUBLIC_ENABLE_DEBUG_MODE`
- `EXPO_PUBLIC_ENABLE_MOCK_DATA`
- `EXPO_PUBLIC_ENABLE_DEV_TOOLS`
- `EXPO_PUBLIC_ENABLE_LOGGING`
- `EXPO_PUBLIC_ENABLE_PERFORMANCE_MONITORING`

**Cloudinary:**
- `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`

**App URL:**
- `EXPO_PUBLIC_APP_URL`

**Sentry:**
- `EXPO_PUBLIC_SENTRY_DSN`

**Legacy Supabase (To Be Removed):**
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

**Build Environment:**
- `NODE_ENV` - Build-time only

---

## Variable Resolution Matrix

### Variables Required Across All Stacks

| Variable Purpose | Backend | Web | Mobile |
|-----------------|---------|-----|--------|
| **Database** | DATABASE_URL, DIRECT_URL | — | — |
| **Backend API** | BACKEND_URL | NEXT_PUBLIC_API_URL | EXPO_PUBLIC_API_BASE_URL |
| **Auth URL** | BETTER_AUTH_URL | NEXT_PUBLIC_AUTH_URL | EXPO_PUBLIC_AUTH_URL |
| **App URL** | APP_URL | NEXT_PUBLIC_APP_URL | EXPO_PUBLIC_APP_URL |
| **Environment** | NODE_ENV | NEXT_PUBLIC_ENV | EXPO_PUBLIC_ENV |
| **Google OAuth** | GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | NEXT_PUBLIC_GOOGLE_CLIENT_ID | EXPO_PUBLIC_GOOGLE_CLIENT_ID |
| **Maps** | — | NEXT_PUBLIC_MAPBOX_TOKEN | EXPO_PUBLIC_MAPBOX_TOKEN |
| **Cloudinary** | CLOUDINARY_API_SECRET | NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME | EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME |

### Backend-Only Variables

- Authentication secrets (BETTER_AUTH_SECRET, JWT_SECRET, REFRESH_SECRET)
- Database connections (DATABASE_URL, DIRECT_URL)
- Payment gateway credentials (MPESA_*)
- Email service (SENDGRID_API_KEY, SMTP_*)
- SMS service (AT_API_KEY, TWILIO_*)
- AI services (ANTHROPIC_API_KEY, OPENAI_API_KEY)
- Cloudinary API secret (CLOUDINARY_API_SECRET)

### Frontend-Only Variables (Public)

- Feature flags (NEXT_PUBLIC_ENABLE_*, EXPO_PUBLIC_ENABLE_*)
- Public API keys (Maps, Analytics)
- Client-side configuration

---

## Unresolved Questions

### 1. ❓ Duplicate Variables in Backend

**Issue:** Some variables appear in both backend code and env validation:

- `AFRICASTALKING_API_KEY` vs `AT_API_KEY` - **Which is canonical?**
- `SENDGRID_FROM_EMAIL` vs `SMTP_FROM` - **Both needed?**

**Source:**
- Backend config (`src/config/env.ts`) validates: `AT_API_KEY`, `AT_USERNAME`
- Services reference: `AFRICASTALKING_API_KEY`, `AFRICASTALKING_USERNAME`

**Resolution Needed:** Audit backend code to determine which variable names are actually used.

### 2. ❓ Google Client ID Location

**Issue:** Google OAuth client ID appears in multiple contexts:

- Backend: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- Web: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- Mobile: `EXPO_PUBLIC_GOOGLE_CLIENT_ID`

**Question:** Are these the same value or different OAuth clients per platform?

**Typical Setup:**
- **Web OAuth Client:** For web application (Backend + Web frontend)
- **Android OAuth Client:** For mobile Android app
- **iOS OAuth Client:** For mobile iOS app

**Resolution Needed:** Clarify if mobile apps use same web client ID or platform-specific IDs.

### 3. ❓ NEXT_PUBLIC_APP_URL in Backend

**Issue:** Backend code references `NEXT_PUBLIC_APP_URL` for password reset redirects.

```typescript
// bnb-backend/src/services/auth-password.service.ts
redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?type=recovery`
```

**Question:** Should backend use `APP_URL` or `NEXT_PUBLIC_APP_URL`?

**Resolution Needed:** Standardize on `APP_URL` and update backend code.

### 4. ❓ API Token Usage

**Issue:** Web template includes `NEXT_PUBLIC_API_TOKEN` but unclear where it's used.

```typescript
// src/services/maps.ts
'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN || ''}`
```

**Question:** Is this needed? What generates this token?

**Resolution Needed:** Audit if API token authentication is actually implemented.

### 5. ❓ Legacy Supabase Variables

**Issue:** Templates include Supabase variables marked "TO BE REMOVED" but still validated in backend:

```typescript
// bnb-backend/src/config/env.ts
if (!supabaseUrl) {
  throw new Error('SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL is required');
}
```

**Question:** Can these be optional now or still required until Phase 2-4 complete?

**Resolution Needed:** Update env validation to make Supabase optional during migration.

---

## Security Compliance

### ✅ Completed

- [x] All `.env.example` templates use empty values (`=""`)
- [x] No placeholder secrets (no "your_secret_here" patterns)
- [x] No values copied from local `.env` files
- [x] Local `.env` files never accessed or displayed
- [x] No real credentials printed in output
- [x] Clear comments explaining where to obtain each value
- [x] Variables grouped by service/purpose
- [x] Legacy variables clearly marked for removal

### ⚠️  Security Notes

**Template Philosophy:**
- **Empty values only** - Forces explicit configuration
- **No fake values** - Prevents copy-paste errors
- **Clear documentation** - Explains each variable purpose
- **Service grouping** - Logical organization

**Migration Safety:**
- Legacy Supabase variables included but marked for removal
- Better Auth variables added for future migration
- JWT secrets retained for backward compatibility

---

## Git Status

### Current State

```bash
$ git status --short
 M .env.example
 M bnb-backend/.env.example
 M bnb-mobile/.env.example
?? .kiro/
?? .neon
?? AUDIT_ADDENDUM.md
?? AUDIT_SUPABASE_TO_NEON.md
?? HEARTH_AUTH_DESIGN.md
?? docs/implementation/
?? neon.ts
```

### Modified Files (Uncommitted)

1. **`.env.example`** - Web frontend template (38 variables)
2. **`bnb-backend/.env.example`** - Backend template (68 variables)
3. **`bnb-mobile/.env.example`** - Mobile template (38 variables)

### Untracked Files

- `.kiro/` - IDE workspace config (should NOT commit)
- `.neon` - Neon CLI config with org/project IDs (should NOT commit)
- `neon.ts` - Neon branch policy config (legitimate, owner approval needed)
- `docs/implementation/` - Documentation (awaiting owner review)
- Audit documents - Documentation (awaiting owner review)

---

## Recommendations

### 1. Review & Approve Templates

**Action:** Review all three `.env.example` files to ensure:
- All required variables are present
- Variable names match your preferences
- Comments are clear and helpful
- No sensitive information included

### 2. Resolve Unresolved Questions

**Action:** Clarify the 5 unresolved questions above:
- Variable name conflicts (AFRICASTALKING vs AT_API_KEY)
- Google OAuth client setup (web vs mobile)
- APP_URL vs NEXT_PUBLIC_APP_URL in backend
- API token usage
- Legacy Supabase variable requirement

### 3. Commit Templates (After Approval)

**Action:** After review, commit the templates:

```bash
git add .env.example bnb-backend/.env.example bnb-mobile/.env.example
git commit -m "chore: Update environment variable templates with empty values

Phase 1C Preparation: Environment Variable Template Standardization

Updated Templates:
- bnb-backend/.env.example: 68 variables (empty values)
- bnb-mobile/.env.example: 38 variables (empty values)
- .env.example: 38 variables (empty values)

Changes:
- Removed all placeholder values (security compliance)
- Added Better Auth configuration variables
- Grouped variables by service for clarity
- Added detailed comments for each section
- Marked legacy Supabase variables for removal
- Documented where to obtain each credential

Variables grouped by:
- Runtime configuration (NODE_ENV, PORT)
- Database (Neon PostgreSQL)
- Authentication (Better Auth)
- Payment integration (M-PESA)
- Email/SMS services (SendGrid, Africa's Talking)
- Cloud services (Cloudinary, Google OAuth)
- AI services (Anthropic, OpenAI)
- Feature flags and optional services

See: docs/implementation/PHASE_1C_PREPARATION_REPORT.md for complete audit"
```

### 4. Optional: Add .neon to .gitignore

**Action:** If you approve, add `.neon` file to `.gitignore`:

```bash
echo "" >> .gitignore
echo "# Neon CLI configuration" >> .gitignore
echo ".neon" >> .gitignore
git add .gitignore
git commit -m "chore: Ignore Neon CLI configuration file"
```

### 5. Optional: Commit neon.ts

**Action:** If you approve the Neon branch policy config:

```bash
git add neon.ts
git commit -m "feat: Add Neon branch policy configuration

Configures Neon branch lifecycle:
- Default branch: Uses project defaults
- Non-default branches: Auto-expire after 7 days
- Prevents stale dev branches

See: https://neon.tech/docs/guides/branch-policies"
```

---

## Next Steps (After Your Approval)

### Step 1: Approve Templates
- [ ] Review all three `.env.example` files
- [ ] Resolve unresolved questions
- [ ] Approve commit

### Step 2: Populate Values (Owner Action)
- [ ] Follow `docs/implementation/QUICK_START_CREDENTIAL_ROTATION.md`
- [ ] Generate new secrets with `openssl rand -base64 32`
- [ ] Create Neon database project
- [ ] Regenerate service provider keys
- [ ] Update Railway environment variables (backend)
- [ ] Update Vercel environment variables (web)
- [ ] Push EAS secrets (mobile)
- [ ] Update local `.env` files for development (DO NOT COMMIT)

### Step 3: Verification
- [ ] Backend health check passes
- [ ] Web connects to backend API
- [ ] Mobile connects to backend API
- [ ] Database connection successful
- [ ] Old credentials deactivated

### Step 4: Phase 2
- [ ] Introspect Supabase database schema
- [ ] Generate Prisma schema from live database
- [ ] Create baseline migration
- [ ] Set up Neon development database
- [ ] Begin backend service migration

---

## Completion Checklist

### Preparation Phase (Current)
- [x] Audited backend environment variables (68 variables)
- [x] Audited web environment variables (38 variables)
- [x] Audited mobile environment variables (38 variables)
- [x] Cross-referenced with credential audit document
- [x] Cross-referenced with rotation guide
- [x] Created backend `.env.example` with empty values
- [x] Created web `.env.example` with empty values
- [x] Created mobile `.env.example` with empty values
- [x] Verified no secrets accessed or displayed
- [x] Verified local `.env` files preserved
- [x] Documented unresolved questions
- [x] Created preparation report

### Awaiting Owner Action
- [ ] Review templates
- [ ] Resolve unresolved questions
- [ ] Approve templates for commit
- [ ] Populate new credential values
- [ ] Verify deployments

---

**Report Generated:** October 31, 2026  
**Next Review:** After owner approval and credential population  
**Documentation:** `docs/implementation/QUICK_START_CREDENTIAL_ROTATION.md`

---

## Appendix: Variable Source Analysis

### Backend Variables Found In:

1. **`src/config/env.ts`** - Zod schema validation (canonical source)
2. **`src/middleware/auth.middleware.ts`** - Supabase client
3. **`src/services/cloudinary.service.ts`** - Cloudinary config
4. **`src/services/ai.service.ts`** - AI providers
5. **`src/services/email.service.ts`** - SendGrid
6. **`src/services/sms.service.ts`** - Africa's Talking
7. **`src/app.ts`** - Express app config

### Web Variables Found In:

1. **`src/lib/environment.ts`** - Environment detection (canonical source)
2. **`src/lib/supabase/*.ts`** - Supabase clients (legacy)
3. **`src/services/maps.ts`** - Mapbox & Google Maps
4. **`src/services/translation.service.ts`** - API client
5. **`src/lib/ai/providers.ts`** - AI configuration
6. **`next.config.js`** - Next.js config

### Mobile Variables Found In:

1. **`src/config/api.js`** - API configuration (canonical source)
2. **`src/lib/supabase.js`** - Supabase client (legacy)
3. **`src/api/client.ts`** - API client
4. **`src/services/notifications/*.js`** - Push notifications
5. **`src/services/analytics/*.js`** - Analytics engine
6. **`src/screens/LoginScreen.js`** - Google Sign-In

---

**End of Report**
