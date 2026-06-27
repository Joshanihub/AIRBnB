# 🧪 AIRBnB - PRACTICAL TESTING CHECKLIST
**Date**: June 3, 2026 | **Use This Checklist**: Run these tests before deploying

---

## 📋 PRE-DEPLOYMENT VALIDATION

Run these commands to verify everything is ready:

```bash
# 1. Backend build verification
cd bnb-backend
npm run build
# Expected: ✅ No errors, dist/ folder created

# 2. Frontend build verification
cd ..
npm run build
# Expected: ✅ "Compiled successfully"

# 3. Backend type checking
cd bnb-backend
npx tsc --noEmit
# Expected: ✅ No type errors

# 4. Frontend type checking
cd ..
npm run type-check
# Expected: ✅ No type errors

# 5. Lint check
npm run lint
# Expected: ✅ No critical errors
```

---

## 🔐 SECURITY VALIDATION CHECKLIST

### Environment Variables Check
```bash
# Copy this checklist and verify each variable is set:

# ❌ CRITICAL (Must exist):
- DATABASE_URL
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- JWT_SECRET (min 32 chars)
- REFRESH_SECRET (min 32 chars)
- FRONTEND_URL
- BACKEND_URL

# ⚠️ IMPORTANT (For features to work):
- MPESA_CONSUMER_KEY
- MPESA_CONSUMER_SECRET
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- SYSTEM_EMAIL

# 📝 OPTIONAL (But recommended):
- SENDGRID_API_KEY (for email notifications)
- AT_API_KEY (for SMS via Africa's Talking)
- AT_USERNAME (for SMS)
- SENTRY_DSN (for error tracking)
- REDIS_URL (for job queuing)

# ✅ Run this to verify:
node -e "console.log(process.env.DATABASE_URL ? '✅ DATABASE_URL set' : '❌ DATABASE_URL missing')"
```

---

## 🗄️ DATABASE MIGRATION CHECKLIST

```bash
# In Supabase Dashboard SQL Editor, verify each migration ran:

# 1. Check users table
SELECT COUNT(*) FROM users;
# Expected: > 0 (at least schema created)

# 2. Check rooms table exists
SELECT COUNT(*) FROM rooms;
# Expected: Table exists

# 3. Check messages table exists
SELECT COUNT(*) FROM messages;
# Expected: Table exists (from migration 005)

# 4. Check RLS is enabled
SELECT * FROM pg_tables WHERE tablename = 'users';
# Expected: 'rowsecurity' column = true

# 5. Verify indexes exist
SELECT indexname FROM pg_indexes WHERE tablename = 'users';
# Expected: idx_users_email, idx_users_phone, idx_users_google_id, idx_users_role

# 6. Check blocked_users table (for messaging)
SELECT COUNT(*) FROM blocked_users;
# Expected: Table exists (migration 005)
```

---

## 🔑 API ENDPOINT TESTING

### Quick Test with cURL (or Postman)

**1. Health Check**
```bash
curl -X GET http://localhost:3000/health
# Expected: { "status": "UP", "mode": "development", ... }
```

**2. User Profile (requires auth token)**
```bash
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
# Expected: { "id": X, "name": "...", "email": "...", "role": "..." }
```

**3. Search Rooms**
```bash
curl -X GET "http://localhost:3000/api/v1/rooms/search?q=nairobi&price_max=10000"
# Expected: { "data": [...], "count": X }
```

**4. Create Booking (requires auth)**
```bash
curl -X POST http://localhost:3000/api/v1/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "room_id": 1,
    "check_in": "2026-06-15",
    "check_out": "2026-06-20",
    "total_amount": 25000
  }'
# Expected: { "id": X, "status": "pending", ... }
```

**5. Validate Phone Number**
```bash
curl -X GET http://localhost:3000/api/v1/payments/validate-phone/254712345678
# Expected: { "valid": true, "normalized": "254712345678" }
```

---

## 🧪 MANUAL FEATURE TESTING

### Authentication Flow
- [ ] User can register with email
- [ ] User can login with email/password
- [ ] User profile displays correctly
- [ ] User can update profile
- [ ] User can upload profile picture
- [ ] Two-factor authentication can be enabled
- [ ] User can toggle 2FA off
- [ ] Logout works
- [ ] Password reset email received

### Room Management (As Host)
- [ ] User can upgrade to HOST role
- [ ] Host can create new room
- [ ] Host can add multiple images
- [ ] Host can edit room details
- [ ] Host can set price per night
- [ ] Host can publish room
- [ ] Host can unpublish room
- [ ] Published room appears in search
- [ ] Unpublished room doesn't appear
- [ ] Host can delete room

