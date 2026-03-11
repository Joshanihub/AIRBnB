# Role & Permission Management Guide

## Overview

Mira platform now features a comprehensive role-based access control (RBAC) system that replaces ad-hoc role checks with granular permissions. This system provides secure, auditable, and flexible access control across all platform features.

## 🎯 Key Features Implemented

### ✅ Hotfix for Admin Listing Access
- **Problem**: Admins were blocked from creating listings due to `blockSuperAdminFromUserEndpoints` middleware
- **Solution**: Environment-controlled hotfix allowing admins to access host endpoints
- **Control**: `ALLOW_ADMIN_HOST_ACTIONS=true` in `.env` file
- **Status**: ✅ Implemented and tested

### ✅ Complete Role & Permission System
- **Database Schema**: Normalized roles, permissions, and user-role mappings
- **Middleware**: `requirePermission()`, `requireAnyRole()`, `requireAllRoles()`
- **Caching**: 5-minute permission cache for performance
- **Audit Trail**: All role changes logged with IP and user agent

### ✅ Admin Role Management APIs
- **GET** `/api/v1/admin/roles` - List all roles with permissions
- **GET** `/api/v1/admin/permissions` - List all available permissions
- **GET** `/api/v1/admin/users/:userId/roles` - Get user's roles and permissions
- **POST** `/api/v1/admin/users/:userId/roles` - Assign role to user
- **DELETE** `/api/v1/admin/users/:userId/roles/:roleName` - Remove role from user
- **POST** `/api/v1/admin/users/:hostId/listings` - Create listing on behalf of host
- **GET** `/api/v1/admin/users/:userId/role-history` - Get role assignment history

### ✅ Test Account Seeding
- **Script**: `npm run seed:roles`
- **Accounts**: 6 test users with proper roles assigned
- **Environment**: Development-only with safety checks
- **Credentials**: All test accounts created with known passwords

## 🔧 Configuration

### Environment Variables

```bash
# Enable admin host actions (hotfix)
ALLOW_ADMIN_HOST_ACTIONS=true

# Admin configuration
ADMIN_LOGIN_ENABLED=true
ADMIN_REQUIRE_2FA=false

# Gatekeeper configuration
GATEKEEPER_SECRET_KEY=dev-gatekeeper-secret-key-2024
GATEKEEPER_USERNAME=gatekeeper@bnb.app
GATEKEEPER_PASSWORD=Gatekeeper@12345
```

### Role Definitions

| Role | Description | Key Permissions |
|------|-------------|------------------|
| **SUPER_ADMIN** | Full system access | All permissions |
| **ADMIN** | Platform management | Users, listings, payments, analytics |
| **GATEKEEPER** | Security & access control | Role assignment, audit, analytics |
| **HOST** | Property management | Listing CRUD, booking management |
| **CLIENT** | Regular users | Booking CRUD |
| **STAFF** | Support operations | View listings, moderate messages, analytics |

### Permission Categories

#### 🏠 Listing Permissions
- `listings_create` - Create new property listings
- `listings_update` - Update existing listings
- `listings_delete` - Delete listings
- `listings_publish` - Publish listings
- `listings_view_any` - View any listings

#### 📅 Booking Permissions
- `bookings_create` - Create new bookings
- `bookings_update` - Update existing bookings
- `bookings_cancel` - Cancel bookings
- `bookings_view_any` - View any bookings

#### 👥 User Management Permissions
- `users_assign_role` - Assign roles to users
- `users_impersonate` - Impersonate other users
- `users_view_any` - View any user profiles

#### 💰 Financial Permissions
- `payments_process` - Process payments and payouts
- `payments_view_any` - View payment information

#### 🔧 System Permissions
- `subscriptions_manage` - Manage user subscriptions
- `analytics_view` - View system analytics
- `system_configure` - Modify system configuration
- `audit_view` - View audit logs
- `messages_moderate` - Moderate user messages

## 🚀 Usage Examples

### Middleware Usage

```typescript
import { requirePermission, requireAnyRole } from '../middleware/permissions.middleware.js';
import { Permission, Role } from '@prisma/client';

// Require specific permission
router.post('/listings', requirePermission(Permission.listings_create), createListing);

// Require any of multiple roles
router.get('/admin', requireAnyRole([Role.ADMIN, Role.SUPER_ADMIN]), adminDashboard);

// Allow admin fallback (if enabled)
router.post('/sensitive', requirePermission(Permission.users_assign_role), sensitiveAction);
```

### Frontend Permission Checks

```typescript
import { hasPermission, hasAnyRole } from '../lib/permissions.js';

// Check permission
if (hasPermission(user, 'listings_create')) {
  // Show create listing button
}

// Check role
if (hasAnyRole(user, ['ADMIN', 'SUPER_ADMIN'])) {
  // Show admin menu
}
```

### Admin Role Assignment

```bash
# Assign HOST role to user
curl -X POST http://localhost:5000/api/v1/admin/users/123/roles \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"roleName": "HOST"}'

# Remove role from user
curl -X DELETE http://localhost:5000/api/v1/admin/users/123/roles/HOST \
  -H "Authorization: Bearer <admin-token>"

# Create listing on behalf of host
curl -X POST http://localhost:5000/api/v1/admin/users/456/listings \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Luxury Villa", "price_per_night": 250}'
```

## 🧪 Testing

### Seed Test Data

