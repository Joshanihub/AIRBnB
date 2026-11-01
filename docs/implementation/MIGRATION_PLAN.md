# HEARTH — Supabase to Neon Migration Plan

**Status:** 🟢 APPROVED - EXECUTION IN PROGRESS  
**Owner Authorization:** Confirmed 2026-10-31  
**Migration Type:** Database + Authentication + Architecture  
**Risk Level:** HIGH - Production data migration required  
**Rollback:** Documented per phase

---

## 1. Migration Objectives

### Primary Goals
1. **Database:** Migrate from Supabase PostgreSQL to Neon PostgreSQL
2. **Authentication:** Replace Supabase Auth with alternative provider
3. **Architecture:** Eliminate all client-side direct database access
4. **Code:** Remove all Supabase SDK dependencies from application
5. **Credentials:** Rotate all potentially exposed secrets

### Success Criteria
- ✅ Application fully functional on Neon
- ✅ No Supabase dependencies in production code paths
- ✅ All tests passing with new architecture
- ✅ Data integrity verified (if migrating existing data)
- ✅ No credentials in tracked files
- ✅ Web, backend, and mobile use same authoritative API

---

## 2. Current State Analysis

### Database Architecture

**Current (Supabase):**
```
Web Client ────────┬─→ Supabase Auth
                   └─→ Supabase DB (direct)
                   
Backend API ───────┬─→ Supabase Auth (token validation)
                   └─→ Supabase DB (via supabaseAdmin)
                   
Mobile Client ─────┬─→ Supabase Auth (direct)
                   └─→ Supabase DB (direct, 31+ queries)
```

**Issues:**
- Mobile bypasses backend authorization
- Mixed PascalCase/snake_case table naming
- Dual user identity systems (UUID + integer)
- Three competing schema representations
- RLS policies tied to Supabase Auth
- Client-side writes to critical tables

### Target Architecture (Neon)

```
Web Client ────────┐
                   ├─→ Express API ─→ Auth Provider
Mobile Client ─────┘         │              │
                             ├──────────────┘
                             ↓
                      Prisma Client
                             ↓
                      Neon PostgreSQL
```

**Benefits:**
- Single source of truth (backend API)
- Server-side authorization enforcement
- Consistent data access patterns
- Better testability
- Clear audit trail

---

## 3. Schema Reconciliation

### Current Schema Sources

**1. Supabase Migrations (30 files)**
- Location: `bnb-backend/supabase/migrations/`
- Range: `0001_extensions.sql` to `20260628141057_fix_handle_new_user.sql`
- Status: Applied to live Supabase database

