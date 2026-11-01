# HEARTH — Credential Audit & Rotation Plan

**Status:** 🔴 CRITICAL - IN PROGRESS  
**Date:** 2026-10-31  
**Scope:** All tracked .env files and credential exposure

---

## 1. Tracked Environment Files Identified

### Files Currently Tracked in Git

```bash
# Verification command
git ls-files | grep "\.env$"
```

**Results:**
- ✅ `bnb-backend/.env` - TRACKED (should not be)
- ✅ `bnb-mobile/.env` - TRACKED (should not be)

### Git History Analysis

```bash
# Check commit history for these files
git log --oneline -- bnb-backend/.env bnb-mobile/.env

# Count total commits affecting these files
git rev-list --count HEAD -- bnb-backend/.env
git rev-list --count HEAD -- bnb-mobile/.env
```

**Status:** History analysis pending owner execution

---

## 2. Environment Variable Inventory

### Backend (.env) - 54 Variables

**CRITICAL (Immediate Rotation Required):**
1. SUPABASE_SERVICE_ROLE_KEY - Full database admin access
2. SUPABASE_ANON_KEY - Public client key  
3. DATABASE_URL - Postgres connection with password
4. DIRECT_URL - Direct Postgres connection
5. JWT_SECRET - Session signing
6. REFRESH_SECRET - Refresh token signing
7. MPESA_CONSUMER_KEY - Payment gateway
8. MPESA_CONSUMER_SECRET - Payment gateway
9. MPESA_PASSKEY - Payment gateway
10. CLOUDINARY_API_SECRET - Media storage
11. SENDGRID_API_KEY - Email delivery
12. AFRICASTALKING_API_KEY - SMS delivery
13. ANTHROPIC_API_KEY - AI service
14. OPENAI_API_KEY - AI service

**HIGH (Rotate Before Production):**
15. GOOGLE_CLIENT_SECRET - OAuth
16. TWILIO_AUTH_TOKEN - SMS backup
17. SMTP_PASS - Email SMTP

**MEDIUM:**
18. SENTRY_DSN - Error tracking
19. SUPABASE_TEST_USER_PASSWORD - Test account

**Configuration (No Rotation Needed):**
- NODE_ENV, PORT, APP_URL, FRONTEND_URL, BACKEND_URL
- Feature flags (ADMIN_SETUP_ENABLED, etc.)
- Mode flags (EXTERNAL_PROVIDER_MODE, STORAGE_MODE, DISABLE_REDIS)

### Mobile (.env) - 86 Variables

**CRITICAL:**
1. EXPO_PUBLIC_SUPABASE_ANON_KEY - Public but tracked
2. GATEKEEPER_SECRET_KEY - Admin access
3. GATEKEEPER_USERNAME - Admin access

**Configuration (Mostly Safe):**
- EXPO_PUBLIC_* - Public by definition
- Feature flags
- Environment settings

**Note:** Most mobile vars are EXPO_PUBLIC_* which are meant to be public, but shouldn't be tracked in Git

### Web (.env.local) - 3 Variables

**Current:**
- DATABASE_URL - Neon pooled connection
- DATABASE_URL_UNPOOLED - Neon direct connection
- NEON_BRANCH=production

**Status:** .env.local is in .gitignore (CORRECT)

---

## 3. Removal from Git Tracking

### Step 1: Remove Files from Tracking

```bash
# Remove from Git index but keep local files
git rm --cached bnb-backend/.env
git rm --cached bnb-mobile/.env

# Verify removed
git ls-files | grep "\.env$"
# Expected: Empty result
```

### Step 2: Update .gitignore

```bash
# Add comprehensive .env ignore rules
cat >> .gitignore << 'EOF'

# Environment files (added 2026-10-31)
# Never commit environment files with secrets
**/.env
**/.env.local
**/.env.*.local
!**/.env.example
!**/.env.*.example
EOF

# Verify .gitignore
git diff .gitignore
```

### Step 3: Commit Removal

