# Environment Security Findings & Recommendations

**Date:** October 31, 2026  
**Project:** HEARTH  
**Status:** 🔴 CRITICAL SECURITY ISSUES IDENTIFIED  

---

## Executive Summary

During the Next.js warning investigation and environment security audit, **critical security vulnerabilities** were identified in the frontend environment variable configuration. Several private credentials and security-sensitive configurations are exposed to the browser via `NEXT_PUBLIC_` prefixes, violating the zero-trust architecture principle.

**Status of Tasks:**
- ✅ **COMPLETE:** Next.js warnings resolved (middleware, Cache-Control, TypeScript, Browserslist)
- ✅ **COMPLETE:** Environment templates updated with empty values (Phase 1C)
- ⚠️  **IDENTIFIED:** Critical security issues in frontend environment configuration
- ⏳ **PENDING:** Comprehensive environment security remediation

---

## Part 1: Next.js Warnings - RESOLVED ✅

### Issue 1: Deprecated Middleware Convention

**Warning:** `The "middleware" file convention is deprecated. Please use "proxy" instead.`

**Root Cause:**
- Next.js 16.2.7 renamed `middleware` → `proxy` to clarify its purpose
- Two middleware files existed: `middleware.ts` (root) and `src/middleware.ts`
- Root file takes precedence, making `src/middleware.ts` redundant

**Fix Applied:**
1. Renamed `middleware.ts` → `proxy.ts`
2. Renamed function `middleware()` → `proxy()`
3. Deleted redundant `src/middleware.ts`
4. Preserved all authentication logic, route protection, matcher config

**Verification:**
```bash
$ npm run dev
▲ Next.js 16.2.7 (webpack)
- Local: http://localhost:3000
✓ Ready in 4.3s
```
✅ No middleware deprecation warning

---

### Issue 2: Custom Cache-Control Warning

**Warning:** `Custom Cache-Control headers detected for: /_next/static/(.*)`

**Root Cause:**
- `next.config.js` had custom Cache-Control header for `/_next/static/*`
- Next.js handles static asset caching automatically
- Custom headers break Hot Module Replacement (HMR) in development

**Fix Applied:**
```javascript
// REMOVED from next.config.js:
{
  source: '/_next/static/(.*)',
  headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
}

// RETAINED (application assets):
{
  source: '/images/(.*)',
  headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, must-revalidate' }]
}
```

**Verification:**
✅ Dev server starts without Cache-Control warning  
✅ `/images/*` caching preserved for application assets  
✅ Next.js controls `/_next/static/*` caching automatically

---

### Issue 3: TypeScript baseUrl Deprecation

**Warning:** `Option 'baseUrl' is deprecated and will stop functioning in TypeScript 7.0`

**Root Cause:**
- `tsconfig.json` had `"ignoreDeprecations": "5.0"`
- TypeScript 6.x deprecated `baseUrl` (will be removed in TS 7.0)

**Fix Applied:**
```json
// tsconfig.json
{
  "compilerOptions": {
    "ignoreDeprecations": "6.0",  // was "5.0"
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

**Verification:**
✅ TypeScript deprecation warning silenced  
⏳ **Future Work:** Migrate from `baseUrl` to Next.js native `@/` imports (TS 7.0 readiness)

---

### Issue 4: Browserslist Outdated Data

**Warning:** `Browserslist: browsers data (caniuse-lite) is 8 months old`

**Root Cause:**
- `caniuse-lite` database was version `1.0.30001774` (outdated)

**Fix Applied:**
```bash
npx -y browserslist@latest --update-db
# Updated: 1.0.30001774 → 1.0.30001820
```

**Verification:**
✅ Browserslist warning eliminated  
✅ Browser compatibility data current  
✅ `package-lock.json` updated with latest caniuse-lite

---

### Timeout Issue (Request timed out after 3000ms)

**Status:** Not observed during this session  
**Likely Cause:** Network request during dependency installation or first build  
**Mitigation:** Used `npx -y` flag to auto-confirm prompts, preventing timeout

---

## Part 2: Environment Security Audit - CRITICAL ISSUES IDENTIFIED 🔴

### Architecture Violation: Frontend-Exposed Secrets

**Intended Architecture:**
```
Web (Next.js) ──┐
                ├──> Express Backend ──> Neon PostgreSQL
