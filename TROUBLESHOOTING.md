# 🆘 TROUBLESHOOTING GUIDE

**Status**: Common issues and solutions
**Last Updated**: June 3, 2026

---

## 🔴 CRITICAL ISSUES

### Issue 1: Build Fails with TypeScript Errors

**Error Message**:
```
✖ Build failed
└─ TypeScript error at src/app.ts:123
   Cannot find name 'xyz'
```

**Solution**:

```bash
# Step 1: Check locally
npm run type-check

# Step 2: Fix the error (usually missing import)
# Example: Add missing import at top of file
import { xyz } from './utils'

# Step 3: Verify fix
npm run type-check  # Should pass

# Step 4: Rebuild
npm run build       # Should succeed

# Step 5: Push to GitHub
git add .
git commit -m "Fix TypeScript error"
git push origin main

# Step 6: Railway will auto-redeploy
```

---

### Issue 2: Cannot Connect to Database

**Error Message**:
```
Error: connect ECONNREFUSED 127.0.0.1:5432
  Cannot connect to database
  FATAL: no pg_hba.conf entry for host...
```

**Cause**: `DATABASE_URL` is wrong or not set in Railway

**Solution**:

```bash
# Step 1: Check DATABASE_URL is correct
echo $DATABASE_URL  # Should show postgresql://...

# Step 2: Verify in Railway
# 1. Go to Railway dashboard
# 2. Click Variables tab
# 3. Check DATABASE_URL is there
# 4. Make sure it hasn't been truncated

# Step 3: Get fresh DATABASE_URL
# 1. Go to Supabase dashboard
# 2. Settings → Database → Connection pooler
# 3. Copy the full connection string
# 4. Update in Railway variables

# Step 4: Redeploy
# In Railway: Deployments → Redeploy latest
```

---

### Issue 3: M-Pesa Payment Fails

**Error Message**:
```
Error: Invalid credentials
Safaricom request failed: 401 Unauthorized
Status: FAILED
```

**Cause**: M-Pesa credentials are wrong or sandbox not activated

**Solution**:

```bash
# Step 1: Verify credentials
echo $MPESA_CONSUMER_KEY
echo $MPESA_CONSUMER_SECRET
echo $MPESA_PASSKEY

# Step 2: Check Safaricom dashboard
# 1. Go to https://developer.safaricom.co.ke/
# 2. Login to your account
# 3. Go to My Applications → Your app
# 4. Check status is "Active" (green)
# 5. Copy credentials again carefully

# Step 3: For sandbox, use test number
# 1. Go to Test Credentials section
# 2. Get test phone number (e.g., +254708374149)
# 3. Use in payment test

# Step 4: Update credentials in Railway
# 1. Go to Variables
# 2. Update MPESA_CONSUMER_KEY (copy-paste from Safaricom)
# 3. Update MPESA_CONSUMER_SECRET
# 4. Update MPESA_PASSKEY
# 5. Save and redeploy
```

---

### Issue 4: Environment Variables Not Working

**Error Message**:
```
Error: process.env.SUPABASE_URL is undefined
TypeError: Cannot read property 'split' of undefined
```

**Cause**: Environment variable not set in Railway

**Solution**:

```bash
# Step 1: List missing variables in Railway
# 1. Go to Railway dashboard
# 2. Variables tab
# 3. Look for any empty or missing variables

# Step 2: Add the missing variable
# In Railway Variables editor:
# SUPABASE_URL=https://your-project.supabase.co

# Step 3: Check for typos
# Frontend variables must start with NEXT_PUBLIC_
# Backend can be any name

# Step 4: Redeploy after adding
# Click Deployments → Redeploy latest
# Wait for deployment to complete

# Step 5: Check logs
# Logs tab → Should not show "undefined" errors
```

---

### Issue 5: Frontend Cannot Call Backend

**Error Message**:
```
GET http://localhost:4000/api/v1/health 404 (Not Found)
CORS error: Cross-Origin Request Blocked
```