```bash
git add .gitignore
git commit -m "security: remove tracked .env files and update .gitignore

- Remove bnb-backend/.env from Git tracking
- Remove bnb-mobile/.env from Git tracking  
- Update .gitignore to prevent future commits
- Local .env files preserved for development
- All credentials require rotation per CREDENTIAL_AUDIT.md

BREAKING: Developers must create local .env files from .example templates

Refs: docs/implementation/CREDENTIAL_AUDIT.md
Refs: docs/implementation/SECURITY_REMEDIATION.md"
```

---

## 4. Credential Rotation Checklist

### Immediate Actions (Today)

**Backend Credentials:**

- [ ] **SUPABASE_SERVICE_ROLE_KEY**
  - Action: Regenerate in Supabase dashboard
  - Location: Project Settings → API → Service Role Key → Generate new
  - Update: Railway/deployment secrets
  - **NOTE:** After Neon migration, this will be removed entirely

- [ ] **DATABASE_URL / DIRECT_URL**
  - Action: Rotate Postgres password
  - Command: Supabase dashboard → Database → Reset password
  - Update: All deployment environments
  - **NOTE:** After Neon migration, will point to Neon

- [ ] **JWT_SECRET**
  - Action: Generate new 32+ byte random value
  - Command: `openssl rand -base64 32`
  - Update: All deployment environments
  - Impact: ALL active sessions invalidated

- [ ] **REFRESH_SECRET**
  - Action: Generate new 32+ byte random value
  - Command: `openssl rand -base64 32`
  - Update: All deployment environments
  - Impact: ALL refresh tokens invalidated

- [ ] **MPESA_CONSUMER_KEY / MPESA_CONSUMER_SECRET / MPESA_PASSKEY**
  - Action: Contact Safaricom, request credential rotation
  - Process: Safaricom M-Pesa portal → API credentials
  - Update: Backend deployment secrets
  - Impact: Payment processing (test mode currently)
  - **CRITICAL:** Coordinate with payment team

**Service API Keys:**

- [ ] **CLOUDINARY_API_SECRET**
  - Action: Regenerate in Cloudinary dashboard
  - Location: Settings → Security → API Keys → Regenerate
  - Update: Backend deployment secrets
  - Impact: Image upload signature generation

- [ ] **SENDGRID_API_KEY**
  - Action: Generate new API key in SendGrid
  - Location: Settings → API Keys → Create API Key
  - Permissions: Mail Send (full access)
  - Update: Backend deployment secrets
  - Impact: Email delivery

- [ ] **AFRICASTALKING_API_KEY**
  - Action: Regenerate in Africa's Talking dashboard
  - Update: Backend deployment secrets
  - Impact: SMS/OTP delivery

- [ ] **GOOGLE_CLIENT_SECRET**
  - Action: Regenerate in Google Cloud Console
  - Location: APIs & Services → Credentials → OAuth 2.0 Client IDs
  - Update: Backend deployment secrets + Supabase Auth provider config
  - Impact: Google Sign-In
  - **NOTE:** After auth migration, config changes

**AI Services (Lower Priority):**

- [ ] **ANTHROPIC_API_KEY**
  - Action: Regenerate in Anthropic console
  - Update: Backend deployment secrets
  - Impact: AI features (if enabled)

- [ ] **OPENAI_API_KEY**
  - Action: Regenerate in OpenAI dashboard
  - Update: Backend deployment secrets
  - Impact: AI features (if enabled)

### Short-Term Actions (This Week)

**Mobile Credentials:**

- [ ] **GATEKEEPER_SECRET_KEY / GATEKEEPER_USERNAME**
  - Status: NOT USED in code (only in config)
  - Action: Remove from .env.example after migration
  - **NOTE:** Gatekeeper concept being retired

**Test Credentials:**

- [ ] **SUPABASE_TEST_USER_PASSWORD**
  - Action: Change or remove (test users only)
  - Priority: Low (test env only)

### Post-Migration Actions