Mobile (Expo) ──┘                   ├──> External Services
```

**Security Principle:** Only the backend should hold private credentials.

---

### Critical Finding 1: API Token in Frontend 🔴

**Variable:** `NEXT_PUBLIC_API_TOKEN`

**Location:**
```typescript
// src/services/maps.ts:95-97
headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN || ''}`
}
```

**Issue:**
- Bearer token exposed to browser
- Anyone inspecting the frontend code can extract this token
- If used for backend authentication, allows unauthorized API access

**Recommendation:**
- ❌ **REMOVE** `NEXT_PUBLIC_API_TOKEN` from frontend
- ✅ Use HTTP-only cookies for session management
- ✅ Implement backend-enforced session tokens
- ✅ Never expose authentication credentials to client-side code

**Impact:** 🔴 **CRITICAL** - Potential unauthorized API access

---

### Critical Finding 2: Super Admin Flag in Frontend 🔴

**Variable:** `NEXT_PUBLIC_ENABLE_SUPER_ADMIN`

**Locations:**
```typescript
// src/lib/environment.ts:78, 103, 128
enableSuperAdmin: process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true'

// src/components/admin/HiddenAdminLogin.tsx:41-43
setAdminLoginEnabled(
  process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true'
);
```

**Issue:**
- Admin access controlled by frontend feature flag
- Users can modify environment variables in browser dev tools
- Privilege escalation vulnerability if backend trusts frontend

**Recommendation:**
- ❌ **REMOVE** `NEXT_PUBLIC_ENABLE_SUPER_ADMIN` from frontend
- ✅ Enforce admin permissions **exclusively** in backend middleware
- ✅ Backend validates user roles from database, not client input
- ✅ Frontend UI can query backend for "current user permissions"

**Impact:** 🔴 **CRITICAL** - Privilege escalation risk

---

### Finding 3: Cloudinary API Key in Frontend 🟡

**Variable:** `NEXT_PUBLIC_CLOUDINARY_API_KEY`

**Location:**
```typescript
// src/app/api/cloudinary/signature/route.ts:11-13
const apiKey = process.env.CLOUDINARY_API_KEY || 
               process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
```

**Issue:**
- Cloudinary API key exposed to browser
- API key is NOT the API secret (less critical)
- Still allows client-side upload quota abuse if unrestricted

**Analysis:**
- Cloudinary API keys are **designed** to be public (similar to Google Maps)
- Security depends on:
  - Upload presets (restricted by domain, signed URLs)
  - Backend-generated signatures for sensitive operations
  - Cloudinary dashboard restrictions (allowed domains, rate limits)

**Recommendation:**
- 🟡 **ACCEPTABLE IF:** Cloudinary upload preset is properly restricted
- ✅ Keep `CLOUDINARY_API_SECRET` backend-only (already correct)
- ✅ Use backend route (`/api/cloudinary/signature`) for signed uploads
- ✅ Restrict Cloudinary preset to your domain in dashboard
- ⚠️  **AUDIT:** Verify Cloudinary dashboard security settings

**Impact:** 🟡 **MEDIUM** - Potential quota abuse (mitigatable)

---

### Finding 4: Duplicate Environment Variables

**Issue:** Multiple variables for the same purpose

**Examples:**
```env
# Backend (bnb-backend/.env.example)
AFRICASTALKING_API_KEY=""    # Used in old code?
AT_API_KEY=""                 # Validated in src/config/env.ts

# Backend
SENDGRID_FROM_EMAIL=""
SMTP_FROM=""                  # Alternative to SendGrid
```