### Search & Filters
- [ ] Search by location works
- [ ] Filter by price range works
- [ ] Filter by date availability works
- [ ] Filter by guest capacity works
- [ ] Room type filter works
- [ ] Multiple filters together work
- [ ] Search results show correct count
- [ ] Room details page loads
- [ ] Host info displays on room page

### Booking Workflow
- [ ] User can select check-in/check-out dates
- [ ] Overlapping dates show as unavailable
- [ ] Booking creation works
- [ ] Booking status shows as "pending"
- [ ] User can see their bookings
- [ ] Host can see incoming bookings
- [ ] Booking status can be updated to "confirmed"
- [ ] User can cancel booking
- [ ] Cancellation reduces available dates
- [ ] Refund is calculated correctly

### Payment Flow
- [ ] Payment page loads
- [ ] Phone number validation works:
  - [ ] Accepts 254712345678 format
  - [ ] Accepts 0712345678 format
  - [ ] Accepts +254712345678 format
  - [ ] Rejects invalid formats
- [ ] Payment initiation works
- [ ] Developer simulation mode accessible
- [ ] Simulated payment creates payment record
- [ ] Invoice can be generated
- [ ] Invoice PDF downloads

### Reviews System
- [ ] User can write review after checkout
- [ ] Rating 1-5 appears as stars
- [ ] Comment saves correctly
- [ ] Review appears on room page
- [ ] Host can see their reviews
- [ ] Admin can hide inappropriate reviews
- [ ] Average rating calculates correctly
- [ ] Review count updates

### Messaging System
- [ ] User can send message (web)
- [ ] Messages appear in conversation list
- [ ] Read status shows
- [ ] User can block another user
- [ ] Blocked user can't send messages
- [ ] Block list shows
- [ ] User can unblock
- [ ] Message search works

### Admin Dashboard
- [ ] Admin can login
- [ ] Admin sees platform stats
- [ ] Admin can view all users
- [ ] Admin can view all bookings
- [ ] Admin can view all payments
- [ ] Admin can deactivate user
- [ ] Deactivated user can't login
- [ ] Admin can reactivate user
- [ ] Admin can hide reviews
- [ ] Admin can view payment analytics

---

## 📊 PERFORMANCE TESTING

### Load Testing (Requires Tool: Apache JMeter / k6)

**Simple k6 Load Test**
```bash
# Install k6: https://k6.io/docs/getting-started/installation/

# Create test file: loadtest.js
import http from 'k6/http';
import { check } from 'k6';

export let options = {
  vus: 100,          // 100 virtual users
  duration: '30s',   // 30 second test
};

export default function () {
  let res = http.get('http://localhost:3000/health');
  check(res, {
    'status is 200': (r) => r.status === 200,
  });
}

# Run:
k6 run loadtest.js
```

### API Response Time Baseline

Test these critical endpoints and note response times:

```bash
# Measure with: time curl -X GET [endpoint]

Endpoint                              | Target | Current
--------------------------------------|--------|----------
/health                               | <100ms | ___
/api/v1/users/profile                | <200ms | ___
/api/v1/rooms/search                 | <300ms | ___
/api/v1/bookings/user                | <300ms | ___
/api/v1/admin/stats                  | <500ms | ___
/api/v1/payments/validate-phone      | <100ms | ___
```

---

## 🔍 BROWSER TESTING

### Desktop Browser Compatibility
```
Chrome Latest
- [ ] All pages load
- [ ] Forms work correctly
- [ ] Animations smooth
- [ ] Images load

Firefox Latest
- [ ] All pages load
- [ ] Forms work correctly
- [ ] Animations smooth
- [ ] Images load

Safari Latest
- [ ] All pages load
- [ ] Forms work correctly
- [ ] Animations smooth
- [ ] Images load
```

### Mobile Browser Testing

**iPhone (Safari)**
- [ ] Pages responsive at 375px width
- [ ] Touch interactions work
- [ ] Keyboard doesn't break layout
- [ ] Images load correctly

**Android (Chrome)**
- [ ] Pages responsive at 360px width
- [ ] Touch interactions work
- [ ] Keyboard doesn't break layout
- [ ] Images load correctly

### Responsive Breakpoints
- [ ] Mobile < 640px: Layout adapts
- [ ] Tablet 640-1024px: Medium layout
- [ ] Desktop > 1024px: Full layout

---

## 🔐 SECURITY TESTING

### Rate Limiting Test
```bash
# Test rate limiting (should get 429 after limit)
for i in {1..100}; do
  curl -X GET http://localhost:3000/api/v1/users/profile \
    -H "Authorization: Bearer token"
done
# Expected: First 500 succeed, rest get 429 Too Many Requests
```

### SQL Injection Test
```bash
# Try to inject SQL - should be rejected
curl -X GET "http://localhost:3000/api/v1/rooms/search?q=1' OR '1'='1"
# Expected: No results or error message, not exposed data
```