- [ ] Remove all Supabase credentials (no longer needed)
- [ ] Add Neon connection strings (new)
- [ ] Add new auth provider credentials (TBD)
- [ ] Update callback URLs for all OAuth providers
- [ ] Update webhook URLs for payment providers

---

## 5. Environment Template Files

### Create Safe Example Files

**Backend:**
```bash
# File: bnb-backend/.env.example
# Updated: 2026-10-31
# Status: Safe for Git tracking

# =============================================================================
# HEARTH BACKEND - ENVIRONMENT CONFIGURATION
# =============================================================================
# Copy this file to .env and fill in actual values
# NEVER commit .env file with real secrets

# -----------------------------------------------------------------------------
# Database (Neon PostgreSQL)
# -----------------------------------------------------------------------------
DATABASE_URL="postgresql://user:password@host.region.aws.neon.tech:5432/hearth_db?sslmode=require"
DIRECT_URL="postgresql://user:password@host.region.aws.neon.tech:5432/hearth_db?sslmode=require&connect_timeout=10"

# -----------------------------------------------------------------------------
# Authentication
# -----------------------------------------------------------------------------
JWT_SECRET="generate-with-openssl-rand-base64-32"
REFRESH_SECRET="generate-with-openssl-rand-base64-32"

# -----------------------------------------------------------------------------
# Google OAuth
# -----------------------------------------------------------------------------
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"

# -----------------------------------------------------------------------------
# M-Pesa Payment Gateway (Kenya)
# -----------------------------------------------------------------------------
MPESA_CONSUMER_KEY="your-mpesa-consumer-key"
MPESA_CONSUMER_SECRET="your-mpesa-consumer-secret"
MPESA_PASSKEY="your-mpesa-passkey"
MPESA_SHORTCODE="174379"
MPESA_CALLBACK_URL="https://yourdomain.com/api/v1/payments/callback"

# -----------------------------------------------------------------------------
# Cloudinary (Image Storage)
# -----------------------------------------------------------------------------
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# -----------------------------------------------------------------------------
# SendGrid (Email)
# -----------------------------------------------------------------------------
SENDGRID_API_KEY="SG.your-sendgrid-key"
SENDGRID_FROM_EMAIL="noreply@yourdomain.com"

# -----------------------------------------------------------------------------
# Africa's Talking (SMS/OTP)
# -----------------------------------------------------------------------------
AFRICASTALKING_USERNAME="your-username"
AFRICASTALKING_API_KEY="your-api-key"

# -----------------------------------------------------------------------------
# Optional: AI Services
# -----------------------------------------------------------------------------
ANTHROPIC_API_KEY="sk-ant-your-key"
OPENAI_API_KEY="sk-your-key"

# -----------------------------------------------------------------------------
# Optional: Monitoring
# -----------------------------------------------------------------------------
SENTRY_DSN="https://your-sentry-dsn@sentry.io/project-id"

# -----------------------------------------------------------------------------
# Application Configuration
# -----------------------------------------------------------------------------
NODE_ENV="development"
PORT=4000
APP_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:3000"
BACKEND_URL="http://localhost:4000"
SYSTEM_EMAIL="system@yourdomain.com"

# -----------------------------------------------------------------------------
# Feature Flags
# -----------------------------------------------------------------------------
ADMIN_SETUP_ENABLED=true
MAINTENANCE_MODE=false
ALLOW_REGISTRATIONS=true
PAYMENTS_ENABLED=true
DEBUG_LOGGING=false

# -----------------------------------------------------------------------------
# Redis (if enabled)
# -----------------------------------------------------------------------------
DISABLE_REDIS=true
# REDIS_URL="redis://localhost:6379"

# -----------------------------------------------------------------------------
# Rate Limiting
# -----------------------------------------------------------------------------
RATE_LIMIT_REQUESTS=100
PAYMENT_RATE_LIMIT=20
AUTH_RATE_LIMIT=10
```

**Mobile:**
```bash
# File: bnb-mobile/.env.example
# Similar structure with EXPO_PUBLIC_ prefix for client-visible vars
```

**Web:**
```bash
# File: .env.local.example
# Similar structure with NEXT_PUBLIC_ prefix for client-visible vars
```

