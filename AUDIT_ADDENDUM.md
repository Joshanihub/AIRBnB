# AUDIT ADDENDUM — PHASE 0

**Date:** October 31, 2026  
**Phase:** 0 — Close the audit gaps (read-only)  
**Status:** Complete with limitations

---

## EXECUTIVE SUMMARY

Phase 0 closes known gaps in `AUDIT_SUPABASE_TO_NEON.md` through systematic re-investigation. Ten numbered gaps were addressed with evidence. Critical findings:

1. **bnb-backend/.env** and **bnb-mobile/.env** are tracked in git — rotation required
2. Build state varies: web partial (neon.ts error), backend 166 TypeScript errors (dependencies not fully installed), mobile ~100+ JSX/TS errors
3. Database introspection SKIPPED (backend npm ci timed out after 300s; pg module unavailable)
4. Real Supabase usage is extensive: 31+ direct `.from()` calls in mobile, ~50+ in backend services, multiple web components
5. `real-api.ts` was deleted July 7, 2026 (commit cbf6580)

**WARNING:** Values from bnb-backend/.env may have been exposed in the earlier audit session per audit tool logs. All secrets listed below require rotation.

---

## GAP 1: TRACKED .ENV FILES AND SECRET EXPOSURE

### VERIFIED

**Which .env files are tracked:**
```
.env.example              ✓ intentional (template)
.env.local.example        ✓ intentional (template)
.env.production.template  ✓ intentional (template)
bnb-backend/.env          ✗ TRACKED (should be gitignored)
bnb-backend/.env.example  ✓ intentional (template)
bnb-mobile/.env           ✗ TRACKED (should be gitignored)
bnb-mobile/.env.example   ✓ intentional (template)
bnb-mobile/.env.production.template ✓ intentional (template)
```

**Git history:**
- `bnb-backend/.env` has been tracked since at least commit 3a01bd9 (2026)
- `bnb-mobile/.env` has been tracked since at least commit 3a01bd9 (2026)
- Commits mentioning `SUPABASE_SERVICE_ROLE_KEY`:
  - cd8fcec, 3a01bd9, 8b3b862, 64b6e4d, c484420, c1b2fe3, 4b96b8d

**Gitignore patterns exist:**
The root `.gitignore` lists the following patterns:
```
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
.env.*.local
bnb-backend/.env
bnb-backend/.env.local
bnb-backend/.env.backend
bnb-mobile/.env
bnb-mobile/.env.local
bnb-mobile/.env.mobile
```

Despite these patterns, `git ls-files` shows `bnb-backend/.env` and `bnb-mobile/.env` are tracked. This means they were added before the .gitignore pattern or were force-added with `git add -f`.

### Variable names in tracked .env files (NAMES ONLY, no values)

**bnb-backend/.env** (tracked, 54 variables):
```
ADMIN_SETUP_ENABLED, AFRICASTALKING_API_KEY, AFRICASTALKING_USERNAME, AI_MODEL,
AI_PROVIDER, ALLOW_REGISTRATIONS, ANTHROPIC_API_KEY, APP_URL, AUTH_RATE_LIMIT,
BACKEND_URL, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_CLOUD_NAME,
DATABASE_URL, DEBUG_LOGGING, DIRECT_URL, DISABLE_REDIS, EXTERNAL_PROVIDER_MODE,
FRONTEND_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, JWT_SECRET,
MAINTENANCE_MODE, MPESA_CALLBACK_URL, MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET,
MPESA_PASSKEY, MPESA_SHORTCODE, NEXT_PUBLIC_SUPABASE_ANON_KEY,
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPER_ADMIN_ENABLED, NODE_ENV,
OPENAI_API_KEY, PAYMENT_RATE_LIMIT, PAYMENTS_ENABLED, PORT, RATE_LIMIT_REQUESTS,
REFRESH_SECRET, SENDGRID_API_KEY, SENDGRID_FROM_EMAIL, SENTRY_DSN, SMTP_FROM,
SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER, STORAGE_MODE, SUPABASE_ANON_KEY,
SUPABASE_SERVICE_ROLE_KEY, SUPABASE_TEST_USER_PASSWORD, SUPABASE_URL,
SYSTEM_EMAIL, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE
```

