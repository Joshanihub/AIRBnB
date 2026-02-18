# Admin User Manual — Mira Platform

## Overview

This document describes how to create, update, reset, and manage users on the Mira platform using three methods:
1. Admin UI (recommended for production)
2. Admin API (for automation / programmatic access)
3. Direct database access (unsafe fallback for emergencies)

---

## Roles & Permissions

| Role | Description | Can Login Via |
|------|-------------|--------------|
| `SUPER_ADMIN` | Full platform access. Can manage all entities, promotions, payouts, refunds, audit. | Admin login (requires Gatekeeper + 2FA) |
| `GATEKEEPER` | First-layer security for super admin access. No dashboard access of their own. | Gatekeeper login page |
| `ADMIN` | Platform admin with limited power (no payout/refund). | Admin UI |
| `HOST` | Property owner. Manages own listings, bookings, room service. | Regular login |
| `CLIENT` | Guest/booker. Makes bookings, reviews, room service orders. | Regular login |
| `STAFF` | Hotel staff. Manages room service orders, housekeeping. | Staff login |

---

## Method 1: Admin UI (Recommended)

### Create a User
1. Login to the admin dashboard: `/admin/login-hidden` → `/super-admin`
2. Navigate to **Users → Create User**
3. Fill in: Name, Email, Phone, Role, Temp Password
4. Click **Create User**
5. The user receives a welcome email with a password reset link (if email is configured)

### Reset a Password
1. Go to **Users → [User] → Actions → Reset Password**
2. Choose either:
   - **Send reset link** — sends email with reset link
   - **Set temp password** — sets a temporary password directly (user must change on next login)
3. All existing sessions are automatically invalidated

### Force 2FA Enrollment
1. Go to **Users → [User] → Security**
2. Click **Require 2FA on next login**
3. The user will be prompted to set up an authenticator app

### Revoke Sessions
1. Go to **Users → [User] → Sessions**
2. View all active sessions with device info
3. Click **Revoke** on any session or **Revoke All** to force complete logout

### Suspend / Delete a User
1. Go to **Users → [User] → Actions**
2. **Suspend** — disables account, cancels active listings (for hosts)
3. **Archive** — soft delete (data retained, account inaccessible)

---

## Method 2: Admin API

All endpoints require:
- `Authorization: Bearer <SUPER_ADMIN_ACCESS_TOKEN>`
- `X-Gatekeeper-Auth: <GATEKEEPER_TOKEN>` (for super admin endpoints)

### Create User
```http
POST /api/v1/auth/super-admin/users
Content-Type: application/json

{
  "name": "New User",
  "email": "newuser@example.com",
  "phone": "+254700000000",
  "password": "TempPass@123",
  "role": "CLIENT"
}
```

Response: `{ "success": true, "data": { "id": 123, ... } }`

### Reset Password
```http
PUT /api/v1/auth/super-admin/users/:id/password
Content-Type: application/json

{
  "newPassword": "NewPass@123"
}
```

This also invalidates all refresh tokens for the user.

### Suspend User
```http
POST /api/v1/auth/super-admin/users/:id/suspend
Content-Type: application/json

{
  "reason": "Policy violation"
}
```

### Delete (Archive) User
```http
DELETE /api/v1/auth/super-admin/users/:id
```

### View Audit Logs
```http
GET /api/v1/auth/super-admin/audit-logs?userId=123&action=LOGIN&limit=50
```

---

## Method 3: Direct Database (Emergency Fallback)

> **⚠️ Use only when the Admin UI and API are unavailable. This bypasses audit logging.**

### Generate a bcrypt hash first:
```bash
cd bnb-backend
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('NewPass@123', 12).then(h => console.log(h))"
```

### Update password via SQL:
```sql
-- Replace <bcrypt_hash> with the output from above
UPDATE users
SET password_hash = '<bcrypt_hash>', updated_at = now()
WHERE email = 'user@example.com';
```

### Invalidate sessions after password reset:
```sql
DELETE FROM refresh_tokens
WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');
```

### Or use the reset-password script:
```bash
cd bnb-backend
NODE_ENV=development npx tsx scripts/reset-password.ts \
  --email user@example.com \
  --password NewPass@123
```

---

## 2FA Management

### Check 2FA status:
```sql
SELECT u.email, u.two_factor_enabled, s.created_at as enrolled_at
FROM users u
LEFT JOIN user_2fa_secrets s ON s.user_id = u.id
WHERE u.email = 'admin@bnb.app';
```

### Disable 2FA (emergency):
```sql
UPDATE users SET two_factor_enabled = false WHERE email = 'admin@bnb.app';
DELETE FROM user_2fa_secrets WHERE user_id = (SELECT id FROM users WHERE email = 'admin@bnb.app');
```

### View backup codes for a user:
```sql
SELECT backup_codes FROM user_2fa_secrets
WHERE user_id = (SELECT id FROM users WHERE email = 'admin@bnb.app');
```

Note: Backup codes are stored as SHA-256 hashes. The plain codes are displayed once at enrollment and saved in `SECURE_DEV_CREDENTIALS.md` (dev only).

---

## Environment Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `ADMIN_LOGIN_ENABLED` | Enable admin login | `false` (must set to `true`) |
| `ADMIN_IP_ALLOWLIST` | Comma-separated IPs allowed | Empty (all allowed) |
| `ADMIN_REQUIRE_2FA` | Require 2FA for admin | `true` |
| `ADMIN_2FA_REQUIRED` | Require 2FA for ADMIN role | `false` |
| `ADMIN_SESSION_TIMEOUT` | Session timeout (minutes) | `30` |

---

## Pre-Production Checklist

- [ ] Rotate all seeded passwords (see `docs/GO_LIVE.md`)
- [ ] Set `ADMIN_LOGIN_ENABLED=true` in production env
- [ ] Configure `ADMIN_IP_ALLOWLIST` for production
- [ ] Disable dev OTP bypass (`DEV_OTP_BYPASS=false`)
- [ ] Verify 2FA is enforced (`ADMIN_REQUIRE_2FA=true`)
- [ ] Ensure audit logs are being written and monitored
- [ ] Test password reset flow with real email provider
