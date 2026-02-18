# GO_LIVE — Production Deployment Checklist

## Pre-Launch Security Checklist

### 1. Credentials & Secrets Rotation

- [ ] **Rotate all seeded passwords** — Change `Admin@12345`, `Gatekeeper@12345`, `Host@12345`, etc. to strong unique passwords
- [ ] **Delete SECURE_DEV_CREDENTIALS.md** from server filesystem
- [ ] **Rotate JWT secrets** — Set `JWT_SECRET` and `REFRESH_SECRET` to 256-bit random values
- [ ] **Rotate GATEKEEPER_SECRET_KEY** — Change from dev value to a strong random string
- [ ] **Rotate all 3rd-party API keys** (M-Pesa, Maps, SendGrid, Twilio, S3, etc.)

Generate strong secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Database

- [ ] Run `npm run prisma:migrate` against production database
- [ ] Verify all new tables exist: `room_types`, `room_service_orders`, `room_menu_items`, `minibar_items`, `housekeeping_schedules`, `user_2fa_secrets`
- [ ] Verify all new enum values exist: `GATEKEEPER`, `ADMIN`, `STAFF` in the `Role` enum
- [ ] Run backup before go-live: `pg_dump $DATABASE_URL > pre_launch_backup.sql`
- [ ] Confirm `DATABASE_URL` points to production DB (not dev)
- [ ] Enable connection pooling (PgBouncer or built-in)

### 3. Environment Variables (Required for Production)

```env
# Core
NODE_ENV=production
DATABASE_URL=postgresql://...
PORT=5000

# Auth (ROTATE THESE)
JWT_SECRET=<256-bit random>
REFRESH_SECRET=<256-bit random>
JWT_REFRESH_SECRET=<256-bit random>
GATEKEEPER_SECRET_KEY=<256-bit random>

# Admin Security
ADMIN_LOGIN_ENABLED=true
ADMIN_IP_ALLOWLIST=<your office IP,your server IP>
ADMIN_REQUIRE_2FA=true
ADMIN_2FA_REQUIRED=true
DEV_OTP_BYPASS=false

# M-Pesa (Safaricom Production)
MPESA_CONSUMER_KEY=<prod key>
MPESA_CONSUMER_SECRET=<prod secret>
MPESA_PASSKEY=<prod passkey>
MPESA_SHORTCODE=<prod shortcode>
MPESA_STK_CALLBACK_URL=https://api.yourdomain.com/api/v1/payments/mpesa/callback

# Maps
GOOGLE_MAPS_API_KEY=<prod key>
# or
MAPBOX_TOKEN=<prod token>

# Storage
S3_ACCESS_KEY_ID=<prod key>
S3_SECRET_ACCESS_KEY=<prod secret>
S3_BUCKET=<prod bucket>
S3_REGION=us-east-1

# Email / SMS
SENDGRID_API_KEY=<prod key>
TWILIO_SID=<prod sid>
TWILIO_AUTH_TOKEN=<prod token>

# Monitoring
SENTRY_DSN=<prod dsn>
```

### 4. Backend Hardening

- [ ] `ADMIN_LOGIN_ENABLED=true` set
- [ ] `ADMIN_IP_ALLOWLIST` configured (limit to known IPs)
- [ ] `DEV_OTP_BYPASS=false` set
- [ ] Rate limiting tested and tuned
- [ ] CORS `FRONTEND_URL` set to production domain only
- [ ] `TRUSTED_PROXY_IPS` configured for your hosting provider
- [ ] Health endpoint `/health` accessible
- [ ] Error handler returns non-verbose errors in production

### 5. Frontend

- [ ] `NEXT_PUBLIC_API_URL` points to production backend
- [ ] No dev credentials hardcoded in frontend code
- [ ] Service worker (`public/sw.js`) reviewed for cache strategy
- [ ] CSP headers configured in `next.config.js`
- [ ] Image domains allowlisted in `next.config.js`

### 6. 2FA Verification

- [ ] SUPER_ADMIN can login with Gatekeeper → TOTP flow
- [ ] GATEKEEPER credentials changed from dev values
- [ ] Backup codes stored securely (password manager)
- [ ] Test 2FA recovery with backup code

### 7. Mobile App

- [ ] `API_BASE_URL` in mobile config updated to production
- [ ] Dev OTP bypass disabled
- [ ] Deep link schemes verified
- [ ] App builds signed for production

### 8. Integrations Testing (Staging First)

- [ ] M-Pesa: Test STK Push → callback → booking confirmed flow
- [ ] Email: Test user registration, booking confirmation, password reset emails
- [ ] SMS: Test OTP delivery to real phone numbers
- [ ] Maps: Test location search and map display
- [ ] Storage: Test image upload → presigned URL → display

---

## Launch Steps

1. **Staging deployment** — Deploy to staging, run E2E tests
2. **Credentials rotation** — Rotate all dev passwords and secrets
3. **Database migration** — Apply schema migrations to production DB
4. **Seed admin accounts** — Create production SUPER_ADMIN via Admin API (not seed script)
5. **DNS cutover** — Point domain to production servers
6. **Monitor** — Watch Sentry, logs, and metrics for 30 minutes post-launch
7. **Verify** — Test critical flows: booking, payment, admin login, 2FA

---

## Rollback Plan

1. Repoint DNS to previous deployment
2. Restore database from pre-launch backup: `psql $DATABASE_URL < pre_launch_backup.sql`
3. Notify team via incident channel

---

## Post-Launch Security

- [ ] Remove or disable SECURE_DEV_CREDENTIALS.md
- [ ] Audit dev seed accounts — either delete or disable them
- [ ] Enable MFA on all cloud provider accounts
- [ ] Schedule regular backup jobs (daily)
- [ ] Set up log rotation
- [ ] Enable database audit logging
- [ ] Verify HTTPS only (redirect HTTP → HTTPS)
- [ ] Test vulnerability scanner (OWASP ZAP or similar)

---

## Credentials That Must Be Changed Before Production

| Account | Current Dev Value | Action |
|---------|-------------------|--------|
| admin@bnb.app | Admin@12345 | **ROTATE** |
| gatekeeper@bnb.app | Gatekeeper@12345 | **ROTATE** |
| host.dev@bnb.app | Host@12345 | **DISABLE or ROTATE** |
| host.premium@bnb.app | HostPremium@12345 | **DISABLE or ROTATE** |
| client.dev@bnb.app | Client@12345 | **DISABLE or ROTATE** |
| client.premium@bnb.app | ClientPremium@12345 | **DISABLE or ROTATE** |
| JWT_SECRET | dev value | **ROTATE** |
| GATEKEEPER_SECRET_KEY | dev-gatekeeper-secret-key-2024 | **ROTATE** |