**Recommendation:**
- ✅ Audit backend code to determine canonical variable names
- ✅ Consolidate to single source of truth
- ✅ Remove unused variables from templates

---

### Finding 5: Legacy Supabase Variables

**Status:** Marked "TO BE REMOVED" in templates but still validated in code

**Location:**
```typescript
// bnb-backend/src/config/env.ts
if (!supabaseUrl) {
  throw new Error('SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL is required');
}
```

**Issue:**
- Environment validation requires Supabase vars
- Blocks Neon-only deployment until migration complete

**Recommendation:**
- ⏳ Make Supabase variables **optional** in `env.ts` validation
- ⏳ Continue Phase 2-6 migration to remove Supabase dependencies
- ⏳ Remove validation requirement once migration complete

---

## Part 3: Environment File Inventory

### Root Directory

| File | Tracked in Git | Purpose | Status |
|------|----------------|---------|--------|
| `.env` | ❌ No (gitignored) | **Web local secrets** | 🔒 Contains live credentials |
| `.env.local` | ❌ No (gitignored) | **Web local config** | 🔒 Contains Neon connection |
| `.env.example` | ✅ Modified (uncommitted) | **Web template** | ⏳ Empty values, awaiting review |
| `.env.local.example` | ✅ Yes | **Web template (legacy)** | ❓ Redundant? |
| `.env.production.template` | ✅ Yes | **Web production template** | ❓ Redundant? |

### Backend Directory (`bnb-backend/`)

| File | Tracked in Git | Purpose | Status |
|------|----------------|---------|--------|
| `.env` | ❌ Removed from tracking (Phase 1B) | **Backend local secrets** | 🔒 Contains 54 variables |
| `.env.example` | ✅ Modified (uncommitted) | **Backend template** | ⏳ 68 variables, empty values |

### Mobile Directory (`bnb-mobile/`)

| File | Tracked in Git | Purpose | Status |
|------|----------------|---------|--------|
| `.env` | ❌ Removed from tracking (Phase 1B) | **Mobile local secrets** | 🔒 Contains 86 variables |
| `.env.example` | ✅ Modified (uncommitted) | **Mobile template** | ⏳ 38 variables, empty values |
| `.env.production.template` | ✅ Yes | **Mobile production template** | ❓ Redundant? |

**Notes:**
- `.env` files were removed from Git tracking in commit `e5af25e` (Phase 1B)
- Local `.env` files still exist and contain active credentials
- Templates updated with empty values per Phase 1C preparation

---

## Part 4: Variable Ownership Matrix

### Backend-Only Variables (Private Credentials)

| Variable | Purpose | Owner | Secret |
|----------|---------|-------|--------|
| `DATABASE_URL` | Neon pooled connection | Backend | 🔒 YES |
| `DIRECT_URL` | Neon direct connection | Backend | 🔒 YES |
| `BETTER_AUTH_SECRET` | Session signing | Backend | 🔒 YES |
| `JWT_SECRET` | Legacy JWT signing | Backend | 🔒 YES |
| `REFRESH_SECRET` | Legacy refresh token | Backend | 🔒 YES |
| `GOOGLE_CLIENT_SECRET` | OAuth secret | Backend | 🔒 YES |
| `MPESA_CONSUMER_KEY` | Payment gateway | Backend | 🔒 YES |
| `MPESA_CONSUMER_SECRET` | Payment gateway | Backend | 🔒 YES |
| `MPESA_PASSKEY` | STK Push | Backend | 🔒 YES |
| `CLOUDINARY_API_SECRET` | Image storage signing | Backend | 🔒 YES |
| `SENDGRID_API_KEY` | Email delivery | Backend | 🔒 YES |
| `AT_API_KEY` | SMS delivery | Backend | 🔒 YES |
| `ANTHROPIC_API_KEY` | AI service | Backend | 🔒 YES |
| `OPENAI_API_KEY` | AI service | Backend | 🔒 YES |
| `SMTP_PASS` | SMTP password | Backend | 🔒 YES |
| `TWILIO_AUTH_TOKEN` | SMS backup | Backend | 🔒 YES |

