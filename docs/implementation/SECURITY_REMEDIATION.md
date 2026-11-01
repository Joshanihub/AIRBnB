# HEARTH — Security Remediation Plan

**Project:** HEARTH  
**Priority:** 🔴 CRITICAL - Must Complete Before Implementation  
**Status:** PENDING APPROVAL  
**Date:** 2026-10-31

---

## Executive Summary

Critical security issues identified in Phase 0 baseline audit require immediate remediation before proceeding with implementation phases. Primary concern: tracked environment files containing sensitive credentials potentially exposed in Git history.

**Risk Level:** HIGH  
**Impact:** Database access, authentication bypass, payment fraud, API abuse  
**Urgency:** Must resolve before adding new credentials or proceeding with Neon migration

---

## 1. Tracked Environment Files (CRITICAL)

### Issue

**Files Tracked in Git:**
- `bnb-backend/.env` (54 variables)
- `bnb-mobile/.env` (86 variables)

**Evidence:**
```bash
git ls-files | grep "\.env$"
# Returns:
# bnb-backend/.env
# bnb-mobile/.env
```

**Git History Check Needed:**
```bash
git log --all --oneline -- bnb-backend/.env bnb-mobile/.env
```

### Potentially Exposed Credentials

**Critical Categories (Names Only - No Values):**

**Database & Infrastructure:**
- SUPABASE_SERVICE_ROLE_KEY (full database admin access)
- SUPABASE_ANON_KEY (public client key)
- DATABASE_URL (Postgres connection string with password)
- DIRECT_URL (direct Postgres connection)

**Authentication:**
- JWT_SECRET (session signing)
- REFRESH_SECRET (refresh token signing)

**Payment (M-Pesa):**
- MPESA_CONSUMER_KEY
- MPESA_CONSUMER_SECRET
- MPESA_PASSKEY

**External Services:**
- SENDGRID_API_KEY (email)
- CLOUDINARY_API_SECRET (media storage)
- AFRICASTALKING_API_KEY (SMS)
- TWILIO_AUTH_TOKEN (SMS backup)
- ANTHROPIC_API_KEY (AI)
- OPENAI_API_KEY (AI)
- SENTRY_DSN (error tracking)

**OAuth:**
- GOOGLE_CLIENT_SECRET

**Admin Access:**
- GATEKEEPER_SECRET_KEY
- SUPABASE_TEST_USER_PASSWORD

### Remediation Steps

#### Step 1: Immediate Assessment
```bash
# DO NOT RUN - This would print secrets
# git log -p -- bnb-backend/.env | grep "SECRET\|KEY\|PASSWORD"

# Safe alternative - count commits
git rev-list --count HEAD -- bnb-backend/.env
git rev-list --count HEAD -- bnb-mobile/.env
```

**Required Actions:**
1. [ ] Count commits affecting each .env file
2. [ ] Identify date of first commit
3. [ ] Determine if any values are currently live/active
4. [ ] Assess which services might have been accessed

#### Step 2: Credential Rotation Priority Matrix

| Service | Rotation Priority | Reason | Owner Action Required |
|---|---|---|---|
| SUPABASE_SERVICE_ROLE_KEY | 🔴 IMMEDIATE | Full DB admin access | Regenerate in Supabase dashboard |
| DATABASE_URL | 🔴 IMMEDIATE | Database password | Rotate Postgres user password |
| JWT_SECRET | 🔴 IMMEDIATE | Session forging | Generate new 32+ byte secret |
| REFRESH_SECRET | 🔴 IMMEDIATE | Token theft | Generate new 32+ byte secret |
| MPESA_* | 🔴 IMMEDIATE | Financial fraud | Contact Safaricom, rotate credentials |
| CLOUDINARY_API_SECRET | 🟠 HIGH | Media upload abuse | Regenerate in Cloudinary dashboard |
| SENDGRID_API_KEY | 🟠 HIGH | Email spoofing | Regenerate in SendGrid dashboard |
| AFRICASTALKING_API_KEY | 🟠 HIGH | SMS spam/fraud | Regenerate in Africa's Talking |
| GOOGLE_CLIENT_SECRET | 🟠 HIGH | OAuth hijacking | Regenerate in Google Cloud Console |
| ANTHROPIC_API_KEY | 🟡 MEDIUM | API abuse/costs | Regenerate in Anthropic console |
| OPENAI_API_KEY | 🟡 MEDIUM | API abuse/costs | Regenerate in OpenAI dashboard |
| SENTRY_DSN | 🟢 LOW | Error log access | Regenerate if concerned |

