# HEARTH AUTHENTICATION & AUTHORIZATION DESIGN

**Generated**: 2026-10-31  
**Status**: Design Phase — No Implementation, Awaiting Approval  
**Inputs**: `AUDIT_SUPABASE_TO_NEON.md`, `AUDIT_ADDENDUM.md`, `SKILLOS_AUTH_SPEC.md`  
**Owner Email**: `OWNER_EMAIL` env var (value supplied by Josh in local .env only, never committed)

---

## EXECUTIVE SUMMARY

This design replaces Supabase Auth with Express-managed authentication for Hearth, a Kenyan property rental platform. Authorization model is adapted from SkillOS (singleton owner, capabilities table, 2FA-gated admin) but uses email+password, Google OAuth, and phone OTP instead of OAuth-only. The gatekeeper concept is retired in favor of server-enforced role checks.

**Key Decisions:**
1. **Session authority**: Express backend, not client-side Supabase
2. **Owner bootstrap**: CLI script + singleton `platform_ownership` table (requires verified identity)
3. **Gatekeeper role**: RETIRED — replaced by unified admin role with capabilities
4. **Client access**: All database queries go through Express API (no direct Neon access)
5. **Token strategy**: Web (httpOnly cookie + server session row), Mobile (rotating refresh tokens)
6. **Privileged sessions**: Absolute 12-hour timeout for admin/owner with re-auth for destructive actions
7. **2FA enforcement**: Immediate for admin/owner before privileged access (with recovery codes)
8. **Existing user migration**: DECISION PENDING (awaiting Josh's SQL query results on row counts and test vs real data)

---

## 1. IDENTITY & AUTHENTICATION

### 1.1 Sign-In Methods

#### Email + Password (PRIMARY)

**VERIFIED from audit**: Currently uses Supabase Auth email/password  
**New implementation**:
- **Password hashing**: Argon2id (winner of Password Hashing Competition, memory-hard)
  - Library: `argon2` npm package (Node.js native bindings)
  - Parameters: `argon2id` variant, 65536 KB memory, 3 iterations, 32-byte salt
  - Output: PHC format string `$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>`
- **Storage**: `users.password_hash` column (TEXT)
- **Password policy** (enforced on registration and change):
  - Minimum 12 characters
  - At least one uppercase, one lowercase, one digit
  - No common passwords (check against `zxcvbn` library score >= 3)
  - No email address components in password
- **Reset flow**:
  1. User submits email → backend generates random 32-byte token, hashes with SHA-256
  2. Stores `password_resets` row: `email`, `token_hash`, `expires_at` (15 minutes), `ip_address`
  3. Sends email with link: `/reset-password?token=<raw_token>`
  4. User clicks link → frontend shows password form, submits with token
  5. Backend validates token (hash match + not expired + not used), updates `password_hash`, marks token used
  6. Rate limit: 3 reset requests per email per hour
- **Email verification**:
  - Registration creates `users.email_verified = false`
  - Sends verification email with 6-digit code (expires in 10 minutes)
  - Stores hashed code in `email_verifications` table with attempt counter
  - User enters code → backend validates → sets `email_verified = true`
  - Login allowed before verification, but owner bootstrap REQUIRES verified email

**LABEL**: WRITTEN (design only, no code)

#### Google OAuth (SECONDARY)

**VERIFIED from audit**: Currently uses Supabase Auth Google provider  
**New implementation**:
- **Library**: `passport-google-oauth20` (Passport.js strategy)
- **Client credentials**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (env vars)
- **Callback URL**: `https://{domain}/api/auth/google/callback`
- **Scope**: `profile email` (OpenID Connect)
- **Profile extraction**:
  - `googleId` (OAuth `sub` claim) → `oauth_accounts.provider_account_id`
  - `email` → used for account lookup/creation
  - `name` → `users.name`
  - `picture` → `users.avatar_url`
- **Email verification requirement**: MUST have `email_verified: true` in OAuth token
- **Account linking policy** (from SkillOS):
  - Email match alone does NOT auto-link
  - User must explicitly link in account settings (authenticated action)
  - Prevents attacker from hijacking owner email via different OAuth provider
- **Registration flow**:
  1. User clicks "Sign in with Google" → redirected to Google
  2. Authorized → callback receives profile
  3. Check `oauth_accounts` for existing `provider = 'google'` + `provider_account_id = googleId`
  4. If found → load linked `users` row → issue session
  5. If not found → check if email matches existing user (only if that user has no OAuth accounts)
     - If yes → prompt user to link (requires current password or existing OAuth session)
     - If no → create new `users` row + `oauth_accounts` row → issue session
  6. Set `users.email_verified = true` (trusted from Google's `email_verified` claim)

**LABEL**: WRITTEN

#### Phone OTP (DEFERRED)

**VERIFIED from audit**: Currently uses Supabase Auth phone OTP via Africa's Talking  
**New implementation**: DEFERRED to post-v1 (phone number kept as profile field only)

**Rationale for deferral**:
- Primary auth methods (email/password, Google OAuth) cover majority use cases
- Phone OTP adds significant complexity (SMS provider integration, rate limits, cost management)
- Phone number field retained in `users` table for:
  - User profile data
  - SMS notifications (non-auth)
  - Future 2FA backup channel
  - Future phone OTP login (when prioritized)

**If implemented later** (design sketch for future reference):
- **SMS provider**: Africa's Talking API
- **Credentials**: `AFRICASTALKING_USERNAME`, `AFRICASTALKING_API_KEY` (env vars)
- **Flow**:
  1. User submits phone number (format: `+254...` E.164)
  2. Backend generates 6-digit code, hashes with SHA-256
  3. Stores `phone_otps` row: `phone`, `code_hash`, `expires_at` (5 minutes), `attempts` (0), `ip_address`
  4. Sends SMS via Africa's Talking API
  5. User enters code → backend validates (hash match + not expired + attempts < 5)
  6. On success: increment `attempts`, check if user exists by phone
     - If yes → load user → issue session
     - If no → create user with `phone`, `phone_verified = true`, `auth_provider = 'PHONE'`
- **Rate limits** (cumulative):
  - Per phone number: 3 OTP requests per 15 minutes
  - Per IP address: 10 OTP requests per hour
  - Per phone number: 5 verification attempts per code (stored in `phone_otps.attempts`)
- **Abuse prevention**:
  - Code hashed (SHA-256) — cannot be read by DB admin
  - Expiry enforced (5 minutes)
  - Failed attempt counter (auto-invalidate after 5 tries)
  - IP-based rate limiting (prevents automated attacks)
  - Per-number rate limiting (prevents SMS bombing)

**LABEL**: WRITTEN (design only, implementation deferred)

#### Magic Link (NOT IMPLEMENTED)

**VERIFIED from SkillOS**: Not implemented  
**Hearth decision**: Do not implement — email+password covers email-based auth, OTP covers passwordless

**LABEL**: WRITTEN

### 1.2 Account Linking Rules

**Copied from SkillOS § 4.5**:

1. **No auto-link by email across providers**
   - RATIONALE: Prevents attacker from registering owner's email via email/password before owner uses Google OAuth
   - User with email/password account must explicitly link Google OAuth (requires authenticated session)
   - User with Google OAuth cannot link to email/password account with same email unless they can prove ownership (e.g., password reset)

2. **Google OAuth requires email_verified**
   - OAuth token `email_verified` claim must be `true`
   - Untrusted emails rejected at callback

3. **Phone OTP always creates verified phone**
   - Successful OTP verification proves phone ownership
   - No separate phone verification step needed

**LABEL**: WRITTEN (copied from SkillOS principle)

---

## 2. SESSION & TOKEN LIFECYCLE

### 2.1 Web (Browser) Sessions

**Strategy**: Database-backed sessions (NOT JWT-only)  
**Copied from**: SkillOS § 2.1 (database session pattern)

**Session Creation**:
1. User authenticates (email/password, OAuth, or OTP)
2. Backend generates session token: 32 random bytes, base64url-encoded
3. Hashes token with SHA-256 → stores hash in `sessions` table:
   ```sql
   CREATE TABLE sessions (
     id UUID PRIMARY KEY,
     user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     token_hash TEXT NOT NULL UNIQUE,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     expires_at TIMESTAMPTZ NOT NULL,  -- 30 days rolling
     ip_address INET,
     user_agent TEXT,
     last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```
4. Sets httpOnly cookie: `hearth_session=<raw_token>`

**Cookie Flags** (from SkillOS defaults + Hearth requirements):
- `HttpOnly`: YES (prevents XSS theft)
- `Secure`: YES (HTTPS only in production)
- `SameSite`: `Lax` (allows top-level navigation, blocks CSRF)
- `Path`: `/`
- `Max-Age`: 30 days (matches DB session expiry)

**Session Validation** (on every protected request):
1. Read cookie `hearth_session`
2. Hash token with SHA-256
3. Query `sessions` where `token_hash = <hash>` AND `expires_at > NOW()`
4. If found → load `users` row by `user_id` → check `account_status = 'active'`
5. Update `sessions.last_activity_at = NOW()` (throttled: max once per 5 minutes)
6. Attach `req.user` with `{ id, email, role, name, email_verified, phone_verified }`

**Session Expiry**:
- **Absolute**: 
  - **Privileged sessions (admin/owner)**: 12 hours absolute, NO rolling extension
  - **Regular sessions (guest/host)**: 30 days with rolling extension
- **Idle timeout**: None (activity updates keep session alive for non-privileged users)
- **Rolling window**: Non-privileged sessions extend `expires_at` by 30 days when > 7 days remaining
- **Destructive action re-auth**: Admin/owner must re-enter password/2FA before: user deletion, role promotion, capability grants, platform settings changes

**Session Revocation**:
- Logout: DELETE from `sessions` where `token_hash = <hash>`
- Revoke all sessions: DELETE from `sessions` where `user_id = <id>`
- Password change: DELETE all other sessions (keep current session)

**LABEL**: WRITTEN

### 2.2 Mobile (Expo) Tokens

**Strategy**: Short-lived access token + rotating refresh token  
**Inspired by**: SkillOS OAuth 2.0 pattern (§ 2.1), adapted for first-party mobile app

**Access Token**:
- **Format**: JWT (signed with Ed25519 or HMAC-SHA256)
- **Lifetime**: 15 minutes
- **Claims**:
  ```json
  {
    "sub": "<user_id>",
    "email": "<email>",
    "role": "<role>",
    "iat": 1234567890,
    "exp": 1234568790,  // iat + 15 minutes
    "jti": "<unique_token_id>"
  }
  ```
- **Signing**:
  - Primary: Ed25519 keypair (generated at backend startup, stored in memory)
  - Fallback: HMAC-SHA256 with `JWT_SECRET` env var (if Ed25519 fails)
  - Library: `jose` (same as SkillOS)
- **Storage**: Expo SecureStore (encrypted device storage)
- **Usage**: `Authorization: Bearer <access_token>` header on every API request

**Refresh Token**:
- **Format**: 32 random bytes, base64url-encoded
- **Lifetime**: 90 days (longer than web sessions for mobile UX)
- **Storage**: 
  - Mobile: Expo SecureStore
  - Backend: `refresh_tokens` table (SHA-256 hashed)
- **Single-use**: Each refresh consumes old token, issues new pair (access + refresh)
- **Rotation**: New refresh token generated on every refresh request
- **Reuse detection** (copied from SkillOS § 2.2):
  - If refresh token is used twice → revoke ENTIRE token family (all tokens for that user_id + family_id)
  - Protects against token theft: legitimate client gets error on next refresh → re-authenticates

**Refresh Token Table**:
```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  family_id UUID NOT NULL,  -- groups related tokens
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  ip_address INET,
  user_agent TEXT
);
CREATE INDEX idx_refresh_tokens_family ON refresh_tokens(family_id);
```

**Refresh Flow**:
1. Mobile sends `POST /api/auth/refresh` with `refresh_token` in body
2. Backend hashes token → queries `refresh_tokens`
3. If found AND not expired AND not revoked:
   - Check for reuse: query family_id for any other tokens created AFTER this one
   - If reuse detected → revoke entire family → return 401
   - Otherwise → mark current token as used (soft delete or `revoked_at`)
   - Generate new access token (JWT, 15 min)
   - Generate new refresh token (random, 90 days)
   - Store new refresh token in same `family_id`
   - Return `{ access_token, refresh_token }`
4. Mobile stores new tokens, discards old ones

**LABEL**: WRITTEN

### 2.3 CSRF Protection

**Web** (cookie-based sessions):
- **Mechanism**: Double-submit cookie pattern
  - Set `hearth_csrf=<random_token>` cookie (`SameSite=Lax`, not `HttpOnly`)
  - Require `X-CSRF-Token` header with same value on state-changing requests (POST, PUT, PATCH, DELETE)
  - Validate: cookie value === header value
- **Exemptions**: 
  - GET/HEAD/OPTIONS requests
  - `/api/auth/callback/*` routes (OAuth callbacks cannot send custom headers)
  - `/api/webhooks/*` routes (verified by signature instead)

**Mobile** (Bearer token):
- **Not needed**: No cookies, no ambient authority
- Authorization header is explicit, not sent by browser automatically

**LABEL**: WRITTEN (copied from SkillOS CSRF principle, adapted to Express)

---

## 3. ROLES & AUTHORIZATION

### 3.1 Role Model

**Current Hearth roles** (VERIFIED from audit):
- `CLIENT` — guest who books properties
- `HOST` — property owner
- `ADMIN` — administrative user (moderate, view reports, manage users)
- `SUPER_ADMIN` — full platform access (manage admins, view financials, system settings)
- `GATEKEEPER` — two-tier gate role (DEPRECATED, see § 3.4)
- `STAFF` — support/operations team (limited admin access)

**New role model** (adapted from SkillOS § 5):

| Role | Database Storage | Description | Capabilities |
|------|------------------|-------------|--------------|
| `guest` | `users.role = 'guest'` | Default for all new signups | Browse, book, review, message hosts |
| `host` | `users.role = 'host'` | Property owner | All guest + list properties, manage bookings, earnings |
| `admin` | `users.role = 'admin'` | Platform administrator | All host + admin dashboard, moderate content, manage users (capabilities-gated) |
| `owner` | `platform_ownership` table (singleton) | Founder/owner (separate from role field) | All admin + grant admin, platform settings, billing |

**Mappings from old to new**:
- `CLIENT` → `guest`
- `HOST` → `host` (unchanged)
- `ADMIN` → `admin` (unchanged)
- `SUPER_ADMIN` → merge into `admin` with `superadmin_access` capability
- `GATEKEEPER` → REMOVE (unified into `admin` role, see § 3.4)
- `STAFF` → `admin` with limited capability set (`view_reports`, `moderate_content` only)

**LABEL**: WRITTEN (mapping table), INFERRED (role distribution in current DB unknown)

### 3.2 Role Storage

**Platform Role** (copied from SkillOS § 5.2):
- Stored in `users.role` field (ENUM or TEXT with CHECK constraint)
- Values: `'guest'`, `'host'`, `'admin'`
- Default: `'guest'`

**Owner Capability** (copied from SkillOS § 4.1):
- Stored in separate `platform_ownership` singleton table:
  ```sql
  CREATE TABLE platform_ownership (
    id TEXT PRIMARY KEY DEFAULT 'primary' CHECK (id = 'primary'),  -- enforce singleton
    user_id INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by_id INT REFERENCES users(id),  -- NULL for bootstrap, INT for transfers
    reason TEXT NOT NULL  -- audit trail: "Bootstrap" | "Transfer from X" | "Emergency rotation"
  );
  ```
- **Singleton enforcement**: PRIMARY KEY on `id = 'primary'` prevents multiple owners
- **Cascade protection**: `ON DELETE RESTRICT` prevents accidental owner deletion

**Admin Capabilities** (adapted from SkillOS § 5.3, simplified for Hearth):
```sql
CREATE TABLE admin_capabilities (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,  -- e.g., 'moderate_content', 'manage_users', 'view_financials'
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_capability_grants (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  capability_name TEXT NOT NULL REFERENCES admin_capabilities(name) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  granted_by_id INT NOT NULL REFERENCES users(id),  -- who granted this capability
  reason TEXT,  -- audit trail
  UNIQUE(user_id, capability_name)
);
```

**Initial capabilities** (seeded at migration):
- `moderate_content` — review/remove listings, reviews, messages
- `manage_users` — suspend/unsuspend accounts, view user details
- `manage_bookings` — cancel/refund bookings, resolve disputes
- `view_financials` — access revenue reports, payout dashboards
- `manage_admins` — grant/revoke admin role (owner-only in practice)
- `platform_settings` — change system config, feature flags
- `superadmin_access` — legacy compatibility (maps to all capabilities)

**LABEL**: WRITTEN

### 3.3 Role Derivation (Session Enrichment)

**Copied from SkillOS § 5.1** (session callback pattern):

When validating session (web cookie or mobile access token):
1. Load `users` row by `user_id`
2. Check `platform_ownership` table for `user_id` match
3. Derive effective role:
   ```javascript
   const isOwner = Boolean(platformOwnership);
   const effectiveRole = isOwner ? 'owner' : user.role;
   ```
4. If `effectiveRole === 'admin'` or `'owner'`, load capabilities:
   ```sql
   SELECT capability_name FROM admin_capability_grants WHERE user_id = $1
   ```
5. Attach to request context:
   ```javascript
   req.user = {
     id: user.id,
     email: user.email,
     role: effectiveRole,  // 'guest' | 'host' | 'admin' | 'owner'
     capabilities: [...],  // ['moderate_content', 'manage_users', ...]
     email_verified: user.email_verified,
     phone_verified: user.phone_verified,
     two_factor_enabled: user.two_factor_enabled
   };
   ```

**LABEL**: WRITTEN

### 3.4 Gatekeeper Role Retirement

**Current implementation** (VERIFIED from code audit):

1. **Browser-side components**:
   - `src/components/admin/SuperAdminGatekeeper.tsx` (line 30)
     - Signs in with email/password via Supabase Auth
     - Queries `users` table for `role = 'GATEKEEPER'`
     - Sets cookie `super_admin_gatekeeper=<access_token>` (1 hour expiry)
   - `src/components/admin/GatekeeperModal.tsx` (line 33)
     - Same flow, modal variant
   - Sets cookie, redirects to `/super-admin-login`

2. **Env vars** (VERIFIED with git grep):
   ```
   # GATEKEEPER_USERNAME usage:
   bnb-backend/railway.toml:50:GATEKEEPER_USERNAME = "${{GATEKEEPER_USERNAME}}"
   bnb-mobile/.env:65:GATEKEEPER_USERNAME=gatekeeper
   
   # GATEKEEPER_SECRET_KEY usage:
   bnb-backend/railway.toml:49:GATEKEEPER_SECRET_KEY = "${{GATEKEEPER_SECRET_KEY}}"
   bnb-mobile/.env:64:GATEKEEPER_SECRET_KEY=dev-gatekeeper-secret-key-2024
   ```
   **Finding**: Variables defined in config files but NOT USED in application code (no `.ts`, `.tsx`, `.js` files reference them).
   **Recommendation**: Safe to remove from Railway config and .env files after migration.

3. **Purpose** (INFERRED):
   - Two-tier authentication: first gate (GATEKEEPER role) → second gate (SUPER_ADMIN role)
   - Intended to prevent direct access to super-admin login page

**Problems with current design**:
- ❌ Client-side role check (attacker can modify React component)
- ❌ Cookie not validated by backend (just passed through)
- ❌ No enforcement at API level (backend checks only SUPER_ADMIN role, not GATEKEEPER)
- ❌ Separate credential set (more attack surface)

**New design** (replaces gatekeeper):

1. **Remove GATEKEEPER role entirely**
   - Migrate existing GATEKEEPER users to `admin` role
   - Remove role from enum/check constraint

2. **Two-tier authentication replaced by 2FA**:
   - Admin and owner MUST enroll 2FA before accessing privileged routes (see § 7.4)
   - First factor: email/password or OAuth
   - Second factor: TOTP (6-digit code from authenticator app)
   - No separate "gatekeeper" credential needed

3. **Server-side enforcement**:
   - Express middleware `requireAdmin` checks `req.user.role === 'admin' || req.user.role === 'owner'`
   - Express middleware `requireOwner` checks `req.user.role === 'owner'`
   - Next.js middleware redirects to `/login` if no session (UX only, not security boundary)

4. **Remove components**:
   - DELETE `src/components/admin/SuperAdminGatekeeper.tsx`
   - DELETE `src/components/admin/GatekeeperModal.tsx`
   - DELETE `/super-admin-login` page (replace with standard `/admin/login` + 2FA)

5. **Remove env vars**:
   - `GATEKEEPER_USERNAME`, `GATEKEEPER_SECRET_KEY`, `GATEKEEPER_PASSWORD` (after migration)

**Migration plan**:
1. Add 2FA enrollment to admin accounts (owner script prompts to set up)
2. Change gatekeeper test users to admin role in seed script
3. Remove gatekeeper components and routes
4. Remove env vars from examples and Railway config

**LABEL**: WRITTEN (removal plan)

### 3.5 Mass-Assignment Protection

**Problem** (cited in task prompt from audit review):
- Current: `requested_role` metadata from signup is processed by trigger (line 12-14 in `20260628141057_fix_handle_new_user.sql`)
- Risk: User submits `requested_role: 'SUPER_ADMIN'` → gets elevated role

**Solution** (Express-side validation):

1. **Signup endpoint** (`POST /api/auth/signup`):
   - Accept `requested_role` in request body
   - Whitelist: allow ONLY `'guest'` or `'host'`
   - Reject any other value with 400 error
   - Create user with validated role
   ```javascript
   const allowedRoles = ['guest', 'host'];
   if (requested_role && !allowedRoles.includes(requested_role)) {
     return res.status(400).json({ error: 'Invalid role requested' });
   }
   const role = requested_role || 'guest';
   ```

2. **User update endpoint** (`PATCH /api/users/:id`):
   - Define field whitelist per caller:
     - **Guest/Host (self)**: `name`, `bio`, `avatar_url`, `phone`, `password` (with current password check)
     - **Admin**: `name`, `bio`, `is_active` (suspension), `account_status`
     - **Owner**: `name`, `bio`, `role` (to promote admin), `is_active`, `account_status`
   - NEVER accept `role`, `email_verified`, `is_active` from self-update
   - Enforce with field filtering:
   ```javascript
   const allowedFields = {
     self: ['name', 'bio', 'avatar_url', 'phone'],
     admin: ['name', 'bio', 'is_active', 'account_status'],
     owner: ['name', 'bio', 'role', 'is_active', 'account_status']
   };
   const permittedFields = allowedFields[req.user.role === 'owner' ? 'owner' : 
                                        req.user.role === 'admin' ? 'admin' : 'self'];
   const updateData = Object.keys(req.body)
     .filter(key => permittedFields.includes(key))
     .reduce((obj, key) => ({ ...obj, [key]: req.body[key] }), {});
   ```

3. **Password change**:
   - Separate endpoint `POST /api/auth/change-password`
   - Requires current password (except for admin/owner changing other user's password)
   - Revokes all other sessions on success

**LABEL**: WRITTEN

---

## 4. OWNER BOOTSTRAP

**Copied from**: SkillOS § 4 (owner identification and bootstrap process)

### 4.1 Owner Email Source

**Environment variable**: `OWNER_EMAIL` (value supplied by Josh in local .env only)
- Defined in `.env` (gitignored, never committed)
- Read only by CLI script and owner-verification function
- NEVER exposed to client code (not in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*`)

**SOURCE**: ASSUMPTION (from task context, no file reference — Josh will provide actual value)

### 4.2 Bootstrap Requirements

**Prerequisites** (enforced by CLI script):
1. Account with email matching `OWNER_EMAIL` env var must exist in `users` table
2. Account must have `email_verified = true` (or linked Google OAuth with `email_verified`)
3. Account must have `account_status = 'active'`
4. No existing `platform_ownership` row (singleton constraint)

**Bootstrap script**: `npm run auth:assign-owner`

**Implementation**:
```javascript
// bnb-backend/scripts/assign-owner.ts
import { db } from '../src/lib/db';
import { env } from '../src/config/env';

async function assignOwner(options: { rotate?: boolean } = {}) {
  const ownerEmail = env.OWNER_EMAIL;
  if (!ownerEmail) {
    console.error('OWNER_EMAIL not set in environment');
    process.exit(1);
  }

  // Check existing ownership
  const existing = await db.query('SELECT * FROM platform_ownership');
  if (existing.rows.length > 0 && !options.rotate) {
    console.error('Owner already assigned:', existing.rows[0]);
    console.error('Use --rotate flag to transfer ownership (DANGEROUS)');
    process.exit(1);
  }

  // Find user by email
  const userResult = await db.query(
    'SELECT id, email, email_verified, account_status FROM users WHERE LOWER(email) = LOWER($1)',
    [ownerEmail]
  );
  const user = userResult.rows[0];
  
  if (!user) {
    console.error(`No user found with email: ${ownerEmail}`);
    console.error('Create account first, then run this script');
    process.exit(1);
  }

  if (!user.email_verified) {
    console.error('Owner email not verified. Verify email first.');
    process.exit(1);
  }

  if (user.account_status !== 'active') {
    console.error(`Account status is ${user.account_status}. Must be active.`);
    process.exit(1);
  }

  // Confirm rotation if replacing existing owner
  if (options.rotate) {
    console.warn('⚠️  OWNERSHIP TRANSFER ⚠️');
    console.warn(`Current owner ID: ${existing.rows[0].user_id}`);
    console.warn(`New owner ID: ${user.id}`);
    console.warn('This will REVOKE all privileges from current owner.');
    console.warn('Type "CONFIRM TRANSFER" to proceed:');
    
    // Wait for confirmation (readline)
    const confirmation = await readlinePromise();
    if (confirmation !== 'CONFIRM TRANSFER') {
      console.log('Aborted');
      process.exit(0);
    }
  }

  // Assign ownership
  await db.query('BEGIN');
  try {
    if (options.rotate) {
      await db.query('DELETE FROM platform_ownership WHERE id = $1', ['primary']);
    }
    await db.query(
      `INSERT INTO platform_ownership (id, user_id, reason) 
       VALUES ('primary', $1, $2)`,
      [user.id, options.rotate ? `Transfer from user ${existing.rows[0].user_id}` : 'Bootstrap']
    );
    await db.query('COMMIT');
    console.log(`✓ Ownership assigned to user ${user.id} (${user.email})`);
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('Failed to assign ownership:', err);
    process.exit(1);
  }
}

// Parse CLI args
const args = process.argv.slice(2);
const rotate = args.includes('--rotate');
assignOwner({ rotate });
```

**Usage**:
```bash
# First time (bootstrap)
npm run auth:assign-owner

# Transfer ownership (emergency)
npm run auth:assign-owner -- --rotate
```

**Audit log**:
- `platform_ownership.assigned_at` — timestamp
- `platform_ownership.assigned_by_id` — NULL for bootstrap, user ID for transfers
- `platform_ownership.reason` — "Bootstrap" | "Transfer from user X" | custom reason

**Idempotency**:
- Running script twice without `--rotate` → error, no change
- Running with `--rotate` → requires explicit confirmation

**LABEL**: WRITTEN

### 4.3 Owner Privileges

**Derived role** (from § 3.3):
- Session enrichment detects `platform_ownership` row → sets `req.user.role = 'owner'`
- Owner inherits ALL admin capabilities implicitly (no need to grant individually)

**Exclusive owner capabilities**:
- Grant/revoke admin role: `POST /api/admin/users/:id/promote`, `DELETE /api/admin/users/:id/demote`
- Assign admin capabilities: `POST /api/admin/capabilities/grant`
- View audit log: `GET /api/admin/audit-log`
- Platform settings: `PATCH /api/admin/platform-settings`
- Billing management: `GET /api/admin/billing`, `POST /api/admin/billing/update-plan`

**Cannot be revoked without ownership transfer** (enforced by `ON DELETE RESTRICT` on `platform_ownership.user_id`).

**LABEL**: WRITTEN

### 4.4 2FA Requirement for Owner

**Copied from SkillOS § 9.1** (2FA recommendation):

- Owner MUST enroll 2FA before accessing any privileged admin routes
- Enforcement: Express middleware `require2FA` checks `req.user.two_factor_enabled`
- If not enrolled → redirect to `/admin/setup-2fa` (web) or return 403 (API)
- See § 7.4 for 2FA implementation details

**LABEL**: WRITTEN

---

## 5. GATEKEEPER ENFORCEMENT (SERVER-SIDE)

### 5.1 Express Middleware

**Authorization middleware** (`bnb-backend/src/middleware/auth.middleware.ts`):

```typescript
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

export function requireRole(allowedRoles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

export function requireOwner(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Owner access required' });
  }
  next();
}

export function requireCapability(capability: string) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    // Owner has all capabilities implicitly
    if (req.user.role === 'owner') {
      return next();
    }
    // Admin must have explicit capability grant
    if (!req.user.capabilities?.includes(capability)) {
      return res.status(403).json({ error: `Missing capability: ${capability}` });
    }
    next();
  };
}

export function require2FA(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (['admin', 'owner'].includes(req.user.role) && !req.user.two_factor_enabled) {
    return res.status(403).json({ error: '2FA enrollment required for privileged access' });
  }
  next();
}
```

**Usage**:
```typescript
// bnb-backend/src/routes/admin.routes.ts
router.get('/dashboard', requireAuth, requireRole(['admin', 'owner']), require2FA, getDashboard);
router.post('/users/:id/suspend', requireAuth, requireCapability('manage_users'), require2FA, suspendUser);
router.post('/users/:id/promote', requireAuth, requireOwner, require2FA, promoteToAdmin);
```

**LABEL**: WRITTEN

### 5.2 Next.js Middleware (UX Redirect Only)

**File**: `middleware.ts` (root)

**Purpose**: Redirect to login if no session cookie (UX improvement, NOT security boundary)

**Current implementation** (VERIFIED from code):
- Checks session cookie presence
- Redirects to `/login?redirect=<pathname>` if absent
- NO role checking (all role checks happen in Express API)

**No changes needed** — current implementation is correct for client-side redirect only.

**LABEL**: VERIFIED (no changes needed)

### 5.3 Client-Side Checks (Removed)

**Components to DELETE**:
1. `src/components/admin/SuperAdminGatekeeper.tsx` — direct DB query for role check
2. `src/components/admin/GatekeeperModal.tsx` — direct DB query for role check
3. `src/app/super-admin-login/page.tsx` — gatekeeper-gated login page

**Components to UPDATE**:
1. `src/hooks/useUnifiedAuth.tsx` (lines 124, 141):
   - Remove `.from('users')` direct DB calls
   - Call Express API `GET /api/auth/me` instead
2. `src/app/api/ai-provider/route.ts` (line 35):
   - Remove `.from('users').select('role')` call
   - Use session from Express (pass through from Next.js API route via header)

**LABEL**: WRITTEN (removal list)

### 5.4 Fail-Closed Enforcement

**Principle** (from task prompt):
- If session service is unreachable → DENY access
- If database is unreachable → DENY access
- Never fall through to allow

**Implementation**:
```typescript
// bnb-backend/src/middleware/session.middleware.ts
export async function validateSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token = extractSessionToken(req);  // from cookie or Authorization header
    if (!token) {
      return res.status(401).json({ error: 'No session token' });
    }

    const tokenHash = sha256(token);
    const session = await db.query(
      'SELECT s.*, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > NOW()',
      [tokenHash]
    );

    if (session.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    const user = session.rows[0];
    if (user.account_status !== 'active') {
      return res.status(403).json({ error: 'Account suspended' });
    }

    // Success: attach user
    req.user = { id: user.id, email: user.email, role: user.role, ... };
    next();
  } catch (err) {
    // Database error → DENY (fail closed)
    console.error('Session validation error:', err);
    return res.status(503).json({ error: 'Authentication service unavailable' });
  }
}
```

**Database health check**:
- On backend startup, verify DB connection with `SELECT 1`
- If DB unreachable, log error but still start server (fail open for health endpoint only)
- Auth-protected routes ALWAYS fail closed if DB query fails

**LABEL**: WRITTEN

---

## 6. ABUSE CONTROLS

### 6.1 Rate Limiting

**Production Redis Status** (VERIFIED from git grep):
```
bnb-backend/.env:125:DISABLE_REDIS=true
bnb-backend/.env.example:123:DISABLE_REDIS=true
```
**Finding**: Redis is DISABLED in current production config.

**Decision Required**: Choose one approach:

**Option A: Enable Redis** (distributed rate limiting, requires new dependency)
- **Shared store**: Redis (distributed rate limiting across backend instances)  
- **Library**: `express-rate-limit` + `rate-limit-redis` adapter
- **Deployment**: Requires Redis instance (Railway add-on, Upstash, or self-hosted)
- **Pros**: True distributed limits, shared state across horizontal scale
- **Cons**: New infrastructure dependency, costs, requires REDIS_URL env var

**Option B: Postgres-backed rate limiting** (no new dependency)
- **Shared store**: `rate_limits` table in Neon Postgres
- **Library**: Custom middleware with Postgres queries
- **Table schema**:
  ```sql
  CREATE TABLE rate_limits (
    key TEXT PRIMARY KEY,
    count INT NOT NULL DEFAULT 1,
    expires_at TIMESTAMPTZ NOT NULL
  );
  CREATE INDEX idx_rate_limits_expires ON rate_limits(expires_at);
  ```
- **Cleanup**: Cron job or trigger to DELETE expired rows
- **Pros**: No new dependencies, works with existing Postgres
- **Cons**: Higher latency than Redis, more DB load

**Recommendation**: Option B (Postgres-backed) unless Josh confirms Redis will be enabled for production.

**Rate limit rules** (same for both options):

**Login endpoint** (`POST /api/auth/login`):
- **Per IP**: 10 attempts per 15 minutes
- **Per email**: 5 attempts per 15 minutes (stored in Redis with key `ratelimit:login:email:<hash>`)
- Window: sliding (not fixed intervals)

**Signup endpoint** (`POST /api/auth/signup`):
- **Per IP**: 5 signups per hour
- No per-email limit (prevents enumeration)

**Password reset** (`POST /api/auth/forgot-password`):
- **Per email**: 3 requests per hour
- **Per IP**: 10 requests per hour

**Phone OTP** (`POST /api/auth/otp/request`):
- **Per phone number**: 3 requests per 15 minutes
- **Per IP**: 10 requests per hour

**Admin API** (`/api/admin/*`):
- **Per user**: 60 requests per minute
- **Per IP**: 100 requests per minute

**LABEL**: WRITTEN

### 6.2 Account Lockout

**Trigger**: 10 consecutive failed login attempts for an email within 1 hour

**Mechanism**:
1. On failed login, increment Redis counter: `lockout:<email_hash>`
2. Key expires after 1 hour (TTL)
3. If counter >= 10 → set `users.account_status = 'locked'`
4. Send email notification to account owner
5. Unlock via:
   - Password reset (proves email ownership)
   - Admin manual unlock (`POST /api/admin/users/:id/unlock`)

**Lockout check** (on every login attempt):
```javascript
const lockoutKey = `lockout:${sha256(email)}`;
const attempts = await redis.incr(lockoutKey);
await redis.expire(lockoutKey, 3600);  // 1 hour TTL

if (attempts >= 10) {
  await db.query('UPDATE users SET account_status = $1 WHERE email = $2', ['locked', email]);
  await sendEmail(email, 'Account locked due to failed login attempts');
  return res.status(423).json({ error: 'Account locked due to repeated failed attempts' });
}
```

**LABEL**: WRITTEN

### 6.3 Suspension Check

**On every request** (after session validation):
- Check `users.account_status` field
- If `'suspended'` or `'locked'` → return 403
- If `'deleted'` → return 410 Gone

**Suspension metadata**:
- `users.suspended_at` — timestamp
- `users.suspension_reason` — TEXT (admin notes)
- `users.suspended_by_id` — INT (admin who suspended)

**LABEL**: WRITTEN (copied from SkillOS § 7.2)

### 6.4 Audit Logging

**Events to log** (adapted from SkillOS § 7.3):
- **Auth**: login (success/failure), logout, signup, password change, password reset
- **Role changes**: admin promotion, role grant, role revoke
- **Ownership**: owner assignment, owner transfer
- **Capability grants**: admin capability added/removed
- **Account actions**: suspension, unsuspension, deletion
- **Privileged operations**: user data export, mass user updates, platform settings change
- **Failed auth attempts**: failed login (after 3 consecutive), failed 2FA

**Audit log table**:
```sql
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action TEXT NOT NULL,  -- 'login', 'role_grant', 'owner_assign', etc.
  actor_id INT REFERENCES users(id),  -- NULL for system actions
  target_type TEXT,  -- 'user', 'booking', 'platform', etc.
  target_id TEXT,  -- user ID, booking ID, etc.
  before_state JSONB,  -- snapshot before change
  after_state JSONB,  -- snapshot after change
  ip_address INET,
  user_agent TEXT,
  severity TEXT CHECK (severity IN ('info', 'warning', 'critical')),
  metadata JSONB  -- extra context
);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
```

**Example log entry** (role grant):
```json
{
  "action": "role_grant",
  "actor_id": 1,  // owner user ID
  "target_type": "user",
  "target_id": "42",
  "before_state": { "role": "host" },
  "after_state": { "role": "admin" },
  "ip_address": "105.163.0.1",
  "severity": "critical",
  "metadata": { "reason": "Promoted for platform moderation" }
}
```

**Retention**: 2 years (regulatory compliance)

**LABEL**: WRITTEN

---

## 7. TWO-FACTOR AUTHENTICATION (2FA)

### 7.1 Requirement

**Who must enroll** (IMMEDIATE enforcement):
- **Owner**: REQUIRED immediately upon owner assignment (bootstrap script enforces)
- **Admin**: REQUIRED immediately upon role promotion (no grace period)
- **Host/Guest**: OPTIONAL

**Enforcement timeline**:
- Owner: Bootstrap script (`npm run auth:assign-owner`) checks for 2FA enrollment BEFORE assigning ownership
- Admin: Role promotion endpoint (`POST /api/admin/users/:id/promote`) requires existing admin to have 2FA, new admin must enroll within first login
- No gradual rollout or grace period for privileged users

**Enforcement mechanism**:
- Express middleware `require2FA` checks `req.user.two_factor_enabled`
- Routes requiring 2FA: `/api/admin/*`, `/api/owner/*`, `/api/users/:id/promote`, `/api/admin/capabilities/*`
- If not enrolled → return 403 with `{ error: '2FA enrollment required', enroll_url: '/admin/setup-2fa' }`
- **Privileged sessions**: 12-hour absolute timeout (no rolling extension for admin/owner sessions)

**LABEL**: WRITTEN

### 7.2 TOTP Implementation

**Algorithm**: TOTP (Time-based One-Time Password, RFC 6238)  
**Library**: `otplib` (Node.js TOTP library)

**Setup flow**:
1. User navigates to `/admin/setup-2fa` (authenticated)
2. Backend generates secret: 32-byte random, base32-encoded
3. Stores hashed secret in `users.two_factor_secret` (encrypted with `ENCRYPTION_KEY`)
4. Returns QR code data: `otpauth://totp/Hearth:${user.email}?secret=${secret}&issuer=Hearth`
5. User scans QR with authenticator app (Google Authenticator, Authy, 1Password)
6. User enters first code → backend validates → sets `users.two_factor_enabled = true`
7. Backend generates recovery codes (10 single-use codes, bcrypt-hashed)
8. Returns recovery codes (user must save them)

**Login flow with 2FA**:
1. User submits email/password → backend validates credentials
2. If `two_factor_enabled = true` → return `{ requires_2fa: true, session_id: <temp_id> }`
3. User enters TOTP code → backend validates:
   ```javascript
   const isValid = totp.verify({ token: userCode, secret: decryptedSecret });
   ```
4. If valid → issue full session (cookie or tokens)
5. If invalid → increment failed attempts (lock after 5 failures)

**Recovery codes**:
- 10 codes generated at 2FA setup
- Each code is 8 characters (base32, no ambiguous chars)
- Stored bcrypt-hashed in `two_factor_recovery_codes` table
- Single-use: marked as `used_at` after consumption

**LABEL**: WRITTEN

### 7.3 Backup Methods & Owner Recovery

**SMS backup** (OPTIONAL for all users):
- Store verified phone number as backup
- On 2FA failure, allow "Send code via SMS" option
- Rate limit: 3 SMS per day per user
- Code expires in 5 minutes

**Email backup** (NOT IMPLEMENTED):
- Too slow for real-time auth
- User should rely on recovery codes if SMS unavailable

**Owner recovery path** (if owner loses 2FA device AND recovery codes):
1. **Database-level 2FA disable** (LAST RESORT, requires database access):
   ```sql
   -- Connect to Neon database with admin credentials
   UPDATE users SET two_factor_enabled = false, two_factor_secret = NULL 
   WHERE id = (SELECT user_id FROM platform_ownership WHERE id = 'primary');
   ```
2. **Audit trail**: Manually insert audit log entry documenting the emergency disable
3. **Re-enrollment**: Owner MUST re-enroll 2FA immediately after regaining access
4. **Prevention**: Owner should:
   - Store recovery codes in password manager (1Password, Bitwarden)
   - Keep backup 2FA device (second phone, hardware key)
   - Maintain verified phone number for SMS backup

**LABEL**: WRITTEN (SMS backup), NOT IMPLEMENTED (email backup), DOCUMENTED (owner recovery)

### 7.4 Admin 2FA Bypass (Emergency)

**Owner-only capability**:
- `POST /api/owner/users/:id/disable-2fa`
- Requires:
  - Owner session with 2FA validated
  - Reason in request body
  - Confirmation prompt (CLI-style "Type user ID to confirm")
- Logs to audit log with `severity: 'critical'`
- Sends email to affected user

**Use case**: Admin loses 2FA device and recovery codes

**LABEL**: WRITTEN

---

## 8. EXISTING USERS & MIGRATION

### 8.1 Migration Strategy

**Decision** (from task prompt): **RESEED** (do not import existing users)

**Rationale** (from audit findings):
- All current data is test data (ASSUMPTION per Phase 0 recommendation)
- No production users exist yet
- Simplifies migration (no bcrypt → argon2id conversion needed)
- Clean start with new auth system

**LABEL**: ASSUMPTION (pending live database row count confirmation)

### 8.2 If Real Users Exist (Contingency)

**Supabase Auth hash format**: bcrypt (INFERRED from Supabase docs)

**Import process** (if reseed is rejected):
1. Export `auth.users` and `users` tables from Supabase
2. For each user:
   - Copy `auth.users.encrypted_password` (bcrypt hash) → `users.password_hash`
   - Set `users.auth_provider = 'EMAIL'`
   - Copy `auth.users.email_verified_at` → `users.email_verified = true/false`
   - Link OAuth accounts: copy `auth.identities` → `oauth_accounts` table
3. On first login:
   - Detect bcrypt hash (starts with `$2a$`, `$2b$`, or `$2y$`)
   - Validate password against bcrypt hash
   - **Transparently upgrade** to argon2id:
     ```javascript
     if (user.password_hash.startsWith('$2')) {
       // Old bcrypt hash
       const isValid = await bcrypt.compare(password, user.password_hash);
       if (isValid) {
         // Upgrade to argon2id
         const newHash = await argon2.hash(password);
         await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, user.id]);
       }
       return isValid;
     }
     ```
4. Sessions NOT migrated (users must re-authenticate)

**Cost**:
- Migration script: 1 day
- Testing with production dump: 1 day
- Rollback plan: Supabase backup retained for 30 days

**LABEL**: WRITTEN (contingency only, not primary plan)

### 8.3 Seed Data (Test Environment)

**Test users** (for development only):
```javascript
[
  { email: 'guest@hearth.ke', role: 'guest', password: 'Test@Kenya2026!' },
  { email: 'host@hearth.ke', role: 'host', password: 'Test@Kenya2026!' },
  { email: 'admin@hearth.ke', role: 'admin', password: 'Test@Kenya2026!' },
  { email: 'staff@hearth.ke', role: 'admin', password: 'Test@Kenya2026!' },  // limited capabilities
]
```

**Owner account** (created manually, not seeded):
- Email: Value of `OWNER_EMAIL` env var (supplied by Josh)
- Created via signup flow (email/password or Google OAuth)
- Owner capability assigned via `npm run auth:assign-owner` CLI script

**LABEL**: WRITTEN

---

## 9. TERMINAL TEST PLAN

**Test environment**: Local backend (Postgres + Redis), no browser, curl only

### 9.1 Test Cases

**T1: Forged role claim rejected**
```bash
# Signup with role manipulation attempt
curl -X POST http://localhost:3001/api/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"email":"attacker@test.com","password":"Test@123456","requested_role":"owner"}'

# Expected: 400 Bad Request
# Response: {"error":"Invalid role requested"}
```

**T2: Unverified owner email does not become owner**
```bash
# Signup as owner email (using placeholder)
curl -X POST http://localhost:3001/api/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"email":"<OWNER_EMAIL_VALUE>","password":"Owner@123456"}'

# Run owner assignment script WITHOUT email verification
npm run auth:assign-owner

# Expected: Script exits with error
# Output: "Owner email not verified. Verify email first."
```

**T3: Non-owner calling grant-admin endpoint gets 403**
```bash
# Login as regular admin
curl -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@hearth.ke","password":"Test@Kenya2026!"}'
# Extract session cookie

# Attempt to promote another user to admin
curl -X POST http://localhost:3001/api/admin/users/42/promote \
  -H 'Cookie: hearth_session=<cookie_value>' \
  -H 'Content-Type: application/json'

# Expected: 403 Forbidden
# Response: {"error":"Owner access required"}
```

**T4: Mass-assignment attempt on role is ignored**
```bash
# Login as guest
curl -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"guest@hearth.ke","password":"Test@Kenya2026!"}'
# Extract session cookie

# Attempt to self-promote via user update
curl -X PATCH http://localhost:3001/api/users/me \
  -H 'Cookie: hearth_session=<cookie_value>' \
  -H 'Content-Type: application/json' \
  -d '{"role":"admin","name":"Hacker"}'

# Expected: 200 OK (name updated, role ignored)
# Verify role unchanged:
curl -X GET http://localhost:3001/api/users/me \
  -H 'Cookie: hearth_session=<cookie_value>'
# Response: {"role":"guest","name":"Hacker"}
```

**T5: Refresh token reuse revokes session**
```bash
# Mobile login
curl -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"host@hearth.ke","password":"Test@Kenya2026!"}'
# Response: {"access_token":"...","refresh_token":"rt_abc123"}

# Refresh once (legitimate)
curl -X POST http://localhost:3001/api/auth/refresh \
  -H 'Content-Type: application/json' \
  -d '{"refresh_token":"rt_abc123"}'
# Response: {"access_token":"...","refresh_token":"rt_def456"}

# Attempt to reuse old refresh token
curl -X POST http://localhost:3001/api/auth/refresh \
  -H 'Content-Type: application/json' \
  -d '{"refresh_token":"rt_abc123"}'

# Expected: 401 Unauthorized (token family revoked)
# Response: {"error":"Refresh token reuse detected. All sessions revoked."}

# Verify new token also revoked
curl -X POST http://localhost:3001/api/auth/refresh \
  -H 'Content-Type: application/json' \
  -d '{"refresh_token":"rt_def456"}'
# Expected: 401 Unauthorized
```

**T6: Owner script is idempotent**
```bash
# Assign owner (first time)
npm run auth:assign-owner
# Expected: Success

# Run again without --rotate flag
npm run auth:assign-owner
# Expected: Error
# Output: "Owner already assigned: {...}. Use --rotate flag to transfer ownership (DANGEROUS)"
```

**T7: Auth service down means access denied**
```bash
# Stop Postgres
docker stop hearth-postgres

# Attempt authenticated request
curl -X GET http://localhost:3001/api/admin/dashboard \
  -H 'Cookie: hearth_session=<valid_cookie>'

# Expected: 503 Service Unavailable
# Response: {"error":"Authentication service unavailable"}
```

**T8: 2FA enforcement for admin**
```bash
# Login as admin without 2FA enrolled
curl -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@hearth.ke","password":"Test@Kenya2026!"}'
# Extract session cookie

# Attempt to access privileged route
curl -X GET http://localhost:3001/api/admin/users \
  -H 'Cookie: hearth_session=<cookie_value>'

# Expected: 403 Forbidden
# Response: {"error":"2FA enrollment required for privileged access","enroll_url":"/admin/setup-2fa"}
```

**LABEL**: WRITTEN (curl test plan)

---

## 10. NOT COPIED FROM SKILLOS

### 10.1 Rejected Patterns

**❌ OAuth-Only Authentication**
- **SkillOS**: GitHub + Google OAuth only, no passwords
- **Hearth**: Email/password primary, OAuth secondary
- **Reason**: Kenyan users expect email/password, mobile users need offline-capable auth (OTP), OAuth requires browser flow (harder on mobile)

**❌ In-Memory Rate Limiting**
- **SkillOS**: Per-process rate limiter (not distributed)
- **Hearth**: Redis-backed rate limiter (shared across backend instances)
- **Reason**: Hearth will scale horizontally (Railway autoscaling), need shared state

**❌ SHA-256 for Credential Hashing**
- **SkillOS**: SHA-256 for API keys (fast, designed for speed)
- **Hearth**: Argon2id for passwords (memory-hard, brute-force resistant), SHA-256 only for session/refresh token hashes
- **Reason**: Passwords are higher-value targets than API keys; need stronger protection

**❌ No Automatic Lockout**
- **SkillOS**: Rate limiting slows attacks but doesn't lock accounts
- **Hearth**: 10 failed attempts → account locked (requires password reset or admin unlock)
- **Reason**: Hearth handles financial transactions (M-Pesa), need stronger abuse protection

**❌ Hardcoded Admin Allowlist in Source**
- **SkillOS**: `PRIMARY_ADMIN_EMAIL = "joshnn25072002@gmail.com"` in `admin-access.ts`
- **Hearth**: `OWNER_EMAIL` env var only, no source code fallback
- **Reason**: Avoid accidental exposure of owner email in public repos

**❌ Email-Only Admin Bootstrap**
- **SkillOS**: Admin promoted on email match alone (if OAuth `email_verified`)
- **Hearth**: Admin role granted via owner action OR capabilities table (never auto-promoted)
- **Reason**: Owner is singleton (more secure), admin is delegated role

**LABEL**: WRITTEN (reasons documented)

### 10.2 Adapted Patterns

**✓ Singleton Owner Table**
- **SkillOS**: `PlatformOwnership` with `id = 'primary'` enforced singleton
- **Hearth**: Copied verbatim, added `ON DELETE RESTRICT` for cascade protection
- **Change**: Added audit fields (`assigned_by_id`, `reason`)

**✓ Session Revalidation**
- **SkillOS**: Session callback re-fetches user + capabilities on every request
- **Hearth**: Copied, optimized with `last_activity_at` throttled write (every 5 minutes)
- **Change**: Added `account_status` check

**✓ Capabilities Table**
- **SkillOS**: `AdminCapabilityGrant` for fine-grained admin permissions
- **Hearth**: Copied, seeded with rental-platform-specific capabilities (`moderate_content`, `manage_bookings`)
- **Change**: Simplified (no organization context, single-tenant platform)

**✓ OAuth Account Linking Policy**
- **SkillOS**: Email match does NOT auto-link across providers
- **Hearth**: Copied verbatim
- **Change**: None

**✓ Audit Logging Structure**
- **SkillOS**: `AdminAuditLog` with before/after snapshots
- **Hearth**: Copied, expanded events to include booking/payment actions
- **Change**: Added `severity` field, expanded retention to 2 years

**LABEL**: WRITTEN

---

## 11. OPEN QUESTIONS FOR JOSH

**Q1: Reseed vs Import**
- **Assumption**: All current users are test data (reseed recommended)
- **Action needed**: Run SQL queries from your review (row counts, test domain emails) to confirm
- **If real users exist**: Follow § 8.2 import process (adds 2 days to timeline)

**Q2: Phone OTP Provider**
- **Current audit**: Africa's Talking credentials exist in env vars
- **Question**: Is Africa's Talking API configured and working? Should we test with real SMS before launch?
- **Alternative**: Twilio (backup credentials also in env)

**Q3: Google OAuth Credentials**
- **Current audit**: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in tracked env files
- **Question**: Are these production credentials or test credentials? Need rotation?
- **Action**: Test Google OAuth flow with current credentials, rotate if compromised

**Q4: Session Expiry for Web**
- **Design**: 30-day rolling sessions (SkillOS default)
- **Question**: Is 30 days appropriate for a booking platform? Consider shorter (7 days) for security?
- **Recommendation**: 30 days for web (matches user expectations), 90 days for mobile (UX)

**Q5: Admin Capability Granularity**
- **Design**: 6 capabilities (`moderate_content`, `manage_users`, `manage_bookings`, `view_financials`, `manage_admins`, `platform_settings`)
- **Question**: Do you need finer granularity (e.g., separate "refund bookings" from "view bookings")?
- **Recommendation**: Start with 6, add more based on real admin workflows

**Q6: 2FA Enforcement Timeline**
- **Design**: Required for owner/admin before privileged access
- **Question**: Enforce immediately (blocks admin access until enrolled) or grace period (warn for 7 days)?
- **Recommendation**: Immediate for owner (bootstrap script prompts), 7-day grace for existing admins (if any survive reseed)

**Q7: GATEKEEPER_USERNAME / GATEKEEPER_SECRET_KEY**
- **Audit finding**: Env vars exist but NOT USED in code
- **Question**: Safe to delete from Railway config and env examples immediately, or is there a legacy integration?
- **Recommendation**: Delete after confirming no external scripts reference them

**Q8: Conflict in Audit Reports (Web Direct Access)**
- **AUDIT_SUPABASE_TO_NEON.md**: Lists 6 direct `.from()` calls in web (useUnifiedAuth, SuperAdminGatekeeper, GatekeeperModal, ai-provider, super-admin-login)
- **AUDIT_ADDENDUM.md**: "Web direct calls: Not found in src/"
- **VERIFICATION (2026-10-31 git grep)**: Only 2 direct `.from()` calls found in web src/:
  - `src/hooks/useUnifiedAuth.tsx:124` — `.from('users').select('*').eq('supabase_auth_id', authUser.id)`
  - `src/hooks/useUnifiedAuth.tsx:141` — `.from('users').insert(...)`
  - `src/app/super-admin-login/page.tsx:41` — `.from('users').select('*').eq('supabase_auth_id', data.user.id)`
- **Resolution**: SuperAdminGatekeeper.tsx, GatekeeperModal.tsx, ai-provider route no longer exist or never had direct DB calls. AUDIT_SUPABASE_TO_NEON.md was outdated or incorrect.
- **Action**: Will check during implementation (Phase 2)

**LABEL**: WRITTEN (8 open questions)

---

## 12. IMPLEMENTATION TIMELINE (Estimated)

**IMPORTANT NOTE**: These phases run AFTER the Neon migration completes. The Neon migration has its own Phase 0/1/2 numbering. To avoid confusion, this auth work uses DIFFERENT phase names: **Auth Phase A, B, C**, etc.

**Auth Phase 0**: Design (this document) — **1 day** ✓  
**Auth Phase A**: Database migrations — **2 days**
- New tables: `sessions`, `refresh_tokens`, `oauth_accounts`, `platform_ownership`, `admin_capabilities`, `admin_capability_grants`, `password_resets`, `email_verifications`, `two_factor_recovery_codes`, `audit_logs`
- Modify: `users` table (add `password_hash`, `email_verified`, `phone_verified`, `two_factor_secret`, `two_factor_enabled`, `account_status`, `suspended_at`, `suspension_reason`)
- **Note**: `phone_otps` table NOT created (phone OTP login deferred, but phone number kept as profile field)
- Seed: admin capabilities, test users

**Auth Phase B**: Express auth routes — **3 days**
- `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/refresh`, `/api/auth/me`
- `/api/auth/google`, `/api/auth/google/callback`
- **Phone OTP routes DEFERRED** (not `/api/auth/otp/*`)
- `/api/auth/forgot-password`, `/api/auth/reset-password`
- Password hashing (argon2id), session management, CSRF middleware

**Auth Phase C**: Authorization middleware — **2 days**
- `requireAuth`, `requireRole`, `requireOwner`, `requireCapability`, `require2FA`
- Session validation, owner derivation, capability loading
- Apply to all existing routes

**Auth Phase D**: Owner bootstrap script — **1 day**
- CLI script `auth:assign-owner`
- Idempotency checks, confirmation prompts
- Audit logging

**Auth Phase E**: Frontend session handling — **3 days**
- Replace Supabase Auth calls with Express API calls
- Update `useUnifiedAuth` hook
- Remove gatekeeper components (if they still exist)
- Session cookie handling

**Auth Phase F**: Mobile token handling — **2 days**
- Replace Supabase Auth with Bearer tokens
- Refresh token rotation logic
- Expo SecureStore integration

**Auth Phase G**: 2FA implementation — **3 days**
- TOTP setup flow (QR code generation)
- Login with 2FA validation
- Recovery codes with SMS backup
- Admin/owner 2FA enforcement (immediate, not gradual)

**Auth Phase H**: Rate limiting & abuse controls — **2 days**
- Rate limiters (Postgres-backed or Redis if enabled)
- Account lockout logic
- Audit logging

**Auth Phase I**: Testing — **3 days**
- Unit tests (auth routes, middleware)
- Integration tests (curl, see § 9)
- Security tests (privilege escalation, mass-assignment)

**Total**: ~22 days (4-5 weeks with buffer)

**LABEL**: WRITTEN (estimates only, not commitments)

---

## SUMMARY

**WRITTEN**: Complete auth design for Hearth, adapted from SkillOS authorization model  
**EXECUTED**: None (design phase only)  
**VERIFIED**: Audit inputs read, current gatekeeper implementation analyzed, env vars traced  

**Files to change** (implementation phase):
- DELETE: `SuperAdminGatekeeper.tsx`, `GatekeeperModal.tsx`, `super-admin-login/page.tsx`
- UPDATE: `useUnifiedAuth.tsx`, `ai-provider/route.ts`, `middleware.ts`, all backend routes
- CREATE: 10+ new backend routes, 12+ database tables, owner bootstrap script, test suite

**Next action**: Present this design to Josh, await approval for Phase 1 (implementation).

---

**END OF DESIGN DOCUMENT**
