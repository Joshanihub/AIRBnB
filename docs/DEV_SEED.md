# DEV_SEED — Development Database Setup Guide

> **⚠️ WARNING: Run ONLY in development. Never against production.**

## Overview

The dev seed script clears non-essential users and populates the database with canonical test accounts, properties, bookings, subscriptions, and room service data needed for end-to-end testing.

---

## Prerequisites

1. `NODE_ENV=development` must be set (the script guards against production)
2. `.env` file must have a valid `DATABASE_URL` pointing to your dev database
3. Run `npm install` in `bnb-backend/`
4. Run `npx prisma migrate dev` (or `npx prisma db push`) to apply latest schema

---

## Running the Seed

```bash
cd bnb-backend

# Full seed (clear + seed):
NODE_ENV=development npx tsx scripts/seed-all-dev.ts

# Or via npm script:
npm run seed:dev
```

The script will:
1. **Guard** — refuse to run if `NODE_ENV=production`
2. **Prompt** — ask for confirmation before deleting any data
3. **Clear** — delete all users except the 6 seed accounts
4. **Seed** — create the 6 canonical test accounts with hashed passwords
5. **2FA** — enroll SUPER_ADMIN and GATEKEEPER with TOTP + backup codes
6. **Properties** — create a standard property (host.dev) and a hotel (host.premium)
7. **Hotel data** — room types, room-service menu (3 items), minibar, housekeeping schedule
8. **Subscriptions** — premium subscription for host.premium and client.premium
9. **Bookings** — 2 test bookings with payments and a room service order
10. **Output** — write `SECURE_DEV_CREDENTIALS.md` to the repo root

---

## Seeded Accounts

| Role | Email | Password | Phone | Dev OTP |
|------|-------|----------|-------|---------|
| SUPER_ADMIN | `admin@bnb.app` | `Admin@12345` | — | — |
| GATEKEEPER | `gatekeeper@bnb.app` | `Gatekeeper@12345` | — | — |
| HOST (dev) | `host.dev@bnb.app` | `Host@12345` | `+254722000002` | `123456` |
| HOST (premium) | `host.premium@bnb.app` | `HostPremium@12345` | — | — |
| CLIENT (dev) | `client.dev@bnb.app` | `Client@12345` | `+254711000001` | `123456` |
| CLIENT (premium) | `client.premium@bnb.app` | `ClientPremium@12345` | — | — |

---

## Dev OTP Bypass

In development, the following phone numbers always accept OTP `123456`:
- `+254711000001` (client.dev)
- `+254722000002` (host.dev)

**To disable in staging/prod:**
```env
DEV_OTP_BYPASS=false
```

---

## 2FA in Dev

SUPER_ADMIN and GATEKEEPER are enrolled with TOTP 2FA at seed time.
Their TOTP secrets and backup codes are printed to the console and saved to `SECURE_DEV_CREDENTIALS.md`.

Use any TOTP app (Google Authenticator, Authy) to scan the OTP Auth URL.
Backup codes can be used for one-time login without the authenticator app.

---

## Seeded Test Data

### Standard Property (host.dev@bnb.app)
- Name: "Cozy Nairobi Studio"
- Location: Westlands, Nairobi
- Price: KES 5,000/night
- Booking: client.dev → 3 nights (status: confirmed, payment: paid)

### Hotel Property (host.premium@bnb.app)
- Name: "Mira Grand Hotel & Suites"
- Location: Upper Hill, Nairobi
- Price: KES 15,000/night base
- Room Types:
  - Standard Room (KES 12,000/night, qty: 10)
  - Deluxe Suite (KES 25,000/night, qty: 5)
- Room Service Menu: Continental Breakfast, Grilled Chicken Sandwich, Kenyan Craft Beer
- Minibar: Water, Soft drinks, Mixed Nuts, Chocolate Bar
- Housekeeping: 2 scheduled shifts
- Booking: client.premium → 3 nights (status: confirmed, includes room service order)

---

## Resetting Specific Data

### Reset all bookings
```sql
TRUNCATE TABLE room_service_order_items, room_service_orders, payments, bookings CASCADE;
```

### Re-run bookings seed only
```bash
# Re-run full seed (idempotent for users, re-seeds bookings if cleared):
NODE_ENV=development npx tsx scripts/seed-all-dev.ts
```

---

## Safety Notes

- `SECURE_DEV_CREDENTIALS.md` is gitignored. Never commit it.
- Rotate ALL seed passwords before any production deployment.
- Disable the dev OTP bypass (`DEV_OTP_BYPASS=false`) before staging/prod.
- The seed script requires explicit confirmation before deleting data.
- Never point `DATABASE_URL` to a production database when running this script.