**Cause**: Backend URL is wrong or backend not running

**Solution**:

```bash
# Step 1: Check backend is running
curl https://your-railway-url/health

# Should return:
{"status":"ok","uptime":"..."}

# Step 2: Update frontend URL
# In .env.local or Vercel Variables:
NEXT_PUBLIC_API_URL=https://your-railway-backend-url

# Step 3: Clear browser cache
# Ctrl+Shift+Delete → Clear all
# Then reload page

# Step 4: Check backend logs
# In Railway: Logs tab
# Look for any error messages

# Step 5: Test endpoint manually
curl https://your-railway-backend-url/api/v1/health
```

---

## 🟡 COMMON ISSUES

### Issue 6: Cloudinary Upload Fails

**Error Message**:
```
Error: Invalid credentials
Cloudinary API error: 401 Unauthorized
Upload failed
```

**Cause**: Cloud name or API key is wrong

**Solution**:

```bash
# Step 1: Verify Cloudinary credentials
# 1. Go to Cloudinary dashboard
# 2. Settings → Account
# 3. Copy Cloud name (NOT project name!)

# Step 2: Update credentials
# CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
# (Not: "My Project" or "user-123")
# Should be: "user123" or similar

# Step 3: In Railway Variables:
# Update CLOUDINARY_CLOUD_NAME
# Update CLOUDINARY_API_KEY
# Update CLOUDINARY_API_SECRET

# Step 4: Test locally first
const cloudinary = require('cloudinary').v2
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})
cloudinary.api.ping((err, res) => {
  console.log(err || res)
})

# Step 5: If works locally, redeploy to Railway
```

---

### Issue 7: Supabase Query Times Out

**Error Message**:
```
Error: Query timeout
PostgreSQL: Connection timeout after 30s
Timeout waiting for database response
```

**Cause**: Database is under heavy load or connection limit reached

**Solution**:

```bash
# Step 1: Check active connections
# In Supabase dashboard → Inspect
# Look for: Active connections and connection pool

# Step 2: If many connections:
# Use connection pooler mode
# In Supabase → Settings → Database
# Connection pooler → Session or Transaction mode

# Step 3: Optimize slow queries
# In Supabase → Logs
# Look for slow queries (> 1s)
# Add indexes to frequently queried columns

# Step 4: Check for N+1 queries
# Load one user:
SELECT * FROM users WHERE id = 1;  -- 1 query

# Don't do this:
SELECT * FROM users;  -- all users
# Then for each user:
SELECT * FROM profiles WHERE user_id = 1;  -- N more queries

# Step 5: Upgrade Supabase plan if needed
# Supabase dashboard → Settings → Billing
# Current plan may have connection limits
```

---

### Issue 8: Login Not Working

**Error Message**:
```
Error: Invalid email or password
401 Unauthorized
Cannot authenticate user
```

**Cause**: User not created or credentials wrong

**Solution**:

```bash
# Step 1: Verify user exists
# In Supabase dashboard → Authentication → Users
# Look for your test email

# Step 2: If user doesn't exist, create one
cd bnb-backend
npm run seed:dev-users

# This creates:
# client.test@bnb.app
# host.test@bnb.app
# admin.test@bnb.app

# Step 3: Check password is correct
# Default password from: SUPABASE_TEST_USER_PASSWORD env var
# Or create new user with known password

# Step 4: Check Supabase auth is working
curl -X POST https://your-supabase-url/auth/v1/token \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "grant_type": "password"
  }'

# Should return access_token

# Step 5: If authentication fails, reset password
# In Supabase dashboard
# → Users → Click user → Reset password
# → Send reset link email
```

---

### Issue 9: No Migrations Applied

**Error Message**:
```
Error: Relation "users" does not exist
PostgreSQL: 42P01 - relation "rooms" does not exist
```

**Cause**: Database migrations haven't been run

**Solution**:

