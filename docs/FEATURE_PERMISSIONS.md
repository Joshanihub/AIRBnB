# Feature Permissions Matrix

This guide shows which features are available to each user role. Use this to understand what to test when exploring the app with different user accounts.

---

## Quick Reference

| Feature | CLIENT | HOST | ADMIN | STAFF | GATEKEEPER | SUPER_ADMIN |
|---------|:------:|:-----:|:-----:|:-----:|:----------:|:-----------:|
| **BROWSING** |
| Browse listings | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Search & filter | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View listing details | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View reviews | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **BOOKINGS** |
| Create booking | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View my bookings | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Cancel own booking | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View booking details | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **HOST FEATURES** |
| Create property listing | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Edit own property | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Delete own property | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Upload property images | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| View booking requests | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Approve booking | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Cancel booking | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View host earnings | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Withdraw earnings | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| **ADMIN FEATURES** |
| Access admin dashboard | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| View all listings | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Manage all listings | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Approve host requests | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Reject host requests | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| View all bookings | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Resolve booking disputes | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| View platform analytics | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| View revenue reports | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| **USER MANAGEMENT** |
| View all users | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Reset user passwords | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Assign user roles | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Deactivate users | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| View user details | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **GATEKEEPER FEATURES** |
| Access super admin gate | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Manage 2FA for super admin | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **SUPER ADMIN FEATURES** |
| Access super admin dashboard | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Manage all system settings | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Manage roles & permissions | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| View system audit logs | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Manage platform policies | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Switch user accounts | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Access debug tools | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **PAYMENTS** |
| View own payments | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| View all payments | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Process refunds | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Manage payment methods | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| **REVIEWS & MESSAGING** |
| Leave review | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reply to review | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Message other users | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View conversations | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Moderate messages | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |

---

## Role Descriptions

### **CLIENT** (Guest/Traveler)
Browse and book properties. Can manage own bookings and leave reviews.

**Key Capabilities:**
- Browse all listings
- Create bookings
- Track bookings and payments
- Leave reviews
- Message hosts
- Manage payment methods

**Typical Flow:**
```
/rooms → Search/Browse → View Listing → Create Booking → Manage Bookings
```

---

### **HOST** (Property Manager/Owner)
List properties and manage guest bookings.

**Key Capabilities:**
- Create & manage property listings
- Upload property images/media
- Respond to booking requests
- Track earnings
- Withdraw payments
- Leave reviews for guests

**Typical Flow:**
```
/admin → My Listings → Create New → Manage Bookings → View Earnings
```

**Prerequisite:** Hosts must be approved by ADMIN before they can accept bookings.

---

### **ADMIN** (Platform Administrator)
Full platform management. Approve hosts, manage listings, resolve disputes.

**Key Capabilities:**
- Everything HOST can do
- View all listings & bookings
- Approve/reject host applications
- Resolve booking disputes
- View analytics & reports
- Basic user management
- Process refunds

**Typical Flow:**
```
/admin → Host Approvals → All Listings → Booking Management → Analytics
```

---

### **STAFF** (Platform Support Staff)
Limited admin access. View reports, basic booking management.

**Key Capabilities:**
- View all bookings
- Limited listing management
- View platform analytics
- Resolve simple disputes
- View reports

**Typical Flow:**
```
/admin → View Bookings → Analytics → Support Tickets
```

**Limitations:**
- Can't create/delete listings
- Can't manage host approvals
- Can't manage users
- Read-only for most settings

---

### **GATEKEEPER** ⛓️ (Super Admin Gate)
Gate-keeper for super admin access. Manages 2FA and security before super admin login.

**Key Capabilities:**
- View all users
- Reset user passwords
- Manage user roles
- Access super admin login form
- Manage 2FA for super admin

**Typical Flow:**
```
/super-admin-login → Gatekeeper Modal → Verify Identity → Unlock Super Admin
```

**Special Role:**
- Bridge between regular admins and super admin
- Acts as security gate for super admin access
- Can reset any user's password
- Can assign/revoke roles

---

### **SUPER_ADMIN** 👑 (Super Administrator)
Full control over entire platform. Unrestricted access.

**Key Capabilities:**
- All ADMIN features + more
- All GATEKEEPER features
- Manage roles & permissions
- System settings & configuration
- Audit logs & activity tracking
- User account switching (for testing)
- Debug tools & system utilities
- Policy management

**Typical Flow:**
```
/super-admin → Dashboard → Settings → User Management → Audit Logs
```

**Special Features:**
- Switch between test users instantly (Phase 3)
- No restrictions on any feature
- Access to system internals