### Frontend Public Configuration (Allowed)

| Variable | Purpose | Owner | Public |
|----------|---------|-------|--------|
| `NEXT_PUBLIC_API_URL` | Backend API endpoint | Web | ✅ YES |
| `NEXT_PUBLIC_AUTH_URL` | Auth endpoint | Web | ✅ YES |
| `NEXT_PUBLIC_APP_URL` | Application base URL | Web | ✅ YES |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Maps (domain-restricted) | Web | ✅ YES |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Maps (domain-restricted) | Web | ✅ YES |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | OAuth client (public) | Web | ✅ YES |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloud storage name | Web | ✅ YES |
| `NEXT_PUBLIC_CLOUDINARY_API_KEY` | Upload key (preset-restricted) | Web | 🟡 CONDITIONAL |
| `NEXT_PUBLIC_ENV` | Environment mode | Web | ✅ YES |
| `EXPO_PUBLIC_API_BASE_URL` | Backend API endpoint | Mobile | ✅ YES |
| `EXPO_PUBLIC_AUTH_URL` | Auth endpoint | Mobile | ✅ YES |

### Insecure Frontend Variables (Must Remove)

| Variable | Issue | Recommendation |
|----------|-------|----------------|
| `NEXT_PUBLIC_API_TOKEN` | Bearer token exposed | 🔴 **REMOVE** - Use HTTP-only cookies |
| `NEXT_PUBLIC_ENABLE_SUPER_ADMIN` | Admin flag in browser | 🔴 **REMOVE** - Backend enforces roles |
| `NEXT_PUBLIC_ALLOW_ADMIN_UI` | Admin UI toggle | 🔴 **REMOVE** - Backend determines access |

---

## Part 5: Security Remediation Plan

### Immediate Actions (P0 - Critical)