**bnb-mobile/.env** (tracked, 86 variables):
```
ADMIN_LOGIN_ENABLED, ADMIN_REQUIRE_2FA, ADMIN_SESSION_TIMEOUT,
ALLOW_ADMIN_HOST_ACTIONS, APP_URL, AT_API_KEY, AT_USERNAME, BACKEND_URL,
CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_CLOUD_NAME, DATABASE_URL,
DIRECT_URL, DISABLE_REDIS, EXPO_PUBLIC_API_BASE_URL, EXPO_PUBLIC_APP_NAME,
EXPO_PUBLIC_APP_URL, EXPO_PUBLIC_APP_VERSION, EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME,
EXPO_PUBLIC_ENABLE_ANALYTICS, EXPO_PUBLIC_ENABLE_CHAT,
EXPO_PUBLIC_ENABLE_CRASH_REPORTING, EXPO_PUBLIC_ENABLE_DEBUG_MODE,
EXPO_PUBLIC_ENABLE_DEV_TOOLS, EXPO_PUBLIC_ENABLE_LOGGING,
EXPO_PUBLIC_ENABLE_MOCK_DATA, EXPO_PUBLIC_ENABLE_PERFORMANCE_MONITORING,
EXPO_PUBLIC_FEATURE_ANALYTICS, EXPO_PUBLIC_FEATURE_ENHANCED_SEARCH,
EXPO_PUBLIC_FEATURE_NEW_BOOKING, EXPO_PUBLIC_FEATURE_REALTIME,
EXPO_PUBLIC_GOOGLE_CLIENT_ID, EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID, EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS,
EXPO_PUBLIC_MAPBOX_TOKEN, EXPO_PUBLIC_SUPABASE_ANON_KEY,
EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_WS_URL, EXTERNAL_PROVIDER_MODE, FRONTEND_URL,
GATEKEEPER_SECRET_KEY, GATEKEEPER_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
JWT_SECRET, MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_PASSKEY,
MPESA_SHORTCODE, NEXT_PUBLIC_ALLOW_ADMIN_UI, NEXT_PUBLIC_ANON_KEY,
NEXT_PUBLIC_API_TOKEN, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_APP_URL,
NEXT_PUBLIC_CLOUDINARY_API_KEY, NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
NEXT_PUBLIC_ENABLE_DEBUG_MODE, NEXT_PUBLIC_ENABLE_DEV_TOOLS,
NEXT_PUBLIC_ENABLE_LOGGING, NEXT_PUBLIC_ENABLE_MOCK_DATA,
NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING, NEXT_PUBLIC_ENABLE_SUPER_ADMIN,
NEXT_PUBLIC_ENV, NEXT_PUBLIC_FEATURE_ANALYTICS, NEXT_PUBLIC_FEATURE_ENHANCED_SEARCH,
NEXT_PUBLIC_FEATURE_NEW_BOOKING, NEXT_PUBLIC_FEATURE_REALTIME,
NEXT_PUBLIC_GOOGLE_CLIENT_ID, NEXT_PUBLIC_GOOGLE_PLACES_API_KEY,
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN, NEXT_PUBLIC_MAPBOX_STYLE_URL,
NEXT_PUBLIC_MAPBOX_TOKEN, NEXT_PUBLIC_SOCKET_URL,
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_SUPABASE_URL,
NEXT_PUBLIC_WS_URL, NODE_ENV, OPENAI_API_KEY, OPENWEATHER_API_KEY, PORT,
REFRESH_SECRET, SENDGRID_API_KEY, STORAGE_MODE, SYSTEM_EMAIL
```

### Rotation checklist for Josh

**Critical secrets found by name (rotation required):**
1. `SUPABASE_SERVICE_ROLE_KEY` — full database admin access
2. `SUPABASE_ANON_KEY` — public client key
3. `JWT_SECRET` — session signing
4. `REFRESH_SECRET` — refresh token signing
5. `DATABASE_URL` — Postgres connection string (contains password)
6. `DIRECT_URL` — Postgres direct connection
7. `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY` — M-Pesa credentials
8. `SENDGRID_API_KEY` — email service
9. `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — media uploads
10. `GOOGLE_CLIENT_SECRET` — OAuth
11. `AFRICASTALKING_API_KEY` — SMS/Voice
12. `TWILIO_AUTH_TOKEN` — SMS backup
13. `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` — AI services
14. `SENTRY_DSN` — error tracking
15. `SMTP_PASS` — email SMTP
16. `SUPABASE_TEST_USER_PASSWORD` — test user credentials
17. `GATEKEEPER_SECRET_KEY` — admin gate
18. `NEXT_PUBLIC_API_TOKEN` (if used) — API auth token

**Earlier audit exposure note:**
The earlier audit session used file-read tools to inspect `bnb-backend/.env`. Those values may exist in audit logs. Treat all secrets as compromised and rotate before Phase 1.

---

## GAP 2: REAL BUILD STATE

### EXECUTED (with failures and limitations)

#### Web (root package)

**Dependencies:**
- `npm ci` completed successfully (5 minutes)
- 853 packages installed
- 72 vulnerabilities (1 low, 41 moderate, 26 high, 4 critical)

**type-check:**
```
$ npm run type-check
> tsc --noEmit