#### Step 3: Rotation Procedure (Per Service)

**Template:**
1. Access provider dashboard
2. Generate new credential
3. Test new credential in development
4. Update deployment secrets (Railway, Vercel, etc.)
5. Update local .env.example with placeholder
6. **DO NOT commit new credential**
7. Verify application functionality
8. Revoke old credential
9. Document rotation date

#### Step 4: Remove from Git Tracking

```bash
# Remove from tracking (DO NOT delete files)
git rm --cached bnb-backend/.env
git rm --cached bnb-mobile/.env

# Update .gitignore
echo "" >> .gitignore
echo "# Environment files (added 2026-10-31)" >> .gitignore
echo "bnb-backend/.env" >> .gitignore
echo "bnb-backend/.env.local" >> .gitignore
echo "bnb-backend/.env.*.local" >> .gitignore
echo "bnb-mobile/.env" >> .gitignore
echo "bnb-mobile/.env.local" >> .gitignore
echo "bnb-mobile/.env.*.local" >> .gitignore

# Commit removal
git add .gitignore
git commit -m "security: remove tracked .env files and update .gitignore

- Remove bnb-backend/.env from Git tracking
- Remove bnb-mobile/.env from Git tracking
- Update .gitignore to prevent future commits
- Local .env files preserved for development
- All credentials require rotation (see SECURITY_REMEDIATION.md)"
```

#### Step 5: Git History Remediation

**Options:**

**Option A: Inform & Rotate (Recommended)**
- Document the exposure
- Rotate all affected credentials
- Add commit noting the issue
- Move forward with clean state
- **Pros:** Simple, no history rewrite
- **Cons:** Old credentials remain in history

**Option B: BFG Repo-Cleaner**
```bash
# WARNING: Rewrites history, requires force push
# Download BFG: https://rtyley.github.io/bfg-repo-cleaner/

# Clean .env files from history
java -jar bfg.jar --delete-files .env

# Clean credentials
git reflog expire --expire=now --all
git gc --prune=now --aggressive

# Force push (DANGEROUS)
git push --force --all
```
- **Pros:** Removes credentials from history
- **Cons:** Breaks all clones, requires coordination, risky

**Recommendation:** Option A unless repository is private and has limited distribution

### GitHub Actions Secrets

**Issue:** Hard-coded credentials in CI workflows

**Files to Audit:**
```bash
grep -r "password\|secret\|key" .github/workflows/ | grep -v "secrets\."
```

**Required Actions:**
1. [ ] Identify hard-coded values in workflows
2. [ ] Move to GitHub repository secrets
3. [ ] Use `${{ secrets.NAME }}` syntax
4. [ ] Create staging-specific test credentials (isolated from production)

---

## 2. Payment System Security (CRITICAL)

### Current Implementation Issues

**File:** `bnb-backend/src/services/payments.service.ts`

**Issues:**
1. ❌ Test mode flag (`isTestMode = true`)
2. ❌ Mock payment responses
3. ❌ Public callback endpoint with no authenticity verification
4. ❌ Status accepted from client-supplied request body
5. ❌ Mobile timer-based fake success

**Risk:** Payment fraud, unauthorized booking confirmation, financial loss

### Required Security Controls

**1. M-Pesa Callback Verification**
```typescript
// REQUIRED: Validate M-Pesa signature
import crypto from 'crypto';

function verifyMpesaCallback(req: Request): boolean {
  const signature = req.headers['x-mpesa-signature'];
  const payload = JSON.stringify(req.body);
  
  // Compute HMAC-SHA256 with M-Pesa callback secret
  const expectedSignature = crypto
    .createHmac('sha256', process.env.MPESA_CALLBACK_SECRET!)
    .update(payload)
    .digest('base64');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// In callback handler:
if (!verifyMpesaCallback(req)) {
  logger.warn('Invalid M-Pesa callback signature', { ip: req.ip });
  return res.status(401).json({ error: 'Invalid signature' });
}
```

**2. Idempotency**
```typescript
// Store transaction IDs to prevent duplicate processing
const transactionId = req.body.TransactionID;

const existing = await db.payment.findUnique({
  where: { transactionId }
});

if (existing) {
  // Already processed
  return res.status(200).json({ message: 'Already processed' });
}

// Process payment atomically
await db.$transaction(async (tx) => {
  await tx.payment.create({
    data: { transactionId, /* ... */ }
  });
  await tx.booking.update({
    where: { id: bookingId },
    data: { status: 'CONFIRMED' }
  });
});
```