```bash
# Run role and user seeder
cd bnb-backend
npm run seed:roles
```

### Test Accounts

| Email | Password | Role | Usage |
|-------|----------|-------|---------|
| admin@bnb.app | Admin@12345 | SUPER_ADMIN | Full system access |
| gatekeeper@bnb.app | Gatekeeper@12345 | GATEKEEPER | Security management |
| host.dev@bnb.app | Host@12345 | HOST | Property management |
| host.premium@bnb.app | Host@12345 | HOST | Premium host features |
| client.dev@bnb.app | Client@12345 | CLIENT | Regular booking |
| client.premium@bnb.app | Client@12345 | CLIENT | Premium client |

### Manual Testing

```bash
# Test admin hotfix
node test-admin-hotfix.js

# Test role management APIs
curl -X GET http://localhost:5000/api/v1/admin/roles \
  -H "Authorization: Bearer <admin-token>"
```

## 🔒 Security Features

### Audit Logging
All role changes are automatically logged:
- **Actor**: Who made the change
- **Action**: Role assigned/removed
- **Target**: Who was affected
- **Metadata**: IP address, user agent, timestamps
- **Storage**: `audit_logs` table

### Permission Caching
- **TTL**: 5 minutes for performance
- **Invalidation**: Automatic on role changes
- **Cache Key**: User ID based
- **Fallback**: Database lookup if cache miss

### Environment Safety
- **Development Only**: Seeder only runs in development
- **Safety Checks**: Validates role names and permissions
- **Error Handling**: Graceful degradation on permission errors

## 📱 Mobile Parity

### Required Updates
1. **Permission Checks**: Replace role equality checks with permission-based checks
2. **Admin UI**: Add role management interface for mobile admins
3. **Error Handling**: Proper 401 vs 403 handling on mobile
4. **Impersonation**: Support for "act as host" workflow

### Implementation Status
- ✅ Backend APIs ready
- ⏳ Mobile client updates needed
- ⏳ E2E tests required

## 🔄 Migration Guide

### From Legacy Role Checks

```typescript
// OLD - Ad-hoc role checks
if (user.role === 'HOST' || user.role === 'ADMIN') {
  // Allow action
}

// NEW - Permission-based checks
if (hasPermission(user, Permission.listings_create)) {
  // Allow action
}
```

### Database Migration

The seeder automatically creates the required tables:
- `role_definitions` - Role definitions
- `permission_definitions` - Permission definitions  
- `role_permissions` - Role-permission mappings
- `user_roles` - User-role assignments

## 🚨 Production Deployment

### Environment Setup
1. Set `ALLOW_ADMIN_HOST_ACTIONS=false` for production security
2. Configure `ADMIN_REQUIRE_2FA=true` for production
3. Set up proper `GATEKEEPER_SECRET_KEY` in production
4. Run seeder with production credentials

### Security Checklist
- ✅ Role assignments require `users_assign_role` permission
- ✅ Super admin actions require 2FA in production
- ✅ All role changes are audited
- ✅ Permission cache has reasonable TTL
- ✅ Gatekeeper protects sensitive endpoints

## 📊 Monitoring

### Key Metrics
- Permission cache hit/miss rates
- Role assignment frequency
- Failed permission attempts
- Admin session duration
- Gatekeeper authentication success/failure

### Alerts
- Multiple role assignments in short time period
- Failed admin login attempts
- Permission escalation attempts
- Unusual impersonation patterns

## 🛠️ Troubleshooting

### Common Issues

#### Admin Still Blocked from Host Endpoints
```bash
# Check environment variable
echo $ALLOW_ADMIN_HOST_ACTIONS

# Should output: true
# If not set, add to .env file:
ALLOW_ADMIN_HOST_ACTIONS=true
```

#### Permission Not Working
```bash
# Clear permission cache (restart backend)
npm run dev

# Check user roles in database
SELECT u.email, r.name as role 
FROM users u 
JOIN user_roles ur ON u.id = ur.user_id 
JOIN role_definitions r ON ur.role_id = r.id;
```

#### Gatekeeper Authentication Failed
```bash
# Verify credentials
Username: gatekeeper@bnb.app
Password: Gatekeeper@12345

# Check environment variables
echo $GATEKEEPER_SECRET_KEY
```

## 📚 API Documentation

### Role Management Endpoints

#### Get All Roles
```
GET /api/v1/admin/roles
Authorization: Bearer <admin-token>
Response: {
  success: true,
  data: [
    {
      id: 1,
      name: "SUPER_ADMIN",
      description: "Super administrator with full system access",
      permissions: [...],
      userCount: 1,
      users: [...]
    }
  ]
}
```

#### Assign Role
```
POST /api/v1/admin/users/:userId/roles
Authorization: Bearer <admin-token>
Content-Type: application/json
{
  "roleName": "HOST"
}
Response: {
  success: true,
  message: "Role HOST assigned to user@example.com",
  data: {
    roles: [...],
    permissions: [...],
    permissionDetails: [...]
  }
}
```

## 🎯 Next Steps

1. **Mobile Updates**: Implement permission-based checks in mobile app
2. **E2E Testing**: Add comprehensive role flow tests
3. **UI Development**: Build admin role management interface
4. **Documentation**: Create user-facing admin guides
5. **Monitoring**: Set up role-based alerting

---

**Status**: ✅ Core implementation complete, ready for production deployment with proper environment configuration.
