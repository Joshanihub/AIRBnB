# DB_CRUD — Database Operations & Password Management Guide

## Safe SQL Examples

> **⚠️ Always backup before running destructive queries.**
> All queries below use the `users` table (Prisma maps the `User` model to it).

---

## User CRUD Operations

### Create a User (via SQL — use Backend API instead when possible)
```sql
-- 1. First generate bcrypt hash via script:
-- node -e "require('bcryptjs').hash('Pass@123', 12).then(console.log)"

INSERT INTO users (name, email, phone, password_hash, role, auth_provider, is_active, is_verified, created_at, updated_at)
VALUES ('Jane Doe', 'jane@example.com', '+254700000000', '$2a$12$...hash...', 'CLIENT', 'EMAIL', true, true, now(), now());
```

### Read Users
```sql
-- All users with role summary
SELECT id, name, email, phone, role, is_active, is_verified, created_at
FROM users
ORDER BY created_at DESC
LIMIT 20;

-- User by email
SELECT * FROM users WHERE email = 'user@example.com';

-- Users with active subscriptions
SELECT u.id, u.name, u.email, u.role, s.status, p.name as plan
FROM users u
JOIN subscriptions s ON s.user_id = u.id
JOIN plans p ON p.id = s.plan_id
WHERE s.status = 'active';
```

### Update Password (SAFE METHOD)
```bash
# Step 1: Generate bcrypt hash
cd bnb-backend
node -e "const b = require('bcryptjs'); b.hash('NewPass@123', 12).then(h => console.log(h))"
# Copy the output hash

# Step 2: Use the reset script (recommended)
NODE_ENV=development npx tsx scripts/reset-password.ts --email user@example.com --password NewPass@123

# OR via SQL directly (replace hash with output from step 1):
```
```sql
UPDATE users
SET password_hash = '$2a$12$REPLACE_WITH_HASH',
    updated_at = now()
WHERE email = 'user@example.com';

-- Also revoke sessions:
DELETE FROM refresh_tokens
WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');
```

### Suspend a User
```sql
UPDATE users SET is_active = false, updated_at = now()
WHERE email = 'user@example.com';

-- Unpublish their properties if host:
UPDATE rooms SET is_active = false, is_published = false
WHERE owner_id = (SELECT id FROM users WHERE email = 'user@example.com');
```

### Soft Delete (Archive) a User
```sql
-- Mira uses is_active=false for soft delete. No hard delete in production.
UPDATE users SET is_active = false, updated_at = now()
WHERE id = 123;
```

### Hard Delete (DEV ONLY)
```sql
-- WARNING: Cascades to bookings, reviews, etc. Dev/test only.
DELETE FROM users WHERE email = 'test@example.com';
```

---

## Booking CRUD

### View Bookings
```sql
SELECT b.id, u.name as guest, r.name as room,
       b.check_in, b.check_out, b.status, b.total_amount, b.currency,
       p.status as payment_status
FROM bookings b
JOIN users u ON u.id = b.user_id
LEFT JOIN rooms r ON r.id = b.room_id
LEFT JOIN payments p ON p.booking_id = b.id
ORDER BY b.created_at DESC
LIMIT 20;
```

### Cancel a Booking
```sql
UPDATE bookings SET status = 'cancelled' WHERE id = 123;
-- Mark payment as refunded:
UPDATE payments SET status = 'refunded' WHERE booking_id = 123;
```

---

## Room Service Orders

### View Pending Room Service Orders
```sql
SELECT o.id, u.name as guest, b.id as booking_id,
       o.status, o.total_amount, o.currency, o.notes, o.created_at
FROM room_service_orders o
JOIN users u ON u.id = o.guest_user_id
JOIN bookings b ON b.id = o.booking_id
WHERE o.status = 'pending'
ORDER BY o.created_at;
```

### Mark Order as Delivered
```sql
UPDATE room_service_orders
SET status = 'delivered', completed_at = now(), updated_at = now()
WHERE id = 123;
```

---

## 2FA Operations

### Check 2FA Status
```sql
SELECT u.email, u.two_factor_enabled, s.created_at as enrolled_at
FROM users u
LEFT JOIN user_2fa_secrets s ON s.user_id = u.id
WHERE u.role IN ('SUPER_ADMIN', 'GATEKEEPER');
```

### Revoke 2FA (Emergency)
```sql
UPDATE users SET two_factor_enabled = false WHERE email = 'admin@bnb.app';
DELETE FROM user_2fa_secrets WHERE user_id = (SELECT id FROM users WHERE email = 'admin@bnb.app');
```

---

## Session Management

### View Active Sessions
```sql
SELECT r.id, u.email, r.device_info, r.expires_at, r.created_at
FROM refresh_tokens r
JOIN users u ON u.id = r.user_id
WHERE r.expires_at > now()
ORDER BY r.created_at DESC;
```

### Revoke All Sessions for a User
```sql
DELETE FROM refresh_tokens
WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');
```

### Revoke a Specific Session
```sql
DELETE FROM refresh_tokens WHERE id = 456;
```

---

## Audit Logs

### View Recent Admin Actions
```sql
SELECT a.id, u.email, a.action, a.entity, a.entity_id,
       a.ip_address, a.created_at
FROM audit_logs a
JOIN users u ON u.id = a.user_id
ORDER BY a.created_at DESC
LIMIT 50;
```

### View Actions by User
```sql
SELECT * FROM audit_logs
WHERE user_id = (SELECT id FROM users WHERE email = 'admin@bnb.app')
ORDER BY created_at DESC;
```

---

## Promotions

### Create a Promo Code
```sql
INSERT INTO promotions (code, name, description, discount_percent, target_type, is_active, created_at, updated_at)
VALUES ('WELCOME20', 'Welcome 20% Off', 'First booking discount', 20, 'global', true, now(), now());
```

### Deactivate a Promo Code
```sql
UPDATE promotions SET is_active = false WHERE code = 'WELCOME20';
```

---

## Subscriptions

### View Active Subscriptions
```sql
SELECT u.email, u.role, p.name as plan, s.status, s.current_period_end
FROM subscriptions s
JOIN users u ON u.id = s.user_id
JOIN plans p ON p.id = s.plan_id
WHERE s.status = 'active'
ORDER BY s.current_period_end;
```

### Cancel a Subscription
```sql
UPDATE subscriptions
SET status = 'cancelled', ends_at = now(), updated_at = now()
WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com')
AND status = 'active';
```

---

## Database Maintenance (DEV ONLY)

### Clear all non-seed users
```sql
-- Get seed user IDs first
SELECT id FROM users
WHERE email IN (
  'admin@bnb.app', 'gatekeeper@bnb.app', 'host.dev@bnb.app',
  'host.premium@bnb.app', 'client.dev@bnb.app', 'client.premium@bnb.app'
);

-- Then delete others (replace 1,2,3,4,5,6 with actual IDs)
DELETE FROM users WHERE id NOT IN (1, 2, 3, 4, 5, 6);
```

### Full dev reset (DANGEROUS)
```sql
-- Only on dev database!
TRUNCATE TABLE
  room_service_order_items,
  room_service_orders,
  housekeeping_schedules,
  minibar_items,
  room_menu_items,
  room_types,
  payments,
  bookings,
  subscriptions,
  refresh_tokens,
  audit_logs
CASCADE;
```

---

## Backup Before Migrations

```bash
# PostgreSQL backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore
psql $DATABASE_URL < backup_YYYYMMDD_HHMMSS.sql
```