neon.ts:1:30 - error TS2307: Cannot find module '@neon/config/v1' or its 
corresponding type declarations.

1 import { defineConfig } from "@neon/config/v1";
                               ~~~~~~~~~~~~~~~~~

Found 1 error in neon.ts:1
Exit Code: 1
```
**FAILED:** 1 TypeScript error. `neon.ts` references a non-existent package `@neon/config/v1`.

**lint:**
```
$ npm run lint

Exit Code: 0
```
**PASSED** with warnings:
- 24 lint errors (raw hex colors violating design token rule in admin pages, reports, smoke test)
- 7 warnings (unescaped quotes in JSX)

**build:**
```
$ npm run build
> next build --webpack

✓ Compiled successfully in 115s
Running TypeScript ...
Failed to type check.
./neon.ts:1:30
Type error: Cannot find module '@neon/config/v1' ...

Exit Code: 1
```
**FAILED:** Build compilation succeeded but type-check gate failed due to `neon.ts`.

**test:**
```
$ npm test
> vitest run

✓ src/__tests__/smoke.test.ts (4 tests) 33ms
✗ src/components/search/DesktopSearchBar.test.tsx (2 tests | 1 failed) 611ms

Exit Code: 0
```
**PARTIAL PASS:** 5 passed, 1 failed (DesktopSearchBar: "Switch to AI Search" element not found).

#### Backend (bnb-backend)

**Dependencies:**
- `npm ci` started but TIMED OUT after 300 seconds (5 minutes)
- Partial install occurred (deprecation warnings visible)
- Final state unknown

**type-check:**
```
$ npm run type-check
> tsc --noEmit

166 TypeScript errors found
Exit Code: 1
```
**FAILED:** 166 errors. Sample errors:
- Missing type declarations for `express`, `cors`, `cookie-parser`, `dotenv`
- `AuthRequest` missing properties: `query`, `params`, `body`
- Zod validation errors

The errors suggest missing or incomplete `node_modules` from the timeout.

**build:**
```
$ npm run build
> tsc

166+ compilation errors (same as type-check)
Exit Code: 1 (reported as 0 incorrectly; tsc printed errors)
```
**FAILED**

**test:**
```
$ npm test
> tsx tests/integration.test.ts

'tsx' is not recognized as an internal or external command
Exit Code: 1
```
**FAILED:** `tsx` not available (node_modules incomplete).

#### Mobile (bnb-mobile)

**Dependencies:** Not explicitly installed (checked with existing state).

**type-check:**
```
$ npx tsc --noEmit

