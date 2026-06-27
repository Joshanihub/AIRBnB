# Complete Login Flows & Real-World Use Cases

## 🎯 Role-Based Routing Summary

All users now route correctly based on their role after login:

| Role | Login Page | Redirect After Login | Dashboard |
|------|-----------|----------------------|-----------|
| **CLIENT** | `/login` (Guest) | `/rooms` | Stays/Bookings |
| **HOST** | `/login` (Property Manager) | `/admin` | Host Dashboard |
| **ADMIN** | `/login` (Property Manager) | `/admin` | Admin Dashboard |
| **STAFF** | `/login` (Property Manager) | `/admin` | Staff Dashboard |
| **GATEKEEPER** | Keyboard shortcut or `/super-admin-login` | `/admin` then → `/super-admin-login` | Super Admin Gate |
| **SUPER_ADMIN** | `/super-admin-login` (after gatekeeper) | `/super-admin` | Super Admin Dashboard |

---

## 📋 Complete Test Script - All 6 Users

### **User 1: CLIENT (Guest/Traveler)**

**Credentials**:
```
Email: client.test@bnb.app
Password: TestPassword123!
```

**Login Steps**:
```
1. Navigate to http://localhost:3000/login
2. Verify "Guest Login" is selected (default)
3. Enter email and password
4. Click "Sign In"
```

**Expected Result** ✅:
- Redirected to `/rooms` (listing browse page)
- See "Supabase Test Stay" property
- Can click on property to view details
- See "View My Bookings" link in navbar

**Real-World Scenario**:
```
Alice is a traveler looking for accommodation in NYC.
1. She visits the app and logs in as a guest
2. Browses available properties on /rooms
3. Finds "Supabase Test Stay" and views details
4. Clicks "Book Now" and creates a booking
5. Can see her booking on /my-bookings
6. Leaves a review after checkout
```

---

### **User 2: HOST (Property Manager)**

**Credentials**:
```
Email: host.test@bnb.app
Password: TestPassword123!
```

**Login Steps**:
```
1. Navigate to http://localhost:3000/login
2. Click "Property Manager Login" toggle at top
3. Form changes to admin login
4. Enter email and password
5. Click "Sign In"
```

**Expected Result** ✅:
- Redirected to `/admin` (host dashboard)
- See "Supabase Test Stay" in "My Listings"
- Can see guest bookings for this property
- Cannot access admin features (user management, approve hosts)

**Real-World Scenario**:
```
Bob owns 3 properties in NYC.
1. He logs in as a property manager
2. See all his listings on the host dashboard
3. Views new booking request from Alice for "Supabase Test Stay"
4. Approves the booking
5. Manages check-in instructions
6. After checkout, sees Alice's 5-star review
```

---

### **User 3: ADMIN (Platform Admin)**

**Credentials**:
```
Email: admin.test@bnb.app
Password: TestPassword123!
```

**Login Steps**:
```
1. Navigate to http://localhost:3000/login
2. Click "Property Manager Login" toggle
3. Enter email and password
4. Click "Sign In"
```

**Expected Result** ✅:
- Redirected to `/admin` (admin dashboard)
- See all admin features:
  - User Management (/admin/users) - manage users, reset passwords
  - All Listings - can approve/suspend properties
  - All Bookings - see all platform bookings
  - Platform Analytics
- Can also see Bob's properties and Alice's bookings

**Real-World Scenario**:
```
Carol is the platform administrator.
1. She logs in with admin credentials
2. Goes to /admin/users to manage users
3. Finds a host with suspicious behavior
4. Clicks "Deactivate User" to suspend their account
5. Resets a user's password after they forgot it
6. Views platform analytics to see booking trends
7. Approves new hosts waiting for verification
```

---

### **User 4: STAFF (Platform Staff)**

**Credentials**:
```
Email: staff.test@bnb.app
Password: TestPassword123!
```

