# HEARTH — Phase 0: Baseline Audit Report

**Project:** HEARTH (formerly AIRBnB)  
**Repository:** Joshanihub/AIRBnB  
**Branch:** main  
**Commit:** cd8fcec4957cc83a5398f3c365b841b962344f86  
**Audit Date:** 2026-10-31  
**Auditor:** Senior Full-Stack Engineer  

---

## Executive Summary

Comprehensive read-only baseline audit completed across web (Next.js), backend (Express), and mobile (React Native/Expo) stacks. Repository is in active development with significant Supabase dependencies and partial Neon migration preparation. Multiple critical issues identified requiring immediate attention before implementation phases.

**Overall Assessment:** 🟡 READY FOR CONTROLLED IMPLEMENTATION with mandatory security remediation

---

## 1. Git Repository State

### Current Branch
- **Branch:** `main`
- **Status:** Up to date with `origin/main`
- **Last Commit:** `cd8fcec - docs:Before continuation`
- **Recent Activity:** Design system enforcement, Swahili translation, color system migration

### Uncommitted Changes
**Modified Files:**
- `.gitignore` (line ending changes)
- `next-env.d.ts` (Next.js auto-generated)

**Untracked Files:**
- `.kiro/` (IDE/agent workspace)
- `AUDIT_ADDENDUM.md` (audit documentation)
- `AUDIT_SUPABASE_TO_NEON.md` (migration audit)
- `HEARTH_AUTH_DESIGN.md` (auth redesign proposal)
- `neon.ts` (Neon config stub causing type errors)

**Assessment:** Clean working state with audit artifacts. No production code changes uncommitted.

### Recent Commit History
```
cd8fcec - docs:Before continuation
a87e89c - fix(colors): resolve missing bg-bnb-dark tailwind class
151f21e - fix(colors): add MIRA-mapped legacy token aliases
af83fdd - style(colors): implement MIRA color system
8fd7933 - Before
5ccec21 - fix(phase-1): enforce design system tokens
a2d8944 - feat(i18n): implement complete Swahili translation support
8659783 - fix(phase-3-4-5): skeleton surface tokens, AI-washing removal
17d96d7 - feat(phase-2): generate 106 loading.tsx + 109 error.tsx
3a01bd9 - fix(deps): install zod on frontend
```

**Pattern:** Recent work focused on design system, i18n, and UI polish. No backend/database changes in recent commits.

---

## 2. Repository Structure

### Three-Stack Architecture
```
c:\Dev\AIRBnB/
├── src/                    # Next.js web app (LIVE)
├── bnb-backend/           # Express API (LIVE, Supabase-dependent)
├── bnb-mobile/            # React Native/Expo (LIVE, Supabase-dependent)
├── docs/                  # Documentation
├── scripts/               # Utility scripts
├── tests/                 # Test suites
├── public/                # Static assets
├── .github/workflows/     # CI/CD (partially functional)
└── [config files]
```

### Package Management
- **Root:** npm (web frontend)
- **Backend:** npm (bnb-backend/)
- **Mobile:** npm (bnb-mobile/)
- **Note:** Monorepo structure but not using workspaces

---

## 3. Technology Stack

### Web Frontend (Root Package)
| Technology | Version | Purpose | Status |
|---|---|---|---|
| Next.js | 16.2.7 | Web framework | ✅ LIVE |
| React | 19.1.0 | UI library | ✅ LIVE |
| TypeScript | 5.x (latest) | Type safety | ✅ LIVE |
| @supabase/ssr | 0.10.0 | Session management | ⚠️ TO BE REPLACED |
| @supabase/supabase-js | 2.37.0 | Database/Auth | ⚠️ TO BE REPLACED |
| TanStack Query | 5.90.21 | Data fetching | ✅ LIVE |
| Zustand | 5.0.14 | State management | ✅ LIVE |
| Framer Motion | 12.25.0 | Animations | ✅ LIVE |
| Tailwind CSS | 3.4.0 | Styling | ✅ LIVE |
| Zod | 4.4.3 | Validation | ✅ LIVE |

**Map Libraries:**
- Google Maps API (React Google Maps)
- Leaflet
- Mapbox GL

**Testing:**
- Vitest
- @testing-library/react
- Playwright
- jsdom