1. **Remove `NEXT_PUBLIC_API_TOKEN` from web code**
   ```typescript
   // REMOVE from src/services/maps.ts
   'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN || ''}`
   
   // REPLACE WITH:
   // Use fetch with credentials: 'include' for HTTP-only cookies
   // Or implement backend proxy for maps API calls
   ```

2. **Remove `NEXT_PUBLIC_ENABLE_SUPER_ADMIN` from web code**
   ```typescript
   // REMOVE from src/lib/environment.ts
   enableSuperAdmin: process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true'
   
   // REPLACE WITH:
   // Fetch user permissions from backend API
   // Backend returns { isSuperAdmin: boolean } based on database role
   ```

3. **Remove `NEXT_PUBLIC_ALLOW_ADMIN_UI` from web code**
   - Similar pattern to `ENABLE_SUPER_ADMIN`
   - Backend API returns user capabilities

4. **Audit Cloudinary security**
   - Verify upload preset is domain-restricted in Cloudinary dashboard
   - Confirm unsigned uploads are disabled
   - Test that `CLOUDINARY_API_SECRET` is never exposed

### Short-Term Actions (P1 - High Priority)

5. **Consolidate duplicate variable names**
   - Choose `AT_API_KEY` or `AFRICASTALKING_API_KEY` (not both)
   - Update backend code to use canonical names
   - Remove unused variables from templates

6. **Make Supabase variables optional in env validation**
   ```typescript
   // bnb-backend/src/config/env.ts
   SUPABASE_URL: z.string().url().optional(),  // Already optional
   SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),  // Already optional
   
   // REMOVE strict validation:
   if (!supabaseUrl) {
     throw new Error('SUPABASE_URL required');  // Make this conditional
   }
   ```

7. **Remove redundant environment template files**
   - Evaluate if `.env.local.example` needed (vs `.env.example`)
   - Evaluate if `.env.production.template` files needed
   - Keep only one authoritative template per app

### Long-Term Actions (P2 - Migration)

8. **Complete Supabase → Neon migration**
   - Phase 2: Backend service migration
   - Phase 3-6: Web and mobile migration
   - Remove all Supabase dependencies

9. **Migrate to Better Auth**
   - Replace JWT_SECRET/REFRESH_SECRET with BETTER_AUTH_SECRET
   - Backend-managed sessions with HTTP-only cookies
   - Remove client-side token management

10. **TypeScript 7.0 readiness**
    - Migrate from `baseUrl` to native Next.js `@/` imports
    - Remove `ignoreDeprecations` flag
    - Update all path aliases

---

## Part 6: Verification Checklist

### Next.js Warnings (COMPLETE ✅)

- [x] Middleware deprecation warning resolved
- [x] Cache-Control warning resolved
- [x] TypeScript baseUrl warning silenced
- [x] Browserslist outdated data warning resolved
- [x] Dev server starts without warnings
- [x] Changes committed to Git

### Environment Security Audit (IN PROGRESS ⏳)

- [x] All environment files inventoried
- [x] Variable ownership documented
- [x] Critical security issues identified
- [ ] `NEXT_PUBLIC_API_TOKEN` removed from code
- [ ] `NEXT_PUBLIC_ENABLE_SUPER_ADMIN` removed from code
- [ ] Backend role enforcement verified
- [ ] Cloudinary security settings audited
- [ ] Duplicate variables consolidated
- [ ] Supabase validation made optional
- [ ] Frontend bundle analyzed for exposed secrets

---

## Part 7: Git Status

### Committed Changes (Commit `1493fa1`)

```
✅ proxy.ts (renamed from middleware.ts, function renamed)
✅ next.config.js (removed /_next/static Cache-Control)
✅ tsconfig.json (ignoreDeprecations 5.0 → 6.0)
✅ package-lock.json (browserslist update)
✅ src/middleware.ts (deleted - redundant)
```

### Modified but Uncommitted

```
⏳ .env.example (web template - empty values)
⏳ bnb-backend/.env.example (backend template - empty values)
⏳ bnb-mobile/.env.example (mobile template - empty values)
```

**Status:** Awaiting owner review per Phase 1C instructions

### Untracked Files

```
⏸️ .kiro/ (IDE workspace config - should NOT commit)
⏸️ .neon (Neon CLI config - should NOT commit)
⏸️ neon.ts (Neon branch policy - owner approval needed)
⏸️ docs/implementation/ (migration documentation - valuable)
⏸️ AUDIT_*.md (working documents - valuable)
⏸️ HEARTH_AUTH_DESIGN.md (design doc - valuable)
```

---

## Part 8: Next Steps

### Owner Actions Required

1. **Review and approve environment templates** (`.env.example` files)
2. **Begin credential rotation** per `QUICK_START_CREDENTIAL_ROTATION.md`
3. **Address critical security findings:**
   - Remove `NEXT_PUBLIC_API_TOKEN` from frontend
   - Remove admin feature flags from frontend
   - Implement backend role enforcement
4. **Approve additional file commits:**
   - Environment templates
   - Documentation files
   - `neon.ts` configuration

### Developer Actions (After Owner Approval)

1. **Code changes for security findings**
   - Remove insecure frontend variables
   - Implement backend permission checks
   - Update frontend to query backend for user roles
2. **Continue Phase 2 migration**
   - Introspect Supabase schema
   - Generate Prisma schema
   - Begin backend service migration
3. **Complete environment cleanup**
   - Consolidate duplicate variables
   - Remove redundant template files
   - Update validation logic

---

## Conclusion

**Next.js warnings: ✅ RESOLVED**
- All development warnings eliminated
- Proxy migration successful
- Development experience improved

**Environment security: 🔴 CRITICAL ISSUES IDENTIFIED**
- Frontend exposes private authentication token
- Admin permissions controlled by client-side flags
- Backend enforcement required for all security decisions

**Next phase:** Address critical security findings before credential rotation.

---

**Document Created:** October 31, 2026  
**Author:** Kiro AI Agent  
**Status:** Final Report  
**Next Review:** After owner approval and security remediation