**Login Steps**:
```
1. Navigate to http://localhost:3000/login
2. Click "Property Manager Login" toggle (REQUIRED - STAFF is an admin role)
3. Enter email and password
4. Click "Sign In"
```

**Expected Result** ✅:
- Redirected to `/admin` (staff dashboard)
- See limited admin features:
  - User Management (read-only for most)
  - Reports & Analytics
  - Support Tickets (if implemented)
  - Cannot approve/suspend users or listings
- Has read-access to data but limited write permissions

**Real-World Scenario**:
```
Diana is a support staff member.
1. She logs in with staff credentials
2. Goes to /admin to view support dashboard
3. Can see user complaints and booking disputes
4. Views analytics about user behavior
5. Escalates issues to Carol (admin) if needed
6. Cannot make changes directly, only views data
```

---

### **User 5: GATEKEEPER (Super Admin Guardian)**

**Credentials**:
```
Email: gatekeeper.test@bnb.app
Password: TestPassword123!
```

**Access Method (Two Options)**:

**Option A - Keyboard Shortcut (From Any Page)**:
```
1. From any page in the app
2. Press Ctrl+Alt+4 simultaneously
3. Hidden gatekeeper modal appears
4. Enter email and password
5. Click "Verify Gatekeeper"
6. Auto-redirected to /super-admin-login
```

**Option B - Direct Navigation**:
```
1. Navigate to http://localhost:3000/super-admin-login
2. Gatekeeper modal appears automatically
3. Enter email and password
4. Click "Verify Gatekeeper"
```

**Expected Result** ✅:
- After verification, gatekeeper modal closes
- Now on `/super-admin-login` page
- Super admin login form is visible
- Gatekeeper cookie is set (expires in 1 hour)
- Gatekeeper can now log in as super admin OR
- Can log in as any other user (including self)

**Real-World Scenario**:
```
Frank is the chief security officer.
1. During an emergency, there's suspicious activity
2. From anywhere in the app, he presses Ctrl+Alt+4
3. Gatekeeper modal appears (hidden from normal users)
4. He enters his gatekeeper credentials
5. Now he can access the super admin login form
6. He logs in as super admin to investigate
7. Takes action to block malicious accounts
8. Logs out, gatekeeper access expires after 1 hour
```

---

### **User 6: SUPER_ADMIN (Supreme Administrator)**

**Credentials**:
```
Email: superadmin.test@bnb.app
Password: TestPassword123!
```

**Login Steps (Must Complete Gatekeeper First)**:
```
1. Press Ctrl+Alt+4 from anywhere (or go to /super-admin-login)
2. Verify as gatekeeper (see User 5 above)
3. Now on /super-admin-login
4. Select "Super Admin Login" if there's a toggle
5. Enter superadmin.test@bnb.app credentials
6. Click "Sign In"
```

**Expected Result** ✅:
- Redirected to `/super-admin` (super admin dashboard)
- Full platform control:
  - All admin features (manage users, approve hosts)
  - System settings & configuration
  - Platform-wide analytics
  - Security logs
  - Emergency controls (disable features, block users globally)
  - Can switch between test users using "Switch User" dropdown

**Real-World Scenario**:
```
Grace is the founder and CEO.
1. There's a critical security incident
2. She presses Ctrl+Alt+4 to open gatekeeper gate
3. Enters her gatekeeper credentials (two-factor security)
4. Now can access super admin login
5. Logs in as super admin
6. Views real-time platform activity
7. Immediately blocks all accounts from a malicious IP range
8. Enables emergency-only mode for the platform
9. Reviews audit logs to understand the incident
10. Uses "Switch User" menu to test fixes as different roles
```

---

## 🔐 Multi-Layer Security Architecture

### Layer 1: Guest vs Admin Distinction
```
Entry Point:
├─ /login (Guest Login)
│  └─ Clients, Travelers, Viewers
│
└─ /login?admin=true (Property Manager Login)
   └─ Hosts, Admins, Staff, Gatekeeper, Super Admin
```