```bash
# Step 1: Check migrations exist
ls -la bnb-backend/migrations/

# Should show 7 files:
# 001_enforce_auth_constraints.sql
# 002_add_admin_features.sql
# ...
# 007_add_notifications.sql

# Step 2: Deploy migrations
npm run supabase:db:push

# Step 3: Verify in Supabase
# 1. Go to Supabase dashboard
# 2. SQL Editor
# 3. SELECT * FROM information_schema.tables
# WHERE table_schema='public'
# 4. Should show 15+ tables

# Step 4: If not applied, manually run
# 1. Go to SQL Editor
# 2. Open each migration file (bnb-backend/migrations/*.sql)
# 3. Copy entire content
# 4. Paste in SQL Editor
# 5. Click Execute
# 6. Repeat for each file in order (001, 002, 003, ...)
```

---

### Issue 10: Emails Not Sending

**Error Message**:
```
Error: Unable to send email
SendGrid: Invalid sender email
Email delivery failed
```

**Cause**: SendGrid not configured or sender email not verified

**Solution**:

```bash
# Step 1: Verify SendGrid setup
# 1. Go to SendGrid dashboard
# 2. Settings → Sender Authentication
# 3. Verify sender email is listed
# 4. Click on it and verify it's confirmed

# Step 2: Check API key
# 1. Settings → API Keys
# 2. Copy key again
# 3. Update in Railway Variables: SENDGRID_API_KEY
# 4. Make sure it starts with "SG."

# Step 3: Test email sending
# Via API:
curl -X POST "https://api.sendgrid.com/v3/mail/send" \
  -H "Authorization: Bearer $SENDGRID_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "personalizations": [{
      "to": [{"email": "your@email.com"}]
    }],
    "from": {"email": "noreply@yourdomain.com"},
    "subject": "Test",
    "content": [{"type": "text/plain", "value": "Test"}]
  }'

# Step 4: Check Railway logs
# Logs tab → Filter for "email"
# Look for any error messages

# Step 5: If still failing, use SMTP instead
# In .env:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

---

## 🟢 MINOR ISSUES

### Issue 11: Images Not Loading

**Error**: Images show 404 or broken image icon

**Solution**:
```bash
# Step 1: Check Cloudinary cloud name
# In .env or Railway:
NEXT_PUBLIC_CLOUDINARY_CLOUD=correct_cloud_name

# Step 2: Check image URLs
# Should be: https://res.cloudinary.com/your-cloud/...
# Not: https://res.cloudinary.com/My%20Project/...

# Step 3: Test image upload
# In app, upload a new image
# Check Cloudinary dashboard → Media Library
# Image should appear there

# Step 4: Clear browser cache
# Ctrl+Shift+Delete → Clear all → Reload
```

---

### Issue 12: Search Not Working

**Error**: No results when searching, or very slow search

**Solution**:
```bash
# Step 1: Check indexes exist
# In Supabase SQL Editor:
SELECT * FROM pg_indexes WHERE tablename='rooms';

# Should show indexes on:
# - location
# - price
# - available_dates

# Step 2: Verify data exists
SELECT COUNT(*) FROM rooms;

# Should return > 0

# Step 3: Test search query locally
SELECT * FROM rooms
WHERE available = true
AND price <= 5000
AND price >= 1000
LIMIT 10;

# Step 4: If slow, add indexes
CREATE INDEX idx_rooms_price ON rooms(price);
CREATE INDEX idx_rooms_location ON rooms(location);
CREATE INDEX idx_rooms_available ON rooms(available);
```

---

### Issue 13: Mobile App Won't Connect

**Error**: App says "Cannot connect to server"

**Solution**:
```bash
# Step 1: Check backend URL in mobile .env
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1

# For production:
EXPO_PUBLIC_API_BASE_URL=https://your-railway-url/api/v1

# Step 2: Test API from phone browser
# Open phone browser
# Go to: https://your-railway-url/health
# Should show: {"status":"ok"}

