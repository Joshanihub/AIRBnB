# Admin Guide

## Access
- Hidden login: Press Ctrl+Alt+9 on login page (if ALLOW_ADMIN_UI=true)
- Or visit /admin/login-hidden
- Requires SUPER_ADMIN role
- 2FA enforced for first login

## Features
- Overview dashboard with KPIs
- User management (suspend/approve)
- Host management (approve/suspend)
- Property moderation
- Booking management
- Payment oversight
- Audit logs
- Promotions management
- Media moderation queue

## Security
- IP allowlist configurable
- TOTP 2FA required
- All actions logged to audit_logs
- Session timeout: 30 minutes

## API Endpoints
- GET /api/admin/overview
- GET /api/admin/users
- PUT /api/admin/users/:id/suspend
- GET /api/admin/hosts
- PUT /api/admin/hosts/:id/approve
- GET /api/admin/properties
- PUT /api/admin/properties/:id/approve
- GET /api/admin/bookings
- POST /api/admin/bookings/:id/refund
- GET /api/admin/payments
- POST /api/admin/promotions
- GET /api/admin/audit-logs
- GET /api/admin/media/moderation

## Best Practices
- Review audit logs regularly
- Moderate content promptly
- Monitor payment anomalies
- Keep IP allowlist updated