**Validation**: If a CLIENT tries admin login → ERROR
If an ADMIN tries guest login → Auto-redirects to /admin

### Layer 2: Admin Role Hierarchy
```
/admin access:
├─ HOST
│  └─ Limited to own properties
│
├─ ADMIN
│  └─ Full admin access
│
├─ STAFF
│  └─ Read-only/limited access
│
└─ GATEKEEPER
   └─ Can gate-keep super admin access
```

### Layer 3: Super Admin Gate (Keyboard Shortcut)
```
Ctrl+Alt+4 → Gatekeeper Modal
├─ Must provide valid gatekeeper credentials
├─ Sets secure cookie (1-hour expiry)
└─ Unlocks /super-admin-login
```

### Layer 4: Super Admin Secondary Authentication
```
/super-admin-login (after gatekeeper gate passed)
├─ Requires separate super admin credentials
├─ Two-person rule enforced (gatekeeper + super admin)
└─ Critical operations require both
```

---

## 🧪 Testing All Users - Quick Checklist

Run through this checklist to verify all roles work:

### ✅ Seed Test Users First
```powershell
cd c:\Dev\AIRBnB\bnb-backend
$env:SUPABASE_TEST_USER_PASSWORD="TestPassword123!"
npm run seed:dev-users
```

### ✅ Test CLIENT
- [ ] Login as client.test@bnb.app via Guest Login
- [ ] Land on `/rooms`
- [ ] Can see "Supabase Test Stay" property
- [ ] Can click property to view details
- [ ] Navigation shows "My Bookings" link

### ✅ Test HOST
- [ ] Login as host.test@bnb.app via Property Manager Login
- [ ] Land on `/admin`
- [ ] See "My Listings" section
- [ ] Can see bookings from guests
- [ ] Cannot access user management

### ✅ Test ADMIN
- [ ] Login as admin.test@bnb.app via Property Manager Login
- [ ] Land on `/admin`
- [ ] Can access `/admin/users` (user management)
- [ ] Can see all listings, not just owned ones
- [ ] Can see all platform bookings

### ✅ Test STAFF
- [ ] **IMPORTANT**: Use "Property Manager Login" toggle
- [ ] Login as staff.test@bnb.app
- [ ] Land on `/admin`
- [ ] Should NOT get Network errors
- [ ] Can see limited admin features
- [ ] Analytics/reports available

### ✅ Test GATEKEEPER
- [ ] From any page, press **Ctrl+Alt+4**
- [ ] Gatekeeper modal appears
- [ ] Enter gatekeeper.test@bnb.app / TestPassword123!
- [ ] Modal closes, redirected to `/super-admin-login`
- [ ] Super admin login form is visible

### ✅ Test SUPER_ADMIN
- [ ] Complete gatekeeper gate first (Ctrl+Alt+4)
- [ ] Now on `/super-admin-login`
- [ ] Login as superadmin.test@bnb.app / TestPassword123!
- [ ] Land on `/super-admin`
- [ ] See "Switch User" dropdown in navbar
- [ ] Click "Switch User" → Select different test user
- [ ] Auto-logout and login as that user

---

## 🚨 Common Mistakes & How to Avoid

### ❌ Mistake 1: Using Guest Login for STAFF/HOST/ADMIN
```
WRONG:
Go to /login → Stay on "Guest Login" → Enter admin.test@bnb.app

CORRECT:
Go to /login → Toggle "Property Manager Login" → Enter admin.test@bnb.app
```

### ❌ Mistake 2: Forgetting to Set Password Before Seeding
```
WRONG:
npm run seed:dev-users  (no env var set)
Result: Seeds with random/default password

CORRECT:
$env:SUPABASE_TEST_USER_PASSWORD="TestPassword123!"
npm run seed:dev-users
```