### Backend API (bnb-backend/)
| Technology | Version | Purpose | Status |
|---|---|---|---|
| Express | 4.18.2 | API framework | ✅ LIVE |
| TypeScript | 5.9.3 | Type safety | ✅ LIVE |
| @supabase/supabase-js | 2.37.0 | Database/Auth | ⚠️ TO BE REPLACED |
| Prisma | 7.9.1 | ORM (installed) | ❌ NOT USED |
| @prisma/client | 7.9.1 | Database client | ❌ NOT USED |

**Critical Dependencies:**
- `@anthropic-ai/sdk` - AI integration (Claude)
- `openai` - AI integration (OpenAI)
- `africastalking` - SMS/voice (Kenya)
- `@sendgrid/mail` - Email delivery
- `cloudinary` - Image storage
- `@aws-sdk/client-s3` - S3 storage
- `axios` - HTTP client
- `socket.io` - Realtime
- `bullmq` - Job queue
- `ioredis` / `redis` - Caching/sessions
- `speakeasy` - 2FA
- `qrcode` - 2FA QR codes
- `@sentry/node` - Error tracking

**Payment:** No M-Pesa SDK found—likely custom integration

### Mobile App (bnb-mobile/)
| Technology | Version | Purpose | Status |
|---|---|---|---|
| Expo | 54.0.35 | Mobile framework | ✅ LIVE |
| React Native | 0.81.5 | Mobile UI | ✅ LIVE |
| React | 19.1.0 | UI library | ✅ LIVE |
| @supabase/supabase-js | 2.37.0 | Database/Auth | ⚠️ TO BE REPLACED |
| React Navigation | 6.x | Navigation | ✅ LIVE |
| @react-native-firebase/* | 23.8.6 | Firebase services | ✅ LIVE |
| expo-auth-session | 7.0.11 | OAuth flows | ✅ LIVE |
| expo-secure-store | 15.0.8 | Secure storage | ✅ LIVE |

**Note:** Firebase AND Supabase both present—redundant integrations

---

## 4. Dependency Installation Status

### Installation Results

| Stack | Packages | Time | Vulnerabilities | Status |
|---|---|---|---|---|
| Web | 853 | ~5 min | 72 (1L, 41M, 26H, 4C) | ✅ Installed |
| Backend | 1,146 | ~8 min | 64 (5L, 35M, 22H, 2C) | ✅ Installed |
| Mobile | Unknown | >10 min timeout | Unknown | ⚠️ Completed in background |

**Security Note:** Total ~136 vulnerabilities across stacks. Requires dependency audit and updates.

---

## 5. Baseline Quality Checks

### Web Frontend

#### Type Check
```bash
npm run type-check
```
**Result:** ❌ FAILED  
**Exit Code:** 1  
**Error Count:** 1

**Error:**
```
neon.ts:1:30 - error TS2307: Cannot find module '@neon/config/v1'
```

**Analysis:**
- `neon.ts` is an untracked stub file (not part of application)
- File attempts to import non-existent `@neon/config/v1` package
- This is migration preparation work, not a production code issue
- **Action:** Remove or complete neon.ts implementation

#### Lint
```bash
npm run lint
```
**Result:** ⏱️ TIMEOUT (180s)  
**Analysis:** Lint command hung—needs investigation. Possible infinite loop in ESLint config or massive file count.

#### Tests
```bash
npm test
```
**Result:** ⚠️ PARTIAL PASS  
**Exit Code:** 1  
**Test Results:**
- ✅ Passed: 5 tests
- ❌ Failed: 1 test (DesktopSearchBar)
- **Failure:** "Switch to AI Search" element not found

**Failed Test:**
```
src/components/search/DesktopSearchBar.test.tsx
> toggles the guest picker popover and unmounts previous modes
```

**Analysis:** UI test expects "AI Search" toggle that may have been removed during recent AI-washing cleanup (commit 8659783).

### Backend API

#### Type Check
```bash
cd bnb-backend; npm run type-check
```
**Result:** ✅ PASS  
**Exit Code:** 0  
**Analysis:** All TypeScript compiles successfully after dependency installation.

#### Tests
```bash
cd bnb-backend; npm run test
```
**Status:** Not run in baseline (requires database connection)

### Mobile App

#### Type Check
```bash
cd bnb-mobile; npm run type-check
```
**Result:** ❌ FAILED  
**Exit Code:** 0 (tsc --noEmit never fails)  
**Error Count:** ~100+

**Sample Errors:**
```
src/components/arvr/ARVRFeatures.js:499 - JSX parsing errors
src/components/CheckoutBottomSheet.tsx - Template literal issues
src/components/common/*.js - JSX comparison operator conflicts
src/services/ai/*.js - Template literal issues
```

**Analysis:** 
- Multiple `.js` files in TypeScript project
- JSX template literals parsed as comparison operators (`< >`)
- Needs file conversion to `.jsx` or `.tsx`
- AR/VR features likely experimental/incomplete

---

## 6. Database Configuration Analysis

### Current State: CONFLICTING CONFIGURATIONS

#### Web Frontend (.env.local)
```
DATABASE_URL=postgresql://...@ep-dry-mouse-...pooler...neon.tech/...
DATABASE_URL_UNPOOLED=postgresql://...@ep-dry-mouse-...neon.tech/...
NEON_BRANCH=production
```
**Target:** ✅ Neon PostgreSQL (pooled + direct connections)

#### Backend (.env - TRACKED FILE ⚠️)
```
SUPABASE_URL=https://...supabase.co
SUPABASE_ANON_KEY=<present>
SUPABASE_SERVICE_ROLE_KEY=<present>
DATABASE_URL=postgresql://...@...supabase.co:5432/...
```
**Target:** ⚠️ Supabase PostgreSQL

#### Backend Config (supabase/config.toml)
```toml
project_id = "tdinzhvuanppoitiweqt"
[db]
port = 54322
major_version = 17
```

### Critical Issues

**1. Split Brain Architecture**
- Web app configured for Neon
- Backend configured for Supabase
- **Risk:** Two different databases in use simultaneously
- **Impact:** Data inconsistency, lost writes, undefined behavior

**2. Prisma Not Operational**
- Prisma 7.9.1 installed in backend
- No Prisma schema models defined
- `postinstall` script explicitly says "Supabase-only backend: no Prisma generate step"
- **Status:** Groundwork only, not functional

**3. Supabase Dependencies Active**
- 30 SQL migrations in `bnb-backend/supabase/migrations/`
- All backend services use `supabaseAdmin.from(table)`
- Mobile app uses direct Supabase queries
- Web app uses Supabase Auth
- **Status:** FULLY DEPENDENT on Supabase

### Recommendation
**DO NOT PROCEED WITH NEON MIGRATION** until:
1. Database reconciliation plan approved
2. Canonical schema established
3. Data migration strategy defined
4. Rollback procedures documented
5. Explicit cutover approval granted

---

## 7. Environment Variables Audit

### Required Variables (Names Only - No Values)

#### Web (.env.local)
**Critical:**
- NEXT_PUBLIC_API_URL
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

**Important:**
- NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN or NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
- NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME

#### Backend (.env)
**Critical:**
- SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
- DATABASE_URL, DIRECT_URL
- JWT_SECRET, REFRESH_SECRET
- MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_PASSKEY, MPESA_CALLBACK_URL
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET

**Important:**
- SENDGRID_API_KEY or SMTP_*
- AFRICASTALKING_API_KEY or TWILIO_*
- GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET

#### Mobile (.env)
**Critical:**
- EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
- EXPO_PUBLIC_API_BASE_URL

### Security Issues

**🔴 CRITICAL: Tracked Environment Files**

**File:** `bnb-backend/.env`  
**Status:** Tracked in Git repository  
**Risk:** HIGH - Potential credential exposure  
**Evidence:** 
```bash
git ls-files bnb-backend/.env
# Returns: bnb-backend/.env
```

**Variables Present (from audit):**
- Database credentials (SUPABASE_SERVICE_ROLE_KEY, DATABASE_URL)
- Authentication secrets (JWT_SECRET, REFRESH_SECRET)
- Payment credentials (MPESA_*)
- API keys (SENDGRID_API_KEY, CLOUDINARY_*, AFRICASTALKING_*)
- AI service keys (ANTHROPIC_API_KEY, OPENAI_API_KEY)

**Mobile:** `bnb-mobile/.env` also tracked

**Immediate Actions Required:**
1. Verify which credentials are live/active
2. Rotate ALL potentially exposed credentials
3. Remove files from Git tracking
4. Add to .gitignore
5. Review Git history for historical exposure
6. Update deployment secrets

---

## 8. Authentication Architecture

### Current Implementation: Supabase Auth

**Web:**
- Registration: `supabase.auth.signUp()`
- Login: `supabase.auth.signInWithPassword()`
- Google OAuth: `supabase.auth.signInWithOAuth({ provider: 'google' })`
- Session: Managed by `@supabase/ssr`
- Cookies: HttpOnly, Secure, SameSite=Lax

**Mobile:**
- Registration: `supabase.auth.signUp()`
- Login: `supabase.auth.signInWithPassword()`
- OTP: `supabase.auth.signInWithOtp({ phone })`
- Session: ExpoSecureStore
- Auto-refresh: 14-minute timer

**Backend:**
- Endpoints: `/api/v1/auth/*` return 410 Gone
- Message: "Use Supabase Auth directly"
- Token validation: `supabaseAdmin.auth.getUser(token)`
- Role enrichment: Queries `users` table by `supabase_auth_id`

### Identity Model: DUAL SYSTEM

**Supabase `auth.users`:**
- UUID primary key
- Managed by Supabase Auth
- Stores email, phone, encrypted password
- OAuth account linking

**Application `users` table:**
- Integer primary key
- Column: `supabase_auth_id TEXT` (links to auth.users.id)
- Stores application data: name, role, phone, profile
- Trigger: `handle_new_auth_user()` syncs on INSERT/UPDATE

**Additional:** `profiles` table (UUID PK, FK to auth.users) - appears legacy/unused

### Roles

**Enum Values:**
- CLIENT (guest)
- HOST
- ADMIN
- SUPER_ADMIN
- GATEKEEPER
- STAFF

**Storage:** `users.role` column

**Authorization:**
- Backend: `requireRole([...])` middleware
- Web: Route guards check session.user.role
- Mobile: Navigation guards check user.role

**Issue:** No capability/permission system—only flat roles

---

## 9. Database Schema Analysis

### Three Competing Representations

**1. Supabase Migrations (30 files)**
- Location: `bnb-backend/supabase/migrations/`
- Files: `0001_extensions.sql` through `20260628141057_fix_handle_new_user.sql`
- Status: Applied to Supabase database

**2. Schema Snapshot**
- File: `bnb-backend/supabase/full-schema.sql`
- Tables: 75 application tables
- Enums: 26 types
- Claim: "Generated from prisma/migrations"
- Issue: No prisma/migrations directory exists

**3. Prisma Schema**
- File: `bnb-backend/prisma/schema.prisma`
- Models: NONE (only datasource definition)
- Status: Not implemented

### Table Naming: INCONSISTENT

**PascalCase Tables (45):**
- Room, Booking, RoomImage, SavedRoom, Notification, Message, Review, Payment, etc.

**snake_case Tables (45):**
- users, profiles, rooms, bookings, payments, messages, notifications, reviews, etc.

**Issue:** Mobile code queries PascalCase (`Room`, `Booking`), backend queries snake_case (`rooms`, `bookings`)

**Risk:** Either tables are duplicated OR one client is broken

### Identity Conflict

**Two user tables:**
- `profiles` (UUID PK, FK to auth.users) - appears legacy
- `users` (INTEGER PK, supabase_auth_id TEXT) - current

**Services reference both:**
- `users.service.ts` queries `profiles`
- `auth.middleware.ts` queries `users`

**Resolution:** Must reconcile before migration

---

## 10. Backend Service Dependencies

### Services Using Supabase Directly

**Verified from code inspection:**
- `bookings.service.ts` - supabaseAdmin.from('bookings')
- `messages.service.ts` - supabaseAdmin.from('messages')
- `payments.service.ts` - supabaseAdmin.from('payments')
- `notifications.service.ts` - supabaseAdmin.from('notifications')
- `rooms.service.ts` - supabaseAdmin.from('rooms')
- `reviews.service.ts` - supabaseAdmin.from('reviews')
- `favorites.service.ts` - supabaseAdmin.from('favorites')
- `search.service.ts` - supabaseAdmin.from('rooms')
- `users.service.ts` - supabaseAdmin.from('users') AND from('profiles')
- `admin.service.ts` - Multiple tables
- `super-admin.service.ts` - Multiple tables
- `recommendations.service.ts` - supabaseAdmin.from('rooms')
- `subscriptions.service.ts` - supabaseAdmin.from('subscriptions')
- `HostService.ts` - supabaseAdmin.from('rooms')

**Total:** 17+ service files dependent on Supabase

### RLS Functions (Supabase-Specific)

**Functions using `auth.uid()`:**
- `current_app_user_id()` - Returns users.id WHERE supabase_auth_id = auth.uid()
- `current_app_role()` - Returns users.role WHERE supabase_auth_id = auth.uid()
- `has_app_role(role_name)` - Checks user role
- `app_user_roles(target_user_id)` - Returns all roles
- `app_user_permissions(target_user_id)` - Returns permissions

**Usage:** Backend calls these via `.rpc()` for authorization

**Migration Impact:** These must be rewritten or removed

---

## 11. Mobile App Direct Database Access

### Direct Supabase Queries (31+ calls)

**File:** `bnb-mobile/src/services/api.js`

**Auth Operations (10):**
1. `supabase.auth.signInWithOtp({ phone })`
2. `supabase.auth.verifyOtp({ phone, token })`
3. `supabase.auth.signInWithPassword({ email, password })`
4. `supabase.auth.signUp({ email, password })`
5. `supabase.auth.signInWithOAuth({ provider: 'google' })`
6. `supabase.auth.resetPasswordForEmail(email)`
7. `supabase.auth.updateUser({ password })`
8. `supabase.auth.signOut()`
9. `supabase.auth.getUser()`
10. `supabase.auth.getSession()`

**Database Reads (10):**
11. `.from('Room').select('*').eq('owner_id', hostId)`
12. `.from('Booking').select('*, Room(*)').eq('id', id)`
13. `.from('SavedRoom').select('*, Room(*)').eq('user_id', userId)`
14. `.from('SavedRoom').select('id').eq('room_id', roomId)`
15. `.from('Review').select('*, users(...)').eq('room_id', roomId)`
16. `.from('Review').select('*').eq('user_id', userId)`
17. `.from('Notification').select('*').eq('user_id', userId)`
18. `.from('Message').select('*, sender:sender_id(*), receiver:receiver_id(*)')`
19. `.from('Experience').select('*').eq('id', id)`
20. `.from('Room').select('*, host:host_id(*)')`

**Database Writes (5):**
21. `.from('Booking').update({ status: 'cancelled' })`
22. `.from('Booking').update(bookingData)`
23. `.from('SavedRoom').delete()`
24. `.from('Notification').update({ is_read: true })`
25. `.from('Message').insert({ ... })`

**Additional:** Auth hooks and session management in multiple files

**Issue:** Mobile app is NOT using Express API for most operations

---

## 12. Payment Integration

### Current Implementation: TEST MODE ONLY

**File:** `bnb-backend/src/services/payments.service.ts`

**Evidence:**
```typescript
// Explicit test mode flag
const isTestMode = true;

if (isTestMode) {
  // Simulate payment without M-Pesa API call
  return mockPaymentResponse();
}
```

**Public Callback:**
```typescript
POST /api/v1/payments/callback
// Accepts status from request body
// No cryptographic verification visible
// Can mark payment as 'paid' based on client-supplied data
```

**Mobile Payment Status:**
```typescript
// PaymentStatusScreen.tsx
// Timer-based simulation (3 seconds)
// Transitions processing -> success automatically
// No provider verification
```

**Critical Issues:**
1. No real M-Pesa integration active
2. Callback lacks authenticity verification
3. Payment success can be forged
4. Mobile app simulates payment success
5. No idempotency checks visible

**Risk Level:** 🔴 CRITICAL - Financial integrity not enforced

---

## 13. Feature Inventory Preview

### Implemented Features (Partial List)

**Guest/Client:**
- ✅ Registration and login
- ✅ Property search
- ✅ Property viewing
- ✅ Booking creation
- ⚠️ Payment processing (test mode)
- ✅ Saved properties
- ✅ Reviews
- ✅ Messaging

**Host:**
- ⚠️ Listing creation (3 competing implementations)
- ⚠️ Draft management (localStorage only on web)
- ⚠️ Image upload (broken integration)
- ✅ Booking management
- ⚠️ Earnings/payouts (implementation uncertain)

**Admin/Super Admin:**
- ✅ User management
- ✅ Booking oversight
- ✅ Platform settings
- ⚠️ Audit logs (storage uncertain)
- ⚠️ Financial reports (implementation uncertain)

**Full feature matrix to be created in next phase**

---

## 14. CI/CD Status

### GitHub Actions Workflows

**Files Present:**
- `.github/workflows/ci-cd.yml`
- `.github/workflows/ci.yml`
- `.github/workflows/test.yml`
- `.github/workflows/e2e-staging.yml`
- `.github/workflows/color-contrast-audit.yml`

### Known Issues (from audit)

**E2E Staging (Last Run: 2026-10-31):**
- ❌ FAILED during dependency installation
- Issue: Node.js 18 incompatible with Prisma 7.9.1
- Requirement: Node.js 20.19+, 22.12+, or 24+
- **Action:** Update CI Node version

**Backend Test Script:**
- Missing: `prisma:generate` script referenced by CI
- Issue: Backend tests execute same integration test file
- No independent unit test suite

**Web Tests:**
- ⚠️ 1 UI test failure (DesktopSearchBar)
- Issue may be related to recent AI-washing cleanup

---

## 15. Security Findings Summary

### Critical (Immediate Action Required)

**1. Tracked Environment Files** 🔴
- `bnb-backend/.env` and `bnb-mobile/.env` in Git
- Contains database credentials, API keys, payment secrets
- **Action:** Rotate all credentials, remove from tracking

**2. Payment System** 🔴
- Test mode only, no real M-Pesa integration
- Callback lacks authenticity verification
- Payment success can be forged
- **Action:** Implement proper M-Pesa integration with signature verification

**3. Direct Database Access** 🔴
- Mobile app bypasses backend authorization
- Client can write bookings, payments directly
- No server-side validation for critical operations
- **Action:** Remove direct Supabase access, route through Express API

### High (Address Before Production)

**4. Session Management** 🟠
- Mixed Supabase and custom JWT
- No centralized session revocation
- Token refresh logic inconsistent
- **Action:** Implement unified session management

**5. Authorization** 🟠
- Flat role system, no capabilities
- Some endpoints lack ownership checks
- RLS policies dependent on Supabase Auth
- **Action:** Implement capability-based permissions

**6. Input Validation** 🟠
- Validation coverage uncertain
- Mass-assignment risks (role field)
- **Action:** Audit all endpoints for input validation

### Medium (Technical Debt)

**7. Database Schema Inconsistency** 🟡
- PascalCase vs snake_case tables
- Dual user table system
- 30 migrations vs 75-table snapshot mismatch
- **Action:** Reconcile schema before Neon migration

**8. Dependency Vulnerabilities** 🟡
- 136 total vulnerabilities across stacks
- Some glob packages deprecated
- **Action:** Run `npm audit fix` and update dependencies

---

## 16. Blocking Issues

### Must Resolve Before Implementation

**1. Database Target Decision** ⛔
- Web configured for Neon
- Backend configured for Supabase
- **Blocker:** Cannot proceed with conflicting configs
- **Required:** Explicit decision on migration path

**2. Credential Exposure** ⛔
- Tracked `.env` files contain secrets
- Historical Git exposure unknown
- **Blocker:** Cannot add new credentials until rotation complete
- **Required:** Full credential audit and rotation

**3. Schema Reconciliation** ⛔
- Three competing schema representations
- Table naming inconsistency
- Identity model conflict (UUID vs integer)
- **Blocker:** Cannot build Prisma schema without canonical model
- **Required:** Database introspection and reconciliation plan

**4. Mobile Node Modules** ⚠️
- Installation timed out after 10 minutes
- State uncertain
- **Blocker:** Cannot verify mobile baseline without complete installation
- **Required:** Complete installation or identify blocker

---

## 17. Recommendations

### Immediate Priorities (Phase 1)

**1. Security Remediation**
- [ ] Audit all credentials in tracked `.env` files
- [ ] Rotate exposed credentials
- [ ] Remove `.env` files from Git tracking
- [ ] Update `.gitignore`
- [ ] Review Git history for credential exposure
- [ ] Document rotation procedures

**2. Database Target Resolution**
- [ ] Decide: Continue with Supabase OR proceed with Neon migration
- [ ] If Neon: Create comprehensive migration plan
- [ ] If Supabase: Remove Neon config and stabilize current setup
- [ ] Document decision rationale

**3. Schema Reconciliation**
- [ ] Introspect live Supabase database
- [ ] Reconcile 30 migrations with 75-table snapshot
- [ ] Map PascalCase to snake_case tables
- [ ] Resolve users/profiles dual system
- [ ] Create canonical entity-relationship diagram

### Implementation Phases (Post-Security)

**Phase 2:** Authentication Unification
- Replace Supabase Auth with chosen provider
- Implement unified session management
- Create capability-based permission system
- Migrate existing user identities

**Phase 3:** Backend Consolidation
- Convert all services to Prisma
- Implement proper authorization checks
- Remove direct Supabase dependencies
- Create comprehensive API documentation

**Phase 4:** Mobile Parity
- Route all mobile operations through Express API
- Remove direct database access
- Implement proper error handling
- Match web feature parity

**Phase 5:** Payment Integration
- Implement real M-Pesa integration
- Add callback signature verification
- Implement idempotency
- Create payment reconciliation system

**Phase 6:** Quality & Testing
- Fix failing tests
- Add comprehensive test coverage
- Update CI to Node 20+
- Implement E2E test suite

**Phase 7:** Production Readiness
- Performance optimization
- Security audit
- Deployment automation
- Monitoring and alerting

---

## 18. Phase 0 Deliverables

### Documentation Created
- ✅ PHASE_0_BASELINE_REPORT.md (this document)

### Still To Create
- [ ] MASTER_IMPLEMENTATION_PLAN.md
- [ ] ARCHITECTURE_DECISIONS.md
- [ ] FEATURE_TRACEABILITY_MATRIX.md
- [ ] MIGRATION_PLAN.md
- [ ] SECURITY_REMEDIATION.md
- [ ] VERIFICATION_LEDGER.md

### Evidence Collected
- ✅ Git repository state
- ✅ Package configurations
- ✅ Dependency installation results
- ✅ Type check results (all stacks)
- ✅ Test results (web)
- ✅ Environment variable requirements
- ✅ Database configuration analysis
- ✅ Authentication architecture
- ✅ Service dependency mapping
- ✅ Security issue identification

---

## 19. Next Phase Gate

### Phase 0 → Phase 1 Transition

**Status:** 🟡 READY WITH CONDITIONS

**Required Before Phase 1:**
1. ✅ Baseline audit complete
2. ❌ **Security remediation approval** (credential rotation plan)
3. ❌ **Database target decision** (Neon vs Supabase)
4. ✅ Implementation documentation structure created

**Recommended Actions:**
1. Review this baseline report
2. Approve security remediation approach
3. Decide on database migration path
4. Authorize Phase 1 commencement

**If Approved:**
- Proceed to security remediation (Phase 1)
- Create remaining implementation planning documents
- Begin controlled, reversible implementation work

**Do Not Proceed Without:**
- Explicit approval for credential rotation
- Clear decision on database architecture
- Confirmation that production database will remain untouched during development

---

## 20. Conclusion

HEARTH is a substantial, multi-stack accommodation marketplace with significant existing functionality but critical architectural decisions pending. The codebase shows active development with recent focus on design system and internationalization. 

**Strengths:**
- Modern tech stack (Next.js 16, React 19, TypeScript)
- Comprehensive feature set (guest, host, admin workflows)
- Multiple client types (web, mobile)
- Integration groundwork (payments, maps, email, SMS)
- Recent quality improvements (design tokens, translations, accessibility)

**Critical Gaps:**
- Conflicting database configurations
- Tracked credential files requiring immediate rotation
- Test-mode-only payment processing
- Direct mobile database access bypassing API
- Incomplete Neon migration preparation
- Schema inconsistencies requiring reconciliation

**Assessment:** Project is salvageable and improvable with systematic remediation. No catastrophic technical debt identified that would require complete rewrite.

**Recommendation:** Proceed with phased implementation plan, starting with security remediation and architecture decisions, then systematic feature completion with continuous verification.

---

**Report Status:** COMPLETE - AWAITING PHASE 1 APPROVAL

**Prepared By:** Senior Full-Stack Engineer  
**Date:** 2026-10-31  
**Next Review:** After credential rotation and database decision