# Step 3: Check CORS configuration
# Backend should have:
res.header('Access-Control-Allow-Origin', '*')

# Step 4: Rebuild mobile app
cd bnb-mobile
npm start

# Then select platform and rebuild
```

---

### Issue 14: Admin Dashboard Empty

**Error**: Admin dashboard loads but no data shown

**Solution**:
```bash
# Step 1: Check you're logged in as admin
# Profile → Role should show "ADMIN"

# Step 2: Check admin users exist
# In Supabase:
SELECT * FROM profiles WHERE role = 'ADMIN';

# Step 3: Create admin user if missing
# Via SQL:
UPDATE profiles
SET role = 'ADMIN'
WHERE email = 'admin@example.com';

# Step 4: Check API permissions
# Should be getting /admin/stats endpoint
curl https://your-backend/api/v1/admin/stats \
  -H "Authorization: Bearer $AUTH_TOKEN"

# Step 5: Check RLS policies
# Supabase → Authentication → Policies
# Admin policies should allow access
```

---

### Issue 15: Tests Failing

**Error**: `npm test` shows failures

**Solution**:
```bash
# Step 1: Run tests locally
cd bnb-backend
npm test

# Step 2: Check which test fails
# Each test should output PASS/FAIL

# Step 3: Debug the test
# Add console.log statements
// src/services/user.service.ts
console.log('Creating user:', email);
const user = await createUser(email);
console.log('User created:', user);

# Step 4: Run single test
npm test -- --testNamePattern="test name"

# Step 5: Check test setup
# Ensure Supabase URL and keys are set
echo $SUPABASE_URL
echo $SUPABASE_ANON_KEY

# Step 6: If still failing, skip for now
# Can fix tests after launch (for MVP)
```

---

## 📋 VERIFICATION CHECKLIST

Before calling something "broken", verify:

```bash
# 1. Is the service actually down?
curl -I https://your-service-url
# Should return 200 (not 502, 503, etc.)

# 2. Are environment variables set?
echo $SUPABASE_URL
echo $MPESA_CONSUMER_KEY
# Should not be empty

# 3. Are credentials valid?
# Log into that service's dashboard
# Verify credentials match

# 4. Is the code deployed?
# In Railway/Vercel, check Deployments
# Is the latest commit deployed?

# 5. Can I reach any endpoint?
curl https://your-backend-url/health
# Should respond (any response = good)

# 6. Are there errors in logs?
# Go to Logs tab
# Scroll through for red/error text
```

---

## 🔗 ESCALATION PATH

If you can't fix it:

```
1. Check this troubleshooting guide (5 min)
2. Run verification scripts (5 min)
3. Check relevant docs (ENVIRONMENT_SETUP.md, etc.)
4. Check service dashboards (Railway, Supabase, etc.)
5. Google the exact error message (10 min)
6. Contact service support:
   - Railway: railway.app/support
   - Supabase: supabase.com/support
   - Safaricom: dev-support@safaricom.co.ke
7. Post on dev community (GitHub Discussions, etc.)
```

---

## 📞 QUICK REFERENCE

| Problem | Quick Fix |
|---------|-----------|
| Build fails | Run `npm run build` locally to find error |
| No database | Check DATABASE_URL set and Supabase online |
| Endpoints 404 | Check backend is running: `curl /health` |
| Frontend can't reach API | Update NEXT_PUBLIC_API_URL to backend URL |
| Payments fail | Check M-Pesa credentials and sandbox status |
| Images broken | Verify CLOUDINARY_CLOUD_NAME correct |
| Login fails | Create test user: `npm run seed:dev-users` |
| Emails not sent | Verify SendGrid API key and sender email |
| Tests failing | Run locally: `npm test` |
| Out of memory | Upgrade plan or reduce dataset |

---

**Still stuck?**
1. Check IMPLEMENTATION_COMPLETE.md
2. Review error message carefully
3. Check service status pages online
4. Reach out to relevant support team

**You've got this! 💪**