**3. Amount Verification**
```typescript
// NEVER trust client-supplied amount
const booking = await db.booking.findUnique({
  where: { id: bookingId },
  include: { property: true }
});

const expectedAmount = calculateBookingTotal(booking);
const receivedAmount = parseFloat(req.body.TransAmount);

if (Math.abs(expectedAmount - receivedAmount) > 0.01) {
  logger.error('Payment amount mismatch', {
    bookingId,
    expected: expectedAmount,
    received: receivedAmount
  });
  return res.status(400).json({ error: 'Amount mismatch' });
}
```

**4. Remove Mobile Simulation**
```typescript
// DELETE: Timer-based fake success
// Replace with real backend status polling
const checkPaymentStatus = async (paymentId: string) => {
  const response = await api.get(`/payments/${paymentId}/status`);
  return response.data.status;
};

// Poll every 2 seconds, timeout after 5 minutes
```

---

## 3. Direct Database Access (CRITICAL)

### Issue

Mobile app performs direct Supabase queries bypassing backend authorization:
- 31+ direct database operations
- No server-side validation
- No ownership checks
- No audit logging

**File:** `bnb-mobile/src/services/api.js`

### Risk Scenarios

**1. Booking Manipulation**
```javascript
// Mobile can directly update ANY booking
await supabase
  .from('Booking')
  .update({ status: 'cancelled', refund_amount: 999999 })
  .eq('id', someoneElsesBookingId); // No ownership check!
```

**2. Payment Spoofing**
```javascript
// Mobile can mark any payment as successful
await supabase
  .from('Payment')
  .update({ status: 'paid' })
  .eq('booking_id', bookingId);
```

**3. Unauthorized Data Access**
```javascript
// Mobile can read other users' messages, bookings, notifications
await supabase
  .from('Message')
  .select('*')
  .eq('conversation_id', anyConversationId);
```

### Remediation

**Phase 1: Audit RLS Policies**
```sql
-- Check existing RLS
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Verify RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN (
  'bookings', 'payments', 'messages', 'notifications', 'reviews'
);
```

**Required:** RLS enabled on ALL tables with proper policies

**Phase 2: Remove Direct Access**
- Route all mobile operations through Express API
- Implement ownership checks in backend
- Validate all mutations server-side
- Add audit logging for sensitive operations

**Phase 3: Migration Verification**
```typescript
// Test: Attempt unauthorized access
const otherUsersBooking = await api.get(`/bookings/${someoneElsesId}`);
expect(otherUsersBooking.status).toBe(403);

// Test: Attempt to modify other user's data
const result = await api.patch(`/bookings/${someoneElsesId}`, {
  status: 'cancelled'
});
expect(result.status).toBe(403);
```

---

## 4. Session Management (HIGH)

### Current Issues

**Mixed Approaches:**
- Web: Supabase SSR cookies
- Mobile: Supabase + ExpoSecureStore
- Backend: JWT validation via Supabase Admin
- Some routes: Custom JWT

**Problems:**
- No unified session revocation
- Multiple token formats
- Inconsistent expiry handling
- Session fixation risks

### Required Controls

**1. Unified Session Store**
```typescript
// Centralized session management
interface Session {
  id: string;
  userId: number;
  tokenHash: string; // SHA-256 of session token
  createdAt: Date;
  expiresAt: Date;
  lastActivityAt: Date;
  ipAddress: string;
  userAgent: string;
  revoked: boolean;
}

// On every request:
const sessionToken = extractToken(req);
const sessionHash = sha256(sessionToken);

const session = await db.session.findUnique({
  where: { tokenHash: sessionHash },
  include: { user: true }
});

if (!session || session.revoked || session.expiresAt < new Date()) {
  return res.status(401).json({ error: 'Invalid session' });
}

// Update activity
await db.session.update({
  where: { id: session.id },
  data: { lastActivityAt: new Date() }
});
```

**2. Secure Token Generation**
```typescript
import crypto from 'crypto';

function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
```

**3. Session Revocation**
```typescript
// Logout
await db.session.update({
  where: { id: sessionId },
  data: { revoked: true }
});

// Logout all devices
await db.session.updateMany({
  where: { userId, revoked: false },
  data: { revoked: true }
});

// After password change
await db.session.updateMany({
  where: {
    userId,
    id: { not: currentSessionId }, // Keep current session
    revoked: false
  },
  data: { revoked: true }
});
```