### ❌ Mistake 3: Trying to Access SUPER_ADMIN Without Gatekeeper
```
WRONG:
Go to /super-admin-login → Try to login directly

CORRECT:
Press Ctrl+Alt+4 → Verify gatekeeper first → Then super admin
```

### ❌ Mistake 4: Expecting STAFF to Have Same Permissions as ADMIN
```
WRONG:
Staff should be able to approve hosts, manage all users

CORRECT:
Staff has read-only/limited access
Admin has full write access
```

---

## 📊 Real-World Platform Usage Timeline

### Morning - Hosts Waking Up
```
8:00 AM: Bob (HOST) logs in to check overnight bookings
        - Sees Alice's booking confirmation
        - Updates check-in instructions
        - Replies to guest messages
```

### Afternoon - Support Team
```
2:00 PM: Diana (STAFF) logs in to support dashboard
         - Reviews user complaints
         - Views booking disputes
         - Creates support tickets
         - Escalates issues to admin
```

### Critical Security Issue
```
5:00 PM: Suspicious activity detected
         Grace (SUPER_ADMIN) presses Ctrl+Alt+4
         Frank (GATEKEEPER) verifies her credentials
         Grace can now access /super-admin
         Takes immediate action to block malicious IP
         Carol (ADMIN) executes the technical details
```

---

## 🎓 Understanding the Role Hierarchy

```
Permissions Pyramid (Top = Most Permissions):

        ┌─────────────────────┐
        │   SUPER_ADMIN       │ ← Unrestricted access
        │  (Behind 2-layer    │    (Gatekeeper + Super Admin)
        │   security gate)    │
        └─────────────────────┘
                 ▲
                 │
        ┌────────┴────────┐
        │                 │
    ┌───────────┐    ┌────────────┐
    │  ADMIN    │    │ GATEKEEPER │  ← Guards super admin
    │ (Full)    │    │ (Guards)   │
    └───────────┘    └────────────┘
        ▲                 ▲
        │                 │
    ┌───┴───┬─────┐       │
    │       │     │       │
┌────┐ ┌────┐ ┌──────┐   │
│HOST│ │STAFF│ │ADMIN ├───┘
│    │ │     │ │      │
└────┘ └────┘ └──────┘

        ▲
        │
    ┌────────┐
    │ CLIENT │  ← No admin access
    │ (Guest)│
    └────────┘
```

---

## 🚀 Going Live - Real World Considerations

### Production Changes Needed
```
1. Change PASSWORD from TestPassword123! to secure random
2. Generate unique GATEKEEPER credentials (not test users)
3. Set up real SUPER_ADMIN accounts with MFA
4. Enable IP whitelist for GATEKEEPER access
5. Configure audit logging for all admin actions
6. Set up alert system for suspicious activity
7. Change keyboard shortcut from Ctrl+Alt+4 to custom code
8. Implement rate limiting on login attempts
```

### Ongoing Operations
```
Monday 9 AM:
- Carol (ADMIN) reviews overnight bookings
- Approves 3 new host accounts
- Resets password for 2 users who forgot theirs

Tuesday 2 PM:
- Diana (STAFF) analyzes booking trends
- Creates report for leadership team

Friday 5 PM:
- Grace (SUPER_ADMIN) reviews weekly metrics
- Approves new feature rollout
```

---

## ✨ Summary

All 6 test users now work perfectly with role-based routing:

1. **CLIENT** → `/rooms` (Guest shopping)
2. **HOST** → `/admin` (My properties)
3. **ADMIN** → `/admin` (Full management)
4. **STAFF** → `/admin` (Limited management)
5. **GATEKEEPER** → `/admin` then `/super-admin-login` (Guardian)
6. **SUPER_ADMIN** → `/super-admin` (Complete control)

Each has appropriate access levels and can only access what they need. The security layers ensure critical features are protected!