---

## 6. Deployment Secret Management

### Platforms to Update

**Railway (Backend):**
- Navigate to: Project → Variables
- Update each credential
- Redeploy service

**Vercel (Web):**
- Navigate to: Project Settings → Environment Variables
- Update each NEXT_PUBLIC_* credential
- Redeploy

**Expo/EAS (Mobile):**
- Update via: `eas secret:create --scope project`
- Or: EAS dashboard → Project → Secrets

### Verification After Rotation

```bash
# Test backend starts
cd bnb-backend
npm run dev
# Should start without credential errors

# Test web builds
npm run build
# Should build successfully

# Test mobile builds  
cd bnb-mobile
npx expo start
# Should start without errors
```

---

## 7. Post-Rotation Verification

### Checklist

- [ ] Backend starts successfully
- [ ] Web starts successfully
- [ ] Mobile starts successfully
- [ ] Authentication works (test login)
- [ ] Email sending works (test forgot password)
- [ ] SMS sending works (test OTP)
- [ ] Image upload works (test Cloudinary)
- [ ] Payment test works (M-Pesa sandbox)
- [ ] All deployment environments updated
- [ ] Old credentials revoked at providers
- [ ] No credential errors in logs

### Test Commands

```bash
# Test authentication
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"Test123!","name":"Test"}'

# Test protected endpoint
curl -X GET http://localhost:4000/api/v1/users/me \
  -H 'Authorization: Bearer <token>'

# Test file upload signature
curl -X POST http://localhost:4000/api/v1/cloudinary/signature \
  -H 'Authorization: Bearer <token>'
```

---

## 8. GitHub Actions / CI/CD

### Hard-Coded Credentials

**Files to Audit:**
```bash
grep -r "password\|secret\|key" .github/workflows/ | grep -v "secrets\."
```

**Action:** Move all hard-coded values to GitHub Secrets

**GitHub Secrets to Create:**
- `DATABASE_URL`
- `JWT_SECRET`
- `CLOUDINARY_API_SECRET`
- `SENDGRID_API_KEY`
- (etc - all backend secrets)

**Update Workflow Files:**
```yaml
# Before (INSECURE):
env:
  DATABASE_URL: "postgresql://..."

# After (SECURE):
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

---

## 9. Owner Actions Required

### Immediate

1. **Confirm which services are live/production:**
   - Is Supabase in active production use?
   - Is M-Pesa live or test mode?
   - Which AI services are enabled?

2. **Provide new credential values via:**
   - Railway dashboard (backend)
   - Vercel dashboard (web)
   - EAS dashboard (mobile)
   - GitHub Secrets (CI/CD)
   - **NEVER paste in chat/code/docs**

3. **Approve removal of .env files from Git:**
   - Understand impact: Developers need to create local .env from examples
   - Confirm okay to invalidate all current sessions (JWT_SECRET rotation)

### Follow-Up

4. **Monitor for issues after rotation:**
   - Authentication failures
   - Email delivery failures
   - SMS delivery failures
   - Payment failures

5. **Document rotation dates:**
   - Last rotated: 2026-10-31
   - Next rotation: (per policy)

---

## 10. Status

**Current State:**
- [ ] .env files identified (DONE)
- [ ] Variable inventory complete (DONE)
- [ ] Removal plan documented (DONE)
- [ ] Example templates created (IN PROGRESS)
- [ ] .env files removed from tracking (PENDING)
- [ ] Credentials rotated (PENDING - awaiting owner)
- [ ] Deployment secrets updated (PENDING - awaiting owner)
- [ ] Verification complete (PENDING)

**Next Steps:**
1. Execute .env removal from Git tracking
2. Update .gitignore
3. Create .env.example templates
4. Await owner credential rotation
5. Verify all systems operational
6. Proceed to Phase 2 (Neon foundation)

---

**Document Version:** 1.0  
**Last Updated:** 2026-10-31  
**Classification:** INTERNAL - Contains security-sensitive information (no actual secrets)