---

## 5. Input Validation (HIGH)

### Mass Assignment Risk

**Issue:** API accepts arbitrary fields in request body

**Example Attack:**
```typescript
// POST /api/users/:id
{
  "name": "Alice",
  "role": "SUPER_ADMIN", // Privilege escalation!
  "email_verified": true  // Bypass verification!
}
```

### Required Controls

**1. Field Whitelisting**
```typescript
// Define allowed fields per endpoint and role
const userUpdateFields = {
  self: ['name', 'bio', 'avatar_url', 'phone'],
  admin: ['name', 'bio', 'is_active', 'account_status'],
  owner: ['name', 'bio', 'role', 'is_active', 'account_status']
};

// Filter request body
const allowedFields = userUpdateFields[req.user.role === 'owner' ? 'owner' : 
                                       req.user.role === 'admin' ? 'admin' : 'self'];

const updateData = Object.keys(req.body)
  .filter(key => allowedFields.includes(key))
  .reduce((obj, key) => ({ ...obj, [key]: req.body[key] }), {});

await db.user.update({
  where: { id: userId },
  data: updateData
});
```

**2. Schema Validation (Zod)**
```typescript
import { z } from 'zod';

const userUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  avatar_url: z.string().url().optional(),
  phone: z.string().regex(/^\+\d{10,15}$/).optional()
}).strict(); // Reject unknown fields

// In route handler:
const parsed = userUpdateSchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ 
    error: 'Validation failed',
    details: parsed.error.flatten()
  });
}

const updateData = parsed.data;
```

**3. Ownership Checks**
```typescript
// ALWAYS verify ownership before mutation
const booking = await db.booking.findUnique({
  where: { id: bookingId }
});

if (!booking) {
  return res.status(404).json({ error: 'Booking not found' });
}

// Check ownership
const isOwner = booking.userId === req.user.id;
const isHost = booking.property.hostId === req.user.id;
const isAdmin = ['admin', 'owner'].includes(req.user.role);

if (!isOwner && !isHost && !isAdmin) {
  return res.status(403).json({ error: 'Access denied' });
}

// Proceed with operation
```

---

## 6. Dependency Vulnerabilities (MEDIUM)

### Current State

- Web: 72 vulnerabilities (1 low, 41 moderate, 26 high, 4 critical)
- Backend: 64 vulnerabilities (5 low, 35 moderate, 22 high, 2 critical)
- Mobile: Unknown (installation timed out)

### Remediation

```bash
# Audit all packages
cd bnb-backend && npm audit
cd ../bnb-mobile && npm audit
cd .. && npm audit

# Attempt automatic fixes
npm audit fix

# Review breaking changes for major updates
npm audit fix --force

# Check for deprecated packages
npm ls deprecated
```

**Critical Packages to Update:**
- `glob` (multiple deprecation warnings in mobile)
- Review all HIGH and CRITICAL severity issues
- Test thoroughly after updates

---

## 7. CI/CD Security (MEDIUM)

### Issues

1. Hard-coded credentials in workflows
2. Secrets possibly in plain text
3. No vulnerability scanning
4. No secret scanning

### Required Actions

**1. Move to GitHub Secrets**
```yaml
# Before (INSECURE):
env:
  DATABASE_URL: "postgresql://user:pass@host/db"

# After (SECURE):
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

**2. Add Security Scanning**
```yaml
# .github/workflows/security.yml
name: Security Audit

on: [push, pull_request]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Run npm audit
        run: |
          npm audit --audit-level=moderate
          cd bnb-backend && npm audit --audit-level=moderate
          cd ../bnb-mobile && npm audit --audit-level=moderate
      
      - name: Run Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

**3. Secret Scanning**
```yaml
- name: TruffleHog Secret Scan
  uses: trufflesecurity/trufflehog@main
  with:
    path: ./
    base: main
    head: HEAD
```

---

## 8. Implementation Checklist

### Phase 1: Immediate (This Week)

- [ ] **Credential Rotation**
  - [ ] Assess Git history exposure
  - [ ] Prioritize credential rotation (SUPABASE_SERVICE_ROLE_KEY first)
  - [ ] Generate new secrets using cryptographically secure methods
  - [ ] Test new credentials in development
  - [ ] Update deployment environments
  - [ ] Revoke old credentials
  - [ ] Document rotation dates

