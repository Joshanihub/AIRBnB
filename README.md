# BNB Platform

BNB is now Supabase-first. Supabase Auth and Supabase Postgres are the source of truth for app users, roles, rooms, bookings, saved rooms, reviews, notifications, subscriptions, and normal app data. The backend is intentionally reduced to privileged server workflows only.

## Current Architecture

- Web uses `@supabase/ssr` and `@supabase/supabase-js` for auth and normal app data.
- Mobile uses `@supabase/supabase-js` with Expo SecureStore-backed session persistence.
- Backend uses a single Supabase service-role client for privileged routes.
- Legacy ORM runtime access, app-owned JWT sessions, password hashes, refresh-token tables, OTP bypass seeds, public service-role env keys, and old REST app-data routes were removed from the active backend.

## Backend Scope

The backend intentionally exposes only:

- `/health`
- `/api/v1/auth/*` compatibility/profile tombstone routes backed by Supabase Auth/session verification
- `/api/v1/cloudinary/*` for privileged upload signatures/workflows
- `/api/v1/payments/*` for privileged payment records, status, invoice metadata, payment methods, and callback handling

All other `/api/v1/*` routes return `410 Gone`. Web and mobile app data should use Supabase directly.

## Supabase Roles

Supported roles:

- `CLIENT`
- `HOST`
- `ADMIN`
- `STAFF`
- `GATEKEEPER`
- `SUPER_ADMIN`

Role RLS uses indexed profile/role paths and security definer helpers in:

`bnb-backend/supabase/migrations/20260602120000_supabase_only_roles_rls.sql`

Important helpers:

- `current_app_user_id()`
- `current_app_role()`
- `has_app_role(text)`
- `app_user_roles(integer)`
- `app_user_permissions(integer)`

Legacy auth artifacts are dropped by:

`bnb-backend/supabase/migrations/20260602123000_drop_legacy_auth_artifacts.sql`

## Test Users

Canonical Supabase Auth test accounts are created by:

```bash
cd bnb-backend
npm run seed:dev-users
```

Accounts:

- `client.test@bnb.app`
- `host.test@bnb.app`
- `admin.test@bnb.app`
- `staff.test@bnb.app`
- `gatekeeper.test@bnb.app`
- `superadmin.test@bnb.app`

The password is read from `SUPABASE_TEST_USER_PASSWORD`. Do not hardcode it in UI, source code, or docs.

## Main Commands

Install dependencies:

```bash
npm install
cd bnb-backend && npm install
cd ../bnb-mobile && npm install
```

Push Supabase migrations:

```bash
npm run supabase:db:push
```

Seed canonical users:

```bash
cd bnb-backend
npm run seed:dev-users
```

Verify RLS and role access:

```bash
npm run supabase:rls:check
```

Build/type checks:

```bash
npm run type-check
cd bnb-mobile && npm run type-check
cd ../bnb-backend && npm run build
```

Readiness check:

```bash
npm run stack:check
```

Run locally:

```bash
npm run dev
cd bnb-backend && npm run dev
cd bnb-mobile && npm start
```

## Data Access Rules

- Use Supabase directly for normal web/mobile reads and writes.
- Keep service-role operations out of web/mobile clients.
- Use backend only for Cloudinary signatures/uploads, payment callbacks/initiation/status, health, and future trusted provider workflows.
- Mobile Supabase sessions must remain backed by Expo SecureStore, not plain AsyncStorage.
- Public env files must never contain service-role keys.

## Completed Verification

Latest checks that passed after cleanup:

- Web `npm run type-check`
- Mobile `npm run type-check`
- Backend `npm run build`
- `npm run supabase:db:push`
- `cd bnb-backend && npm run seed:dev-users`
- `npm run supabase:rls:check`
- `npm run stack:check`
- Backend dependency audit: `@supabase/supabase-js` is the only package present from the old database/auth-access dependency set checked with `npm ls`.
- Markdown audit: only this `README.md` remains outside dependency/tooling directories.
- Legacy string audit found no active references to old ORM client imports, hardcoded role test passwords, public service-role env vars, app-owned JWT package usage, `authToken`, or `refreshToken`.

## Cleanup Completed

- Removed generated clutter including backend build output, logs, Playwright reports, test results, and stale web build artifacts after verification.
- Removed stale backend scripts; only `bnb-backend/scripts/seed-supabase-test-users.mjs` remains.
- Removed public test/demo pages: `test-cloudinary`, `maps-test`, and `filter-demo`.
- Removed duplicated mobile auth wrapper files; `bnb-mobile/src/hooks/useAuth.js` is now the canonical mobile auth export.
- Removed local debug telemetry blocks that posted to `127.0.0.1:7393`.
- Removed public mobile service-role env keys and old gatekeeper password env values.
- Converted the shared admin API service to route through the Supabase-aware web API adapter instead of retired backend app-data routes.