**2. Schema Snapshot**
- File: `bnb-backend/supabase/full-schema.sql`
- Tables: 75 application tables
- Enums: 26 types
- Discrepancy: Claims generated from `prisma/migrations/` (directory doesn't exist)

**3. Prisma Schema**
- File: `bnb-backend/prisma/schema.prisma`
- Current: Empty (datasource only, no models)
- Status: Not implemented

### Table Naming Conflicts

**PascalCase (45 tables):**
Used by mobile: `Room`, `Booking`, `SavedRoom`, `Review`, `Payment`, etc.

**snake_case (45 tables):**
Used by backend: `rooms`, `bookings`, `users`, `profiles`, etc.

**Resolution Strategy:**
1. Introspect live Supabase database
2. Map PascalCase ↔ snake_case (likely duplicates or case-insensitive access)
3. Choose one canonical naming: **snake_case** (Prisma/Postgres convention)
4. Generate Prisma schema from live database
5. Create migration to ensure consistency

### Identity Model Reconciliation

**Current: Dual System**

**Table 1: `auth.users` (Supabase-managed)**
- PK: UUID
- Managed by Supabase Auth
- Contains: email, encrypted_password, OAuth links

**Table 2: `profiles` (Application table)**
- PK: UUID
- FK: → auth.users(id) ON DELETE CASCADE
- Contains: email, full_name, phone, role, avatar_url
- Status: Appears legacy/unused

**Table 3: `users` (Application table)**
- PK: INTEGER (serial)
- Column: `supabase_auth_id TEXT UNIQUE`
- Links to auth.users.id (not enforced by FK)
- Contains: name, email, phone, role, profile data
- Trigger: `handle_new_auth_user()` syncs from auth.users

**Resolution:**
1. Confirm `profiles` is unused (check row counts, recent updates)
2. Canonical identity: `users` table with integer PK
3. Migration: Drop `profiles` if confirmed unused
4. New auth: Store provider-specific ID in `users.auth_provider_id` (replaces `supabase_auth_id`)
5. Session management: Backend-managed sessions table

---

## 4. Phase-by-Phase Execution Plan

### Phase 1: Preparation (CURRENT)

**Duration:** 2-3 days  
**Risk:** Low (read-only)

**Tasks:**
- [x] Create migration plan (this document)
- [x] Audit current credential exposure
- [ ] Clean tracked .env files (remove from Git)
- [ ] Create environment variable documentation
- [ ] Introspect live Supabase database
- [ ] Generate complete entity-relationship diagram
- [ ] Reconcile table naming conflicts
- [ ] Identify all Supabase SDK usage points
- [ ] Create feature traceability matrix

**Deliverables:**
- Migration plan (this doc)
- Credential rotation checklist
- Database schema ERD
- Supabase dependency map
- Feature traceability matrix

**Verification:**
```bash
# No secrets in tracked files
git ls-files | xargs grep -l "supabase.*key\|jwt.*secret" | wc -l
# Expected: 0 (except .example files)

# All planning docs exist
ls docs/implementation/
# Expected: All required .md files present
```

---

### Phase 2: Neon Foundation

**Duration:** 3-4 days  
**Risk:** Low (new infrastructure, no data change)

**Tasks:**
- [ ] Set up Neon development database
- [ ] Configure connection pooling (DATABASE_URL)
- [ ] Configure direct connection (DIRECT_URL)
- [ ] Generate complete Prisma schema from Supabase introspection
- [ ] Create baseline Prisma migration
- [ ] Test migration on clean Neon database
- [ ] Verify schema matches Supabase exactly
- [ ] Set up Neon staging environment

**Deliverables:**
- `prisma/schema.prisma` (complete)
- `prisma/migrations/` (baseline migration)
- Neon dev/staging databases provisioned
- Connection configuration documented

**Verification:**
```bash
# Prisma schema generates successfully
cd bnb-backend
npx prisma generate

# Migration creates all tables
npx prisma migrate deploy --preview-feature

# Table count matches
psql $DATABASE_URL -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public';"
# Expected: Match Supabase table count
```

---

### Phase 3: Authentication Provider

**Duration:** 4-5 days  
**Risk:** HIGH (identity system change)

**Decision:** Evaluate Better Auth vs Auth.js vs custom

**Tasks:**
- [ ] Choose authentication provider (Better Auth recommended)
- [ ] Install and configure auth provider
- [ ] Implement email/password authentication
- [ ] Implement Google OAuth
- [ ] Implement session management
- [ ] Create auth API endpoints
- [ ] Test registration flow
- [ ] Test login flow
- [ ] Test session refresh
- [ ] Test logout and revocation

**Deliverables:**
- Auth provider configured
- Auth endpoints implemented
- Session management working
- Tests passing

**Critical Decisions:**
1. **Session Strategy:** Database-backed sessions (recommended) vs JWT-only
2. **Provider ID Storage:** Column name for provider-specific ID
3. **Account Linking:** Allow email match across providers? (No, per security best practices)

**Verification:**
```bash
# Registration works
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"Test123!","name":"Test User"}'
# Expected: 201, user created

# Login works
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"Test123!"}'
# Expected: 200, session token returned

# Protected endpoint requires auth
curl http://localhost:4000/api/v1/users/me
# Expected: 401 Unauthorized

# Protected endpoint works with token
curl http://localhost:4000/api/v1/users/me \
  -H 'Authorization: Bearer <token>'
# Expected: 200, user data
```

---

### Phase 4: Backend Service Migration

**Duration:** 5-7 days  
**Risk:** HIGH (all data access changes)

**Tasks:**
- [ ] Create Prisma repository layer
- [ ] Convert `bookings.service.ts` to Prisma
- [ ] Convert `rooms.service.ts` to Prisma
- [ ] Convert `users.service.ts` to Prisma
- [ ] Convert `payments.service.ts` to Prisma
- [ ] Convert `reviews.service.ts` to Prisma
- [ ] Convert `messages.service.ts` to Prisma
- [ ] Convert `notifications.service.ts` to Prisma
- [ ] Convert all remaining services (17 total)
- [ ] Remove Supabase RPC function calls
- [ ] Implement authorization checks in services
- [ ] Replace RLS with explicit permission checks
- [ ] Test each service independently

**Service Conversion Template:**
```typescript
// Before (Supabase)
const { data, error } = await supabaseAdmin
  .from('bookings')
  .select('*')
  .eq('user_id', userId);

// After (Prisma)
const bookings = await prisma.booking.findMany({
  where: { userId: userId },
  include: { property: true, user: true }
});
```

**Authorization Pattern:**
```typescript
// ALWAYS verify ownership/permissions
async getBooking(bookingId: number, requestingUserId: number, userRole: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { property: { include: { host: true } } }
  });
  
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  
  const isOwner = booking.userId === requestingUserId;
  const isHost = booking.property.hostId === requestingUserId;
  const isAdmin = ['admin', 'super_admin'].includes(userRole);
  
  if (!isOwner && !isHost && !isAdmin) {
    throw new ForbiddenError('Access denied');
  }
  
  return booking;
}
```

**Deliverables:**
- All services converted to Prisma
- Authorization checks implemented
- Unit tests for each service
- Integration tests passing

**Verification:**
```bash
# Backend tests pass
cd bnb-backend
npm test
# Expected: All tests green

# Type check passes
npm run type-check
# Expected: 0 errors

# No Supabase imports in services
grep -r "from '@supabase/supabase-js'" src/services/
# Expected: No matches
```

---

### Phase 5: Web Client Migration

**Duration:** 4-5 days  
**Risk:** MEDIUM (user-facing changes)

**Tasks:**
- [ ] Remove `@supabase/ssr` and `@supabase/supabase-js`
- [ ] Update authentication hooks to use new auth API
- [ ] Create typed API client for backend
- [ ] Update all data fetching to use backend API
- [ ] Remove direct Supabase queries
- [ ] Update session management
- [ ] Update protected route guards
- [ ] Test all user flows (registration, login, booking, etc.)
- [ ] Verify no Supabase code remains

**Key Files to Update:**
- `src/lib/supabase/` (remove entire directory)
- `src/hooks/useUnifiedAuth.tsx` (rewrite for new auth)
- `middleware.ts` (update session validation)
- All page components making API calls

**New API Client Pattern:**
```typescript
// src/lib/api/client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // Send cookies
});

// Add auth interceptor
apiClient.interceptors.request.use((config) => {
  // Token will be in httpOnly cookie
  return config;
});

// Usage
import { apiClient } from '@/lib/api/client';

const bookings = await apiClient.get('/bookings');
```

**Deliverables:**
- All Supabase dependencies removed
- New API client implemented
- All pages updated
- Tests passing

**Verification:**
```bash
# No Supabase packages
grep "@supabase" package.json
# Expected: No matches

# No Supabase imports in src/
grep -r "from '@supabase" src/
# Expected: No matches

# Build succeeds
npm run build
# Expected: Success

# Tests pass
npm test
# Expected: All green
```

---

### Phase 6: Mobile Client Migration

**Duration:** 5-6 days  
**Risk:** HIGH (extensive direct DB access to remove)

**Tasks:**
- [ ] Remove `@supabase/supabase-js` from mobile
- [ ] Create typed API client for backend
- [ ] Replace all 31+ direct Supabase queries with API calls
- [ ] Update authentication flows
- [ ] Update session management (use ExpoSecureStore for tokens)
- [ ] Remove direct database writes
- [ ] Test all mobile screens
- [ ] Verify offline behavior
- [ ] Test on physical device if possible

**Direct DB Queries to Replace (31+):**

**Auth (10):**
1. `signInWithOtp` → `POST /auth/otp/request`
2. `verifyOtp` → `POST /auth/otp/verify`
3. `signInWithPassword` → `POST /auth/login`
4. `signUp` → `POST /auth/register`
5. `signInWithOAuth` → OAuth flow via backend
6. `resetPasswordForEmail` → `POST /auth/forgot-password`
7. `updateUser` → `PATCH /auth/password`
8. `signOut` → `POST /auth/logout`
9. `getUser` → `GET /auth/me`
10. `getSession` → Handled by token refresh

**Data Access (21+):**
- Rooms/listings → `GET /rooms`, `GET /rooms/:id`
- Bookings → `GET /bookings`, `POST /bookings`, `PATCH /bookings/:id`
- Saved rooms → `GET /saved-rooms`, `POST /saved-rooms`, `DELETE /saved-rooms/:id`
- Reviews → `GET /reviews`, `POST /reviews`
- Notifications → `GET /notifications`, `PATCH /notifications/:id`
- Messages → `GET /messages`, `POST /messages`
- Experiences → `GET /experiences`, `GET /experiences/:id`

**New API Client:**
```typescript
// bnb-mobile/src/lib/api.ts
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_BASE_URL,
});

// Add token interceptor
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add refresh interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try refresh
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      // ... refresh logic
    }
    return Promise.reject(error);
  }
);
```

**Deliverables:**
- Supabase removed from mobile
- API client implemented
- All screens updated
- Tests passing

**Verification:**
```bash
# No Supabase package
grep "@supabase" bnb-mobile/package.json
# Expected: No matches

# No Supabase imports
grep -r "from '@supabase" bnb-mobile/src/
# Expected: No matches

# Type check passes
cd bnb-mobile
npm run type-check
# Expected: Existing errors only (JSX issues), no new Supabase-related errors
```

---

### Phase 7: Data Migration (If Needed)

**Duration:** 3-5 days  
**Risk:** CRITICAL (data loss possible)

**Prerequisites:**
- Phases 2-6 complete and verified
- Staging environment tested
- Rollback procedures documented
- Backup taken

**Decision Point:** Does production Supabase database contain real user data?

**Option A: Fresh Start (No Migration)**
- Current data is test/development data only
- Simply start with clean Neon database
- Seed test data if needed
- **Risk:** Low

**Option B: Data Migration (Real Users Exist)**
- Export production data from Supabase
- Transform to match new schema
- Import to Neon with validation
- **Risk:** HIGH - requires careful planning

**If Migration Required:**

**Tasks:**
- [ ] Verify current Supabase data (row counts, latest records)
- [ ] Create export scripts
- [ ] Create transformation scripts
- [ ] Create import/validation scripts
- [ ] Test migration on copy of production data
- [ ] Document rollback procedure
- [ ] Schedule maintenance window
- [ ] Execute migration
- [ ] Verify all data migrated correctly
- [ ] Update DNS/routing to new infrastructure

**Export Strategy:**
```sql
-- Export critical tables
COPY users TO '/tmp/users.csv' CSV HEADER;
COPY bookings TO '/tmp/bookings.csv' CSV HEADER;
COPY rooms TO '/tmp/rooms.csv' CSV HEADER;
COPY payments TO '/tmp/payments.csv' CSV HEADER;
-- etc.
```

**Validation Queries:**
```sql
-- Row counts match
SELECT 'users' as table, COUNT(*) FROM users
UNION ALL
SELECT 'bookings', COUNT(*) FROM bookings
UNION ALL
SELECT 'rooms', COUNT(*) FROM rooms;

-- Critical relationships intact
SELECT COUNT(*) FROM bookings b
LEFT JOIN users u ON b.user_id = u.id
WHERE u.id IS NULL;
-- Expected: 0 (no orphaned bookings)

-- Financial data matches
SELECT SUM(amount) FROM payments WHERE status = 'paid';
-- Compare with Supabase
```

**Rollback Plan:**
1. Keep Supabase database read-only but intact
2. If critical issue found within 24h, revert DNS
3. Roll back application code to last Supabase-compatible version
4. Investigate issue
5. Fix and retry migration

---

### Phase 8: Payment Integration

**Duration:** 3-4 days  
**Risk:** HIGH (financial operations)

**Tasks:**
- [ ] Remove test mode flag
- [ ] Implement M-Pesa STK Push integration
- [ ] Implement callback signature verification
- [ ] Implement idempotency (transaction ID tracking)
- [ ] Implement amount verification (server-calculated vs received)
- [ ] Add payment reconciliation
- [ ] Test with M-Pesa sandbox
- [ ] Remove mobile timer-based fake success
- [ ] Implement proper payment status polling

**M-Pesa Callback Security:**
```typescript
import crypto from 'crypto';

export async function verifyMpesaCallback(req: Request): Promise<boolean> {
  const signature = req.headers['x-safaricom-signature'];
  if (!signature) return false;
  
  const payload = JSON.stringify(req.body);
  const secret = process.env.MPESA_CALLBACK_SECRET!;
  
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// In callback route
if (!await verifyMpesaCallback(req)) {
  logger.warn('Invalid M-Pesa signature', { ip: req.ip });
  return res.status(401).json({ error: 'Invalid signature' });
}
```

**Idempotency:**
```typescript
// Check if already processed
const existing = await prisma.payment.findUnique({
  where: { transactionId: req.body.TransactionID }
});

if (existing) {
  return res.status(200).json({ message: 'Already processed' });
}

// Process atomically
await prisma.$transaction([
  prisma.payment.create({
    data: {
      transactionId: req.body.TransactionID,
      amount: parseFloat(req.body.TransAmount),
      status: 'completed',
      // ...
    }
  }),
  prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'confirmed', paidAt: new Date() }
  })
]);
```

**Deliverables:**
- Real M-Pesa integration
- Callback verification working
- Idempotency implemented
- Tests with sandbox
- Mobile fake success removed

**Verification:**
```bash
# Test payment initiation
curl -X POST http://localhost:4000/api/v1/payments/initiate \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"bookingId":1,"amount":1000,"currency":"KES"}'
# Expected: M-Pesa STK Push initiated

# Test callback (with valid signature)
curl -X POST http://localhost:4000/api/v1/payments/callback \
  -H 'X-Safaricom-Signature: <valid_signature>' \
  -H 'Content-Type: application/json' \
  -d '{"TransactionID":"ABC123","TransAmount":"1000.00","ResultCode":"0"}'
# Expected: 200, payment processed

# Test duplicate callback
# (Same request again)
# Expected: 200, "Already processed"
```

---

### Phase 9: Testing & Verification

**Duration:** 3-4 days  
**Risk:** MEDIUM (quality assurance)

**Tasks:**
- [ ] Fix existing test failures
- [ ] Add backend integration tests
- [ ] Add API authorization tests
- [ ] Add E2E tests for critical flows
- [ ] Run accessibility audit
- [ ] Run security audit
- [ ] Test responsive layouts
- [ ] Update CI/CD to use Neon
- [ ] Verify no Supabase dependencies remain

**Test Categories:**

**1. Backend API Tests**
```bash
cd bnb-backend
npm test
# All unit + integration tests must pass
```

**2. Web Tests**
```bash
npm test
# All component + integration tests must pass
```

**3. E2E Tests (Critical Flows)**
- Guest: Register → Search → View listing → Book → Pay
- Host: Register → Create listing → Upload images → Publish
- Admin: Login → View users → View bookings → Moderate content

**4. Authorization Tests**
- [ ] Guest cannot access host routes
- [ ] Host cannot access admin routes
- [ ] User cannot view/modify other user's bookings
- [ ] User cannot view/modify other user's payments
- [ ] Unauthenticated requests rejected

**5. Database Constraint Tests**
- [ ] Unique constraints enforced
- [ ] Foreign keys enforced
- [ ] Check constraints enforced
- [ ] Booking overlap prevention works

**Security Verification:**
```bash
# No secrets in code
git grep -i "supabase.*key\|jwt.*secret\|mpesa.*key" -- "*.ts" "*.tsx" "*.js"
# Expected: No matches (except .example files)

# No Supabase packages
grep -r "@supabase" package.json bnb-backend/package.json bnb-mobile/package.json
# Expected: No matches

# No tracked .env files
git ls-files | grep "\.env$"
# Expected: Empty (no .env files tracked)
```

**Deliverables:**
- All tests passing
- Security verified
- Accessibility checked
- CI/CD updated

---

### Phase 10: Production Readiness

**Duration:** 2-3 days  
**Risk:** HIGH (go-live)

**Prerequisites:**
- All previous phases complete
- Staging environment fully tested
- Data migration tested (if applicable)
- Rollback plan documented
- Owner approval obtained

**Tasks:**
- [ ] Final staging verification
- [ ] Performance testing
- [ ] Load testing (if applicable)
- [ ] Security audit results reviewed
- [ ] Documentation updated
- [ ] Deployment runbook created
- [ ] Monitoring/alerting configured
- [ ] Emergency contacts documented
- [ ] Schedule maintenance window (if migrating data)
- [ ] Execute cutover
- [ ] Verify production functionality
- [ ] Monitor for issues
- [ ] Keep rollback option available for 48h

**Cutover Checklist:**
- [ ] Backup Supabase database
- [ ] Export data (if migrating)
- [ ] Import to Neon
- [ ] Verify row counts and relationships
- [ ] Deploy new application version
- [ ] Update environment variables
- [ ] Update DNS/routing (if needed)
- [ ] Smoke test critical flows
- [ ] Monitor error rates
- [ ] Verify payments working
- [ ] Verify bookings working

**Production Monitoring (First 48h):**
- Error rates
- Response times
- Database connection pool
- Authentication success/failure rates
- Payment success/failure rates
- User-reported issues

**Rollback Triggers:**
- Authentication completely broken
- Payment processing broken
- Data corruption detected
- Critical functionality unavailable
- Performance degradation >50%

---

## 5. Risk Mitigation

### High-Risk Areas

**1. Identity Migration**
- **Risk:** User accounts lost or duplicated
- **Mitigation:** 
  - Dry-run migration multiple times
  - Verify every user migrated
  - Test login with sample accounts
  - Keep Supabase read-only for 1 week

**2. Payment System**
- **Risk:** Payments fail or double-charge
- **Mitigation:**
  - Test extensively with sandbox
  - Implement idempotency strictly
  - Monitor first 100 real transactions closely
  - Have manual refund process ready

**3. Mobile App Updates**
- **Risk:** Old app versions break with new backend
- **Mitigation:**
  - Version API endpoints
  - Support backward compatibility temporarily
  - Force update prompt if critical
  - Staged rollout (beta testers first)

**4. Data Loss**
- **Risk:** Migration fails, data lost
- **Mitigation:**
  - Multiple backups before migration
  - Test restore process
  - Keep Supabase intact during migration
  - Verify every table/row migrated

---

## 6. Success Metrics

**Technical Metrics:**
- ✅ Zero Supabase dependencies in package.json (all stacks)
- ✅ Zero Supabase imports in src/ directories
- ✅ All tests passing (>95% coverage)
- ✅ Build succeeds for all stacks
- ✅ No secrets in tracked files
- ✅ API response times <500ms p95
- ✅ Database connection pool healthy

**Functional Metrics:**
- ✅ User registration works
- ✅ User login works
- ✅ Property search works
- ✅ Booking creation works
- ✅ Payment processing works
- ✅ Host listing creation works
- ✅ Admin panel functional

**Business Metrics:**
- ✅ Zero data loss
- ✅ Zero security incidents
- ✅ <1% increase in support tickets
- ✅ No payment failures (beyond normal rate)
- ✅ User-reported issues resolved within 24h

---

## 7. Rollback Procedures

### Immediate Rollback (< 4 hours)

**Trigger:** Critical failure detected

**Steps:**
1. Revert DNS/load balancer to Supabase infrastructure
2. Deploy last known good application version
3. Verify critical flows working
4. Post incident report
5. Schedule migration retry after fixes

**Time Required:** 15-30 minutes

---

### Planned Rollback (< 48 hours)

**Trigger:** Non-critical issues accumulating

**Steps:**
1. Announce maintenance window
2. Export any new data from Neon
3. Merge new data into Supabase
4. Revert application code
5. Test thoroughly
6. Resume normal operations
7. Schedule migration retry

**Time Required:** 2-4 hours

---

### Cannot Rollback (> 48 hours)

After 48 hours, Neon is considered production. Fix issues forward:
- Emergency patches
- Hotfixes
- Data reconciliation
- User communication

---

## 8. Communication Plan

**Stakeholders:**
- End users
- Development team
- Operations team
- Support team

**Pre-Migration:**
- Announce maintenance window (if data migration)
- Set expectations for downtime
- Provide status page URL

**During Migration:**
- Real-time status updates
- Progress milestones
- Estimated completion time

**Post-Migration:**
- Success announcement
- Known issues (if any)
- Support contact info
- Feedback channel

---

## 9. Current Status

**Phase 1A: Planning** ✅ COMPLETE
- [x] Migration plan created
- [x] Current state documented
- [ ] Schema reconciliation pending
- [ ] Credential audit pending

**Next Steps:**
1. Complete credential audit (Phase 1B)
2. Clean tracked .env files
3. Introspect Supabase database
4. Generate Prisma schema
5. Begin Phase 2 (Neon foundation)

---

**Document Version:** 1.0  
**Last Updated:** 2026-10-31  
**Next Review:** After Phase 1 complete