- [ ] **Remove from Git**
  - [ ] `git rm --cached bnb-backend/.env bnb-mobile/.env`
  - [ ] Update .gitignore
  - [ ] Commit removal
  - [ ] Verify files not tracked: `git ls-files | grep \.env$`

- [ ] **Update CI/CD**
  - [ ] Move hard-coded values to GitHub secrets
  - [ ] Update workflow files
  - [ ] Test CI with new secrets
  - [ ] Remove old secrets from GitHub

### Phase 2: Short Term (Next 2 Weeks)

- [ ] **Payment Security**
  - [ ] Implement M-Pesa callback signature verification
  - [ ] Add idempotency checks
  - [ ] Remove test mode flag
  - [ ] Add amount verification
  - [ ] Remove mobile timer simulation
  - [ ] Test with M-Pesa sandbox

- [ ] **Session Management**
  - [ ] Design unified session system
  - [ ] Implement session store
  - [ ] Add session revocation
  - [ ] Migrate web and mobile to new system
  - [ ] Add session monitoring

- [ ] **Input Validation**
  - [ ] Audit all API endpoints
  - [ ] Add Zod schemas
  - [ ] Implement field whitelisting
  - [ ] Add ownership checks
  - [ ] Test privilege escalation scenarios

### Phase 3: Medium Term (Next Month)

- [ ] **Direct Database Access**
  - [ ] Audit RLS policies
  - [ ] Enable RLS on all tables
  - [ ] Create Express API endpoints for mobile
  - [ ] Migrate mobile app to API
  - [ ] Remove Supabase client from mobile
  - [ ] Verify authorization works

- [ ] **Dependency Updates**
  - [ ] Run `npm audit fix`
  - [ ] Update critical vulnerabilities
  - [ ] Test after updates
  - [ ] Document breaking changes

- [ ] **Security Testing**
  - [ ] Add security test suite
  - [ ] Test common vulnerabilities (OWASP Top 10)
  - [ ] Penetration testing (if budget allows)
  - [ ] Third-party security audit (recommended)

---

## 9. Verification Criteria

### Security Gate Requirements

Before proceeding to Phase 2 (Authentication Unification):

- [ ] All HIGH/CRITICAL credentials rotated and verified
- [ ] No .env files tracked in Git
- [ ] Git history assessed (rotation complete or BFG clean complete)
- [ ] CI/CD uses secrets manager
- [ ] Payment callback has signature verification
- [ ] Mobile app routes through API (no direct DB access)
- [ ] RLS enabled on sensitive tables
- [ ] Input validation on all mutation endpoints
- [ ] Session management unified
- [ ] Security tests added and passing

### Verification Commands

```bash
# Verify .env not tracked
git ls-files | grep -E "\.env$" | wc -l
# Expected: 0

# Verify .gitignore updated
grep "bnb-backend/.env" .gitignore
grep "bnb-mobile/.env" .gitignore
# Expected: Both present

# Verify no hard-coded secrets in code
git grep -i "supabase_service_role_key\|jwt_secret\|mpesa.*key" -- "*.ts" "*.tsx" "*.js"
# Expected: No matches (only in .example files)

# Verify RLS enabled
psql $DATABASE_URL -c "SELECT tablename FROM pg_tables WHERE schemaname='public' AND rowsecurity=false;"
# Expected: Empty (or only non-sensitive tables)
```

---

## 10. Owner Actions Required

**Critical Decisions Needed:**

1. **Credential Rotation Priority**
   - Which services are live/active?
   - Which credentials are highest priority?
   - Preferred rotation schedule?

2. **Git History Remediation**
   - Option A: Inform & rotate (simple)
   - Option B: BFG cleanup (complex, requires coordination)
   - Decision?

3. **M-Pesa Integration**
   - Are current M-Pesa credentials live or test?
   - Approved to implement real integration?
   - Sandbox vs production environment?

4. **Security Audit**
   - Budget for third-party security audit?
   - Timing preference?

**Immediate Next Steps:**

1. Review this remediation plan
2. Approve credential rotation approach
3. Provide list of live/active services
4. Authorize Phase 1 security work
5. Confirm database architecture decision (affects session design)

---

**Document Status:** COMPLETE - AWAITING APPROVAL  
**Priority:** 🔴 CRITICAL  
**Next Review:** After owner approval and Phase 1 completion