## QA Audit

Status: migration and cleanup are significantly improved, but the full application is not yet proven complete end to end. The items below are the remaining QA backlog discovered by code audit.

### Authentication

Working:

- Web email/password login, registration, Google OAuth entry, forgot-password reset link, reset-password update, logout, session restoration.
- Mobile email login/signup, phone OTP, reset email, reset password, logout, SecureStore session persistence.
- Backend verifies Supabase access tokens with `supabase.auth.getUser(token)`.
- Canonical users exist for client, host, admin, staff, gatekeeper, and super-admin.

Needs more QA or implementation:

- Mobile Google OAuth needs real-device/development-build validation.
- Web profile verification still uses Supabase OTP-compatible routes but should be E2E-tested against configured Supabase email/phone providers.
- Super-admin and gatekeeper UX should be tested for every role after RLS checks, not only by smoke checks.

### Booking And Payments

Working:

- Supabase booking records can be created and read through the web/mobile Supabase adapters.
- Seed creates a host-owned room, a client booking path, and a payment test record.
- Backend payment routes exist for M-Pesa initiation record creation, status, methods, invoice metadata, and callback updates.

Needs implementation:

- Live M-Pesa STK provider adapter with production/sandbox credential handling and callback signature validation.
- Full booking lifecycle E2E: availability checks, duplicate booking prevention, host approval/decline, cancellation, check-in, check-out, refunds, and notifications.
- Mobile `CheckoutScreen`, `PaymentStatusScreen`, and some booking screens still contain simulated payment/status behavior and must be wired fully to Supabase plus backend payment routes.

### Web App Data

Working:

- Core rooms, saved rooms, bookings, notifications, host properties, subscriptions, admin users/clients, admin expenses, and admin payment reads are routed through Supabase-aware adapters.
- Backend app-data routes are intentionally retired.

Needs implementation:

- Several web feature areas still call retired backend-style routes or use simulated data: AI admin, analytics, smart pricing, compliance, fraud detection, marketing, location search, chat/conversations, translation, currency helper services, and listing wizard.
- `CoHost` and `ServiceBooking` are handled as clean placeholders if the tables do not exist; add real tables/RLS/persistence when those features are needed.
- Review moderation, admin audit logs, security events, and marketing offers need Supabase tables/RLS or explicit privileged backend routes.

### Mobile App Data

Working:

- Mobile auth and core API service are Supabase-first.
- Mobile payments/weather/currency remain backend/external by design.

Needs implementation:

- Mobile home, explore, room details, saved, bookings, experiences, checkout, calendar, pricing, earnings, security center, and several AI/blockchain service modules still include mock or simulated data paths.
- Replace mock mobile screens with Supabase reads/writes or remove those features from navigation until implemented.
- Validate SecureStore session restore/logout on iOS, Android, and Expo web.

### Backend

Working:

- Backend builds with TypeScript.
- Active backend source is small and TypeScript-only.
- Privileged routes are limited to auth compatibility, Cloudinary, payments, and health.
- RLS smoke test passes for all six roles.

Needs implementation:

- Payment provider adapter and webhook verification.
- Background jobs/workers if required by production workflows.
- Server-side privileged routes for features that must not run from anon clients, such as audit log management, compliance scans, marketing automation, or external AI orchestration.

### Security

Working:

- Public service-role keys were removed from mobile env files.
- Service role remains backend-only.
- RLS helper functions avoid repeated ad hoc role-table scans.
- Legacy credential columns and refresh-token table were dropped from Supabase.

Needs implementation:

- Rotate any secret that was ever present in public env files.
- Add CI secret scanning.
- Add automated RLS tests beyond smoke checks, covering deny cases and row-level ownership.
- Add payment callback signature verification and replay protection.

### File Structure

Working:

- Documentation is consolidated into this single `README.md`.
- Backend scripts and generated clutter are cleaned.
- Duplicate mobile auth wrapper implementations were removed.

Needs cleanup:

- Decide whether advanced AI/blockchain/AR/VR modules are in scope. Many currently simulate behavior and should either be fully wired or removed from navigation/provider trees.
- Remove unused legacy service wrappers after each dependent page is migrated to Supabase.
- Remove placeholder-only pages/components only when replacements exist or navigation no longer references them.

## Next QA Priorities

1. Replace mobile mock core screens with Supabase data: explore, room details, saved, my bookings, checkout, payment status.
2. Convert or remove web modules still calling retired backend routes: chat, listing wizard, admin AI/analytics/security/audit/marketing, translation, currency, and location search.
3. Add complete RLS test coverage for allow/deny cases per role.
4. Add Playwright E2E using the seeded Supabase users for auth, booking, host, admin, gatekeeper, staff, and super-admin flows.
5. Add live payment provider integration and webhook verification.
6. Rotate exposed keys and add CI secret scanning.