---

## Testing Checklist

### When Testing Each Role:

#### **CLIENT Testing**
- [ ] Browse listings (search, filter)
- [ ] View listing details and reviews
- [ ] Create booking
- [ ] View my bookings
- [ ] Cancel booking
- [ ] Message host
- [ ] Leave review
- [ ] Manage payment methods

#### **HOST Testing**
- [ ] Create property listing (fill all fields)
- [ ] Upload images
- [ ] Edit property details
- [ ] View booking requests
- [ ] Approve/reject booking
- [ ] View earnings
- [ ] Leave review for guest
- [ ] See admin dashboard

#### **ADMIN Testing**
- [ ] Do everything HOST can do
- [ ] View all listings in admin panel
- [ ] View all bookings
- [ ] Approve pending host applications
- [ ] Access user management (Phase 2)
- [ ] Reset user password
- [ ] View analytics
- [ ] Manage platform settings

#### **STAFF Testing**
- [ ] Access admin dashboard
- [ ] View all bookings (read-only)
- [ ] View analytics
- [ ] View reports
- [ ] Cannot create/delete listings
- [ ] Cannot approve hosts
- [ ] Cannot manage users

#### **GATEKEEPER Testing**
- [ ] Go to /super-admin-login
- [ ] See gatekeeper modal
- [ ] Login with gatekeeper credentials
- [ ] See super admin login form appears
- [ ] Access user management
- [ ] View all users
- [ ] Can reset any user's password

#### **SUPER_ADMIN Testing**
- [ ] Access /super-admin dashboard
- [ ] View system settings
- [ ] Manage roles & permissions
- [ ] View audit logs
- [ ] User management dashboard
- [ ] Switch user accounts (Phase 3)
- [ ] Access debug tools
- [ ] Do everything other roles can do

---

## Permission Groups (For Developers)

### Backend Permission Checks
Permissions are checked in `bnb-backend/src/middleware/permissions.middleware.ts`:

```typescript
ROLE_PERMISSIONS = {
  client: ['create_booking', 'message_users', 'leave_review'],
  host: ['create_listing', 'manage_own_listings', 'approve_bookings', ...],
  admin: ['approve_hosts', 'manage_all_listings', 'view_analytics', ...],
  staff: ['view_analytics', 'view_all_bookings', ...],
  gatekeeper: ['view_admin_dashboard', 'manage_users', 'reset_password', ...],
  super_admin: ['*'], // All permissions
}
```

### API Endpoints by Permission
- `requirePermission('create_booking')` - POST /api/v1/bookings
- `requirePermission('approve_hosts')` - POST /api/v1/admin/hosts/approve
- `requirePermission('manage_users')` - GET/PATCH /api/v1/admin/users
- `requirePermission('view_analytics')` - GET /api/v1/admin/analytics

---

## Accessing Features by Role

### Links & URLs

| Role | Dashboard | Path | Full URL |
|------|-----------|------|----------|
| CLIENT | Browse Listings | `/rooms` | `/` |
| HOST | Host Dashboard | `/admin` | `/admin` |
| ADMIN | Admin Dashboard | `/admin` | `/admin` |
| STAFF | Staff Dashboard | `/admin` | `/admin` |
| GATEKEEPER | Gate Check | `/super-admin-login` | `/super-admin-login` |
| SUPER_ADMIN | Super Dashboard | `/super-admin` | `/super-admin` |

### Navigation (After Login)

**CLIENT:**
1. Browse listings: Logo or `/rooms`
2. My bookings: Navbar → "Bookings"
3. My profile: Navbar → "Profile"

**HOST/ADMIN:**
1. Dashboard: Already redirected to `/admin`
2. My listings: Sidebar → "Listings"
3. Bookings: Sidebar → "Bookings"
4. Analytics: Sidebar → "Analytics" (ADMIN only)
5. Users: Sidebar → "Users" (ADMIN & GATEKEEPER only)

**SUPER_ADMIN:**
1. Dashboard: Sidebar → Main Dashboard
2. Users: Sidebar → "Users"
3. Settings: Sidebar → "Settings"
4. Audit Logs: Sidebar → "Logs"
5. Switch User: Navbar → "Switch User" (Phase 3)

---

## Future Enhancements

- [ ] Advanced 2FA setup UI (MFA/TOTP)
- [ ] Audit logs dashboard with filtering
- [ ] User activity timeline
- [ ] Role permission matrix editor (UI)
- [ ] Bulk user import/export
- [ ] Custom role creation