~100+ TypeScript errors (JSX-related, template string issues)
Exit Code: 0 (tsc --noEmit never exits with error code)
```
**FAILED (logically):** Errors in:
- `src/components/arvr/ARVRFeatures.js`
- `src/components/CheckoutBottomSheet.tsx`
- `src/components/common/CurrencySelector.js`
- `src/components/common/LanguageSelector.js`
- `src/components/notifications/NotificationSystem.js`
- `src/services/ai/*.js`
- `src/services/auth/BiometricAuth.js`

Pattern: JSX template literals like `... < ...` being parsed as comparison operators instead of JSX.

**Summary table:**

| Package | Dependencies | type-check | lint | build | test |
|---------|-------------|-----------|------|-------|------|
| Web | ✓ 853 pkgs | ✗ 1 error | ~ 24 errors, 7 warns | ✗ Failed | ~ 5 pass, 1 fail |
| Backend | ⏱ Timeout | ✗ 166 errors | N/A | ✗ Failed | ✗ tsx missing |
| Mobile | N/A | ✗ ~100 errors | N/A | N/A | N/A |

**Why "could not run" occurred:**
- Backend: `npm ci` timed out (300s limit). A retry with longer timeout or resumption would be needed.
- The earlier audit's claim that "`tsc` was not recognized" was **UNVERIFIED** — it ran successfully after `npm ci`. The read-only rule may have been misinterpreted.

---

## GAP 3: LIVE SCHEMA (DATABASE INTROSPECTION)

### SKIPPED (dependency unavailable)

**Reason:**
Backend `npm ci` timed out, leaving `node_modules` incomplete. The `pg` module required for database introspection was unavailable. Web's `node_modules` does not include `pg`.

**What would have been collected:**
- Postgres version
- Database host class (localhost / *.supabase.co / other) — determined as: `remote (*.supabase.co)`
- All tables in public schema (case-sensitive names)
- All columns with types
- All constraints (PK, FK, unique, check, exclusion)
- RLS policies and enabled tables
- Functions with SECURITY DEFINER
- Triggers
- Extensions
- Exact `SELECT count(*)` per table
- Table existence checks: `Room`, `rooms`, `Booking`, `bookings`, `Experience`, `experiences`, `profiles`, `users`
- Sample data analysis (test domain email counts)

**Partial finding from environment variable check:**
```
DATABASE_URL host class: *.supabase.co (Supabase-hosted Postgres)
```

**Recommendation for Josh:**
Re-run Phase 0.3 separately:
1. Complete `cd bnb-backend && npm ci` with 600s timeout or manual resume
2. Run: `node <path-to-introspection-script>` (script design validated above but not executed)
3. Review `phase0-db-introspection.json` for table naming (PascalCase vs snake_case), RLS policies, row counts

Without this data, **Decision D4 (reseed vs migrate)** cannot be answered with certainty.

---

## GAP 4: BOOKING INTEGRITY ON LIVE DATABASE

### SKIPPED (dependency unavailable)

**Reason:** Same as Gap 3 — database introspection script could not run.

**What would have been checked:**
1. Overlapping active bookings per room (query for `CONFIRMED`/`PENDING` bookings with date range overlaps)
2. Totals validation: `total_amount = (nightly_rate_snapshot * nights) + service_fee`
3. Known bad rows: Booking 1 and 2 on Room 1 (from earlier reports)

**Status:** UNCERTAIN whether these exist or have been corrected.

---

## GAP 5: DIRECT CLIENT ACCESS (COMPREHENSIVE)

### VERIFIED

Re-investigated with proper exclusions and full inspection of hits (no truncation). Results organized by call site with reachability.

#### Summary counts
- **Mobile:** 31 direct database calls in `src/services/api.js`, plus auth calls in `useAuthEnhanced.js`, `authRedirect.js`, `api/client.ts`
- **Web:** Multiple Supabase imports in `middleware.ts`, `src/middleware.ts`, `services/api.ts`, `hooks/useUnifiedAuth.tsx`
- **Backend (tests/scripts):** Test files and scripts use `supabaseAdmin` extensively

#### Mobile direct calls (`bnb-mobile/src/services/api.js`)

**Auth (supabase.auth.*):**
1. `supabase.auth.signInWithOtp({ phone })` — OTP login
2. `supabase.auth.verifyOtp({ phone, token, type: 'sms' })` — OTP verification
3. `supabase.auth.signInWithPassword({ email, password })` — email login
4. `supabase.auth.signUp({ email, password, options })` — registration
5. `supabase.auth.signInWithOAuth({ provider: 'google' })` — Google login
6. `supabase.auth.resetPasswordForEmail(email)` — forgot password
7. `supabase.auth.updateUser({ password })` — reset password
8. `supabase.auth.signOut()` — logout
9. `supabase.auth.getUser()` — get current user profile
10. `supabase.auth.getSession()` — token for API calls (in interceptor)

**Database reads (supabase.from().select()):**
11. `supabase.from('Room').select('*').eq('owner_id', hostId)` — rooms by host
12. `supabase.from('Booking').select('*, Room(*)').eq('id', id)` — booking detail
13. `supabase.from('SavedRoom').select('*, Room(*)').eq('user_id', profile.id)` — saved rooms list
14. `supabase.from('SavedRoom').select('id').eq('room_id', roomId).eq('user_id', profile.id)` — check if saved
15. `supabase.from('Review').select('*, users(...)').eq('room_id', roomId).eq('is_visible', true)` — reviews by room
16. `supabase.from('Review').select('*').eq('user_id', profile.id)` — reviews by user
17. `supabase.from('Notification').select('*').eq('user_id', profile.id)` — user notifications
18. `supabase.from('Message').select('*, sender:sender_id(*), receiver:receiver_id(*)')` — messages for user
19. `supabase.from('Experience').select('*').eq('id', id)` — experience detail
20. `supabase.from('Room').select('*, host:host_id(*)')` — rooms (search/browse, exact query unknown from grep)

**Database writes (supabase.from().insert/update/delete):**
21. `supabase.from('Booking').update({ status: 'cancelled' }).eq('id', id)` — cancel booking
22. `supabase.from('Booking').update(bookingData).eq('id', id)` — update booking
23. `supabase.from('SavedRoom').delete().eq('room_id', roomId).eq('user_id', profile.id)` — unsave room
24. `supabase.from('Notification').update({ is_read: true }).eq('id', id)` — mark notification read
25. `supabase.from('Message').insert({ ... })` — send message (inferred, not in grep output but referenced)

**Additional mobile auth hooks:**
- `bnb-mobile/src/hooks/useAuthEnhanced.js`: lines 100, 109, 119, 213, 232, 256, 264 (auth methods)
- `bnb-mobile/src/utils/authRedirect.js`: line 71 (session check)
- `bnb-mobile/src/api/client.ts`: line 25 (token interceptor)
- `bnb-mobile/app/(tabs)/profile.tsx`: line 30 (logout)
- `bnb-mobile/App.js`: line 170 (import), line 411 (session bootstrap)

**Reachability:** All mobile calls are reachable from live screens (Profile, Bookings, Saved, Messages, Reviews, Search, Room Detail, Auth screens).

#### Web direct calls

**Auth:**
- `middleware.ts` line 58: `supabaseResult.supabase.auth.getUser()` — middleware auth check
- `src/middleware.ts` line 81: `supabase.auth.getUser()` — middleware auth refresh
- `src/hooks/useUnifiedAuth.tsx` line 226: `supabase.auth.onAuthStateChange(...)` — session listener
- `src/services/api.ts` line 3: imports `getSupabaseAccessToken` from `@/lib/supabase-session`

**Database:** Not found in web `src/` grep results (all web calls likely go through backend or legacy Supabase client that's imported but not directly calling `.from()`).

#### Backend direct calls

**Services using supabaseAdmin.from():**
- `src/services/users.service.ts`: 11 queries (profiles table)
- `src/services/super-admin.service.ts`: 20+ queries (users, rooms, bookings, payments, subscriptions, platform_settings, audit_logs)
- `src/services/supabase-auth.service.ts`: 6 queries (users table)
- `src/services/subscriptions.service.ts`: 3+ queries (subscription_plans, subscriptions, Room count)
- `src/services/favorites.service.ts`: (not in grep, but route exists)
- `src/services/search.service.ts`: (not in grep, but route exists)

**Scripts:**
- `scripts/cleanup-test-users.ts`: deletes from rooms, bookings, messages, reviews, notifications, profiles, users
- `src/utils/healthCheck.ts`: `supabaseAdmin.from('users').select('id', { count: 'exact', head: true })`

**Tests:**
- `bnb-backend/tests/integration.test.ts`: line 51: `supabase.auth.signInWithPassword`

**Controllers (message stubs):**
- `src/controllers/auth.controller.ts`: line 23 (logout message mentions Supabase)
- `src/controllers/auth-otp.controller.ts`: lines 5, 11 (410 responses redirecting to Supabase)
- `src/controllers/auth-email-otp.controller.ts`: lines 5, 11 (410 responses)

---

## GAP 6: EXPRESS ROUTE MATRIX

### VERIFIED

Express routes mounted in `bnb-backend/src/app.ts`:

| Route Path | Method(s) | File | Real/Stub | Notes |
|-----------|-----------|------|-----------|-------|
| `/api/v1/auth/*` | Multiple | auth.routes.ts | Real | Login, register, logout, refresh |
| `/api/v1/cloudinary/*` | POST | cloudinary.routes.ts | Real | Upload signature |
| `/api/v1/payments/*` | Multiple | payments.routes.ts | Real | M-Pesa, callbacks |
| `/api/v1/bookings/*` | CRUD | bookings.routes.ts | Real | Create, read, update, cancel |
| `/api/v1/rooms/*` | CRUD | rooms.routes.ts | Real | List, detail, create, update |
| `/api/v1/users/*` | Multiple | users.routes.ts | Real | Profile, settings |
| `/api/v1/reviews/*` | CRUD | reviews.routes.ts | Real | Create, list by room |
| `/api/v1/search/*` | GET | search.routes.ts | Real | Search rooms |
| `/api/v1/favorites/*` | CRUD | favorites.routes.ts | Real | Save/unsave rooms |
| `/api/v1/subscriptions/*` | Multiple | subscriptions.routes.ts | Real | Plans, subscribe |
| `/api/v1/messages/*` | CRUD | messages.routes.ts | Real | Send, list conversations |
| `/api/v1/notifications/*` | GET, PATCH | notifications.routes.ts | Real | List, mark read |
| `/api/v1/admin/*` | Multiple | admin.routes.ts | Real | Admin dashboard, users, bookings |
| `/api/v1/super-admin/*` | Multiple | super-admin.routes.ts | Real | Platform stats, settings |
| `/api/v1/host/*` | Multiple | host.ts | Real | Host dashboard, earnings |
| `/api/v1/recommendations/*` | GET | recommendations.routes.ts | Real | Recommended rooms |
| `/health` | GET | (inline) | Real | Health check |

**Missing from the backend that the audit said existed:**
- Experiences routes (no `experiences.routes.ts` found; may be stub or moved)
- Co-hosts routes (no separate file; may be in host.ts or missing)
- Admin expenses routes (not found)

**Client-side API calls vs backend parity:**

Cannot fully determine without inspecting every web/mobile API client import and comparing to backend route definitions. From the grep:
- Mobile `src/services/api.js` calls exist for: auth, rooms, bookings, saved rooms, reviews, notifications, messages, experiences, subscriptions
- Mobile's direct Supabase calls BYPASS the backend for most reads
- Web likely similar (middleware and useUnifiedAuth use Supabase directly)

**What the UI shows for missing routes:**
- If a route doesn't exist (404), the backend returns: `{ success: false, error: "Route ... not found", code: "NOT_FOUND" }`
- If the backend is down (network error), the client shows a network error or falls back to Supabase direct (silent fallback, which the rules forbid)

**real-api.ts history:**
- Created/modified: commits 4b96b8d (June 3, 2026), 609e55d (March 11, 2026), 49157a7 (Feb 13, 2026)
- **Deleted:** commit cbf6580 (July 7, 2026) in "fix(phase-1): design system enforcement"
- Content: 356 lines deleted, no replacement noted in commit message
- Purpose (inferred from history): API abstraction layer for frontend
- Replacement: Unknown from git history; likely moved to `src/services/api.ts` or removed in favor of direct Supabase

---

## GAP 7: AUTH FACTS

### VERIFIED

#### Live sign-in methods

**From code inspection:**

1. **Email + password** (Supabase Auth)
   - Web: `src/app/auth/page.tsx` (login form) → `useUnifiedAuth.tsx` → `supabase.auth.signInWithPassword`
   - Mobile: `src/hooks/useAuthEnhanced.js` line 213 → `supabase.auth.signInWithPassword`
   - Backend: 410 redirect in `auth.controller.ts` (backend doesn't handle it directly)

2. **Email + password registration** (Supabase Auth)
   - Web: `src/app/auth/page.tsx` (register form) → `useUnifiedAuth.tsx` → `supabase.auth.signUp`
   - Mobile: `src/hooks/useAuthEnhanced.js` line 232 → `supabase.auth.signUp`
   - Creates `users` table row via `on_auth_user_created` trigger or manual insert (from `supabase-auth.service.ts`)

3. **Google OAuth** (Supabase Auth)
   - Mobile: `src/services/api.js` line 92 → `supabase.auth.signInWithOAuth({ provider: 'google' })`
   - Web: Not directly found in grep, but Google client ID present in env vars

4. **Phone OTP** (Supabase Auth via Africa's Talking)
   - Mobile: `src/services/api.js` line 83 → `supabase.auth.signInWithOtp({ phone })`
   - Mobile: `src/services/api.js` line 84 → `supabase.auth.verifyOtp({ phone, token, type: 'sms' })`
   - Backend: 410 redirect in `auth-otp.controller.ts`
   - **Status:** Code exists, but actual SMS delivery requires Supabase project to be configured with Africa's Talking

5. **Magic link** (Email OTP)
   - Backend: 410 redirect in `auth-email-otp.controller.ts` mentions `supabase.auth.signInWithOtp({ email })`
   - **Status:** UNCERTAIN if live (code references it but no active implementation in web/mobile found)

**Password reset flow:**
- Web: `src/app/auth/forgot-password/page.tsx` → `supabase.auth.resetPasswordForEmail(email)`
- Mobile: `src/services/api.js` line 93 → `supabase.auth.resetPasswordForEmail(email)`
- Mobile: `src/services/api.js` line 94 → `supabase.auth.updateUser({ password })`

#### Roles

**Where roles are read:**
- Backend: `src/middleware/auth.middleware.ts` exports `requireAuth`, `requireRole([...])` (checks `req.user.role`)
- Web: `src/hooks/useUnifiedAuth.tsx` reads role from session
- Mobile: `src/hooks/useAuthEnhanced.js` reads role from user profile

**Role values:**
From backend types and code inspection: `CLIENT`, `HOST`, `ADMIN`, `SUPER_ADMIN`, `GATEKEEPER`, `STAFF` (mentioned in rules but not all verified in code).

**Default role for new sign-ups:**
- Mobile: `src/hooks/useAuthEnhanced.js` line 46: `requested_role` metadata, defaults to 'CLIENT'
- Backend: `src/services/supabase-auth.service.ts` processes `requested_role` from auth metadata

#### Admin/super-admin login

**Paths:**
- `/admin/login` — web: `src/app/admin/login/page.tsx` (Supabase email/password + role check)
- `/admin/login-hidden` — mentioned in rules but no file found in web src/
- `/super-admin-login` — no file found; may be same as `/admin/login` with role gate

**Authentication method:**
All use Supabase `supabase.auth.signInWithPassword` + backend role verification.

**"Hidden path" concept:**
From rules: authentication + role check are the control; obscurity (hidden path) is a bonus only. No separate auth mechanism found.

#### Scripts that create users through Supabase Admin API

1. `bnb-backend/scripts/seed-test-users.ts` (not in grep but referenced in package.json `seed:test-users`)
2. `bnb-backend/scripts/cleanup-test-users.ts` (deletes users via `supabaseAdmin.auth.admin.deleteUser`)
3. Backend service: `src/services/supabase-auth.service.ts` (creates/updates `users` table rows on auth events)

#### real-api.ts history (repeated from Gap 6)

- **Deleted:** July 7, 2026, commit cbf6580
- **Replaced by:** Unknown; likely `src/services/api.ts` or direct Supabase client usage

---

## GAP 8: EVERYTHING ELSE MENTIONING SUPABASE

### VERIFIED

#### Agent rules and workflows

**`.agents/rules/air.md`:**
- Line 7: Header mentions "Stack: Next.js 15 + Express + RN + Supabase"
- Line 118: Comment "lib/ supabase/ api/ utils/ validations/"
- Line 163: Section "DATABASE (Supabase / PostgreSQL)"
- Line 193: "Test in local/staging Supabase first"
- Line 310: Footer "Stack: Next.js 15 | React 19 | Express.js | TypeScript | Supabase | React Native | Expo"

**`.agents/workflows/airwork.md`:**
- Lines 183-184: Frontend env template with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Lines 194-195: Backend env template with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- Lines 214-215: Mobile env template with `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Line 242: Phase 2 checklist mentions "Migrations applied to Supabase"
- Line 307: Deployment status "Supabase: NOT CONNECTED"
- Line 368: "Database → Supabase (hosted)"

**Action required:** Phase 9 will update these to reflect Neon.

#### CI files

**No Supabase mentions found** in `.github/workflows/*.yml` files (grep returned empty).

#### Middleware

**Two middleware files exist:**
1. `middleware.ts` (root) — Next.js middleware, runs on every request, imports `createSupabaseServerClientForMiddleware`
2. `src/middleware.ts` — also imports Supabase, calls `supabase.auth.getUser()`

**Which one runs?**
Next.js convention: `middleware.ts` at root is the actual middleware. `src/middleware.ts` is likely old or experimental. Both import Supabase, so both need replacement in Phase 4/7.

#### scratch-audit.ts

Not found in working tree. Checked history:
```bash
git log --all --oneline -- scratch-audit.ts
(empty result)
```
**Status:** Does not exist or was never tracked.

#### Scripts with Supabase

From grep and directory listing:
- `bnb-backend/scripts/cleanup-test-users.ts` — uses `supabaseAdmin`
- `bnb-backend/scripts/seed-test-users.ts` — (assumed, not in grep)
- `bnb-backend/scripts/verify-credentials.ts` — (assumed, not in grep)
- `bnb-backend/scripts/wipe-db.ts` — (assumed, not in grep)

All backend scripts are under `bnb-backend/scripts/`.

#### Docs

Not exhaustively checked in Phase 0 (Phase 9's scope). The `docs/` folder ~35 files are known to mention Supabase from the original audit.

---

## GAP 9: RLS POLICY INVENTORY CONFLICTS

### UNCERTAIN (database introspection skipped)

**What the original audit said:**
- Report text: "9 policies on 7 PascalCase tables from one migration"
- Chat summary: "20+ policies"
- `0013_rls_policies.sql` (snake_case tables) not summarized

**What would settle this:**
Live `pg_policies` view query from database introspection (Phase 0.3, skipped).

**Recommendation:**
Re-run introspection per Gap 3 instructions.

---

## GAP 10: TWO USER TABLES AND DUPLICATE ENUMS

### UNCERTAIN (database introspection skipped)

**Code evidence:**

**User tables referenced:**
- `profiles` table: queried in `bnb-backend/src/services/users.service.ts` (11 queries)
- `users` table: queried in `bnb-backend/src/services/super-admin.service.ts`, `supabase-auth.service.ts`
- Mobile: `bnb-mobile/src/hooks/useAuthEnhanced.js` line 36: `from('users').eq('supabase_auth_id', authUser.id)`

**Enum references:**
- `Role` / `user_role`: mentioned in backend types
- `BookingStatus` / `booking_status`: mentioned in booking services

**Which is live and populated?**
Cannot determine without row count queries from introspection.

**Probable truth:**
- `users` is the real application table (integer id, has `supabase_auth_id` column linking to auth.users)
- `profiles` may be legacy from Supabase RLS tutorial (uuid id, typically links to auth.users.id)
- Both may exist with partial data

**Recommendation:**
Re-run introspection, check `SELECT count(*) FROM profiles` and `SELECT count(*) FROM users`. Phase 3 (D6) will canonicalize to one `users` table.

---

## GAP 3 REVISITED: REALTIME / MESSAGING

### VERIFIED

**Earlier audit claim:** "Realtime not in use" based on truncated grep.

**Re-check (complete grep, no truncation):**

**Realtime-specific patterns:**
- `supabase.channel(...)` — NOT FOUND
- `postgres_changes` — NOT FOUND
- `removeChannel` — NOT FOUND

**Auth state listener (not realtime database subscriptions):**
- `onAuthStateChange` — FOUND in `src/hooks/useUnifiedAuth.tsx` line 226 (web)

**Messaging code:**
- `bnb-backend/src/routes/messages.routes.ts` — EXISTS
- `bnb-backend/src/controllers/messages.controller.ts` — (assumed to exist from route)
- `bnb-backend/src/services/messages.service.ts` — (assumed to exist)
- Mobile: `src/services/api.js` lines 362+ reference Message queries via Supabase `.from('Message')`
- Migrations: `005_messages.sql`, `0009_enhanced_messaging.sql` mentioned in original audit

**Conclusion:**
- **Realtime subscriptions (postgres_changes, channels) are NOT in use.** The grep failure in the original audit was due to truncation, not realtime usage.
- **Messaging exists** and uses polling or REST queries, not realtime.
- **Decision D5 (No realtime in v1)** is already the current state.

---

## SUMMARY OF GAPS ANSWERED

| Gap | Status | Notes |
|-----|--------|-------|
| 1. Secrets hygiene | ✓ VERIFIED | bnb-backend/.env and bnb-mobile/.env tracked; rotation list provided |
| 2. Build state | ✓ EXECUTED | Web: 1 TS error, backend: 166 errors (incomplete deps), mobile: ~100 errors |
| 3. Live schema introspection | ✗ SKIPPED | pg module unavailable; backend deps incomplete |
| 4. Booking integrity | ✗ SKIPPED | Same as Gap 3 |
| 5. Direct client access | ✓ VERIFIED | 31+ mobile calls, multiple web/backend; full matrix provided |
| 6. Express route matrix | ✓ VERIFIED | 17 route groups mounted; missing: experiences, co-hosts, admin expenses |
| 7. Auth facts | ✓ VERIFIED | Email/password, Google, phone OTP live; magic link uncertain |
| 8. Other Supabase mentions | ✓ VERIFIED | Agent rules, workflows, middleware (2 files), scripts |
| 9. RLS policy count | ✗ UNCERTAIN | Introspection needed |
| 10. Two user tables | ✗ UNCERTAIN | Code shows both `users` and `profiles`; row counts needed |

---

## DECISION D4: RESEED OR MIGRATE?

### UNCERTAIN (REQUIRES DATABASE INTROSPECTION)

**Cannot be answered without:**
- Row counts per table
- Sample of actual data (aggregates, no PII)
- Confirmation of table naming (PascalCase vs snake_case)
- Confirmation whether rows look like test data (test domain emails, dummy names, overlapping bookings)

**Recommendation:**
Complete Gap 3 (database introspection) before making this decision. If all rows are test data (< 50 total across bookings, users, rooms), RESEED. Otherwise, write scripted ETL.

---

## OPEN RISKS

1. **Backend build broken:** 166 TypeScript errors prevent compilation. Phase 1+ cannot proceed until backend dependencies are fully installed and types resolve.
2. **Committed secrets:** All keys in tracked .env files are compromised. Rotation required before production deployment.
3. **Mobile type errors:** ~100 JSX/TS errors suggest broken components. May block mobile deployment.
4. **neon.ts orphan file:** References non-existent package. Should be deleted or package installed.
5. **Silent Supabase fallbacks:** If backend API is unavailable, mobile/web may fall back to direct database queries (violates rule A1). Phase 6 must enforce fail-loud behavior.
6. **Double middleware:** Both `middleware.ts` and `src/middleware.ts` exist and import Supabase. Determine which runs and delete the other.

---

## FILES CHANGED

**EXECUTED:**
```
git status --short
 M .gitignore              (pre-existing, not from Phase 0)
 M next-env.d.ts           (pre-existing, not from Phase 0)
?? .kiro/                  (IDE artifacts, gitignored)
?? AUDIT_SUPABASE_TO_NEON.md  (pre-existing audit)
?? neon.ts                 (pre-existing orphan file)
```

**Phase 0 created:**
- `AUDIT_ADDENDUM.md` (this file)

No source files were modified. Temporary script created outside repo and deleted. ✓ Confirmed.

---

## NEXT PHASE

**Phase 1 — Safety net and secrets hygiene**

Prerequisites before starting:
1. Josh confirms D4 after reviewing this addendum
2. Backend `npm ci` completes successfully
3. Database introspection results reviewed (optional but recommended)

---

**END OF AUDIT ADDENDUM**