### CORS Test
```bash
# Test from different origin
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Origin: https://attacker.com"
# Expected: CORS error (if not whitelisted)
```

### XSS Test
```bash
# Try to inject JavaScript
curl -X POST http://localhost:3000/api/v1/reviews \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{"comment": "<script>alert(1)</script>"}'
# Expected: XSS payload is escaped/sanitized
```

---

## 📱 MOBILE APP TESTING

### Expo Setup & Run
```bash
cd bnb-mobile

# Test iOS (requires Mac)
npm run ios

# Test Android
npm run android

# Test Web
npm run web
```

### Mobile Test Checklist
- [ ] App starts without crashes
- [ ] Login works
- [ ] Can view rooms
- [ ] Search filters work
- [ ] Can create booking
- [ ] Bottom tab navigation works
- [ ] Images load
- [ ] Touch interactions responsive
- [ ] Permissions requested correctly

---

## 📝 INTEGRATION TEST SUITE

```bash
cd bnb-backend

# Run all integration tests
npm run test:integration

# Expected output:
# ✅ USER PROFILE OPERATIONS
#   ✅ Get profile
#   ✅ Update profile
#   ✅ Get stats
# ✅ ROOM MANAGEMENT
#   ✅ Create room
#   ✅ Add images
#   ✅ Publish room
#   ✅ Search
# ✅ BOOKING LIFECYCLE
#   ✅ Check availability
#   ✅ Create booking
#   ✅ Confirm booking
# ✅ REVIEW SYSTEM
#   ✅ Create review
#   ✅ Get reviews
# ✅ ADMIN OPERATIONS
#   ✅ Get stats
#   ✅ User management
```

---

## ✅ FINAL CHECKLIST BEFORE LAUNCH

### Code Quality
- [ ] Backend builds without errors
- [ ] Frontend builds without errors
- [ ] No TypeScript compilation errors
- [ ] No critical linting errors
- [ ] All tests pass

### Database
- [ ] All 7 migrations applied
- [ ] Tables created successfully
- [ ] RLS policies enabled
- [ ] Indexes created
- [ ] Test data seeded
- [ ] Backups configured

### Configuration
- [ ] All critical environment variables set
- [ ] Database connection string verified
- [ ] Supabase project linked
- [ ] API keys obtained (M-Pesa, Cloudinary)
- [ ] Frontend API URL configured
- [ ] Backend deployed and responding

### Security
- [ ] No API keys in code
- [ ] Environment variables secured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation working
- [ ] RLS policies tested
- [ ] JWT tokens validating

### Performance
- [ ] Health check endpoint responding < 100ms
- [ ] API endpoints responding < 500ms
- [ ] Database queries using indexes
- [ ] Images loading and cached
- [ ] No console errors or warnings

### Testing
- [ ] Integration tests passing
- [ ] Manual feature testing complete
- [ ] Security tests passed
- [ ] Mobile app functional
- [ ] Browser compatibility verified

### Documentation
- [ ] Deployment guide ready
- [ ] Environment variables documented
- [ ] Known issues listed
- [ ] Troubleshooting guide prepared
- [ ] Release notes written

---

## 🚨 COMMON ISSUES & FIXES

### Issue: "Cannot find module" errors
**Fix**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: Environment variables not loading
**Fix**:
```bash
# Copy example env
cp .env.example .env.local

# Verify variables
echo "DATABASE_URL: $DATABASE_URL"
echo "SUPABASE_URL: $SUPABASE_URL"
```

### Issue: Database connection fails
**Fix**:
```bash
# Test Supabase connection
curl https://[your-project].supabase.co

# Verify credentials in .env
# Run migrations manually in Supabase SQL editor
```

### Issue: M-Pesa payment fails
**Fix**:
```bash
# Verify credentials in .env
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret

# Test with simulation endpoint first
curl -X POST http://localhost:3000/api/v1/payments/simulate
```

### Issue: Images not uploading
**Fix**:
```bash
# Verify Cloudinary credentials
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Test upload endpoint
curl -X POST http://localhost:3000/api/v1/cloudinary/signature
```

---

## 📞 SUPPORT CONTACTS

For issues during testing:

| Issue | Resource |
|-------|----------|
| Supabase | https://supabase.com/docs |
| M-Pesa | Safaricom business team |
| Cloudinary | https://cloudinary.com/console |
| Next.js | https://nextjs.org/docs |
| Express.js | https://expressjs.com/en/api.html |
| React Native/Expo | https://docs.expo.dev |

---

**Last Updated**: June 3, 2026
**Status**: Ready for Testing
**Next Step**: Run this checklist before deploying
