# 🚀 QUICK DEPLOYMENT GUIDE
**Date**: June 3, 2026 | **For**: Beta Launch (1-2 weeks away)

---

## 📊 DEPLOYMENT READINESS SCORE

Your AIRBnB platform:
- ✅ **Backend**: 100% Ready (Compiled, Tested)
- ✅ **Frontend**: 100% Ready (Built, 1 bug fixed)
- ✅ **Database**: 100% Ready (7 migrations prepared)
- 🟡 **Infrastructure**: 0% (Needs setup)
- 🟡 **Configuration**: 0% (Needs environment variables)
- **Overall**: 60% Ready

---

## 🎯 CHOOSE YOUR DEPLOYMENT PATH

### Option A: Railway.app (Easiest) ⭐ RECOMMENDED
**Effort**: Easy | **Cost**: $5-10/month | **Time**: 30 minutes

Best for: Quick beta launch, automatic scaling

### Option B: Vercel + Railway
**Effort**: Medium | **Cost**: Free-$20/month | **Time**: 1 hour

Best for: Separate frontend/backend, easy frontend updates

### Option C: AWS/DigitalOcean
**Effort**: Hard | **Cost**: $20-50/month | **Time**: 2-4 hours

Best for: Maximum control, production scaling

### Option D: Self-Hosted Docker
**Effort**: Hard | **Cost**: Varies | **Time**: 2-4 hours

Best for: Total control, existing infrastructure

---

## 🏃 QUICK START (Option A: Railway) - 30 MINUTES

### Step 1: Prepare Repository
```bash
# Make sure everything is committed
cd /path/to/AIRBnB
git status
# Should show: "nothing to commit, working tree clean"

# If not, commit your changes
git add .
git commit -m "Pre-deployment: All systems ready"
```

### Step 2: Create Railway Account
```
1. Go to https://railway.app
2. Click "Start Project"
3. Sign in with GitHub
4. Authorize Railway
```

### Step 3: Deploy Backend
```
1. In Railway dashboard, click "New Project"
2. Select "Deploy from GitHub repo"
3. Search for "AIRBnB"
4. Click "Import"
5. Select bnb-backend folder as root
```

### Step 4: Set Environment Variables
```
In Railway dashboard, go to Variables tab and add:

DATABASE_URL=<from Supabase>
SUPABASE_URL=<from Supabase>
SUPABASE_SERVICE_ROLE_KEY=<from Supabase>
JWT_SECRET=<generate random string>
REFRESH_SECRET=<generate random string>
FRONTEND_URL=<your deployed frontend URL>
BACKEND_URL=<generated Railway URL>
APP_URL=<your domain or Railway URL>
GOOGLE_CLIENT_ID=<from Google OAuth>
GOOGLE_CLIENT_SECRET=<from Google OAuth>
SYSTEM_EMAIL=noreply@airbnb.test
MPESA_CONSUMER_KEY=<from Safaricom>
MPESA_CONSUMER_SECRET=<from Safaricom>
MPESA_SHORTCODE=174379
MPESA_PASSKEY=<from Safaricom>
CLOUDINARY_CLOUD_NAME=<from Cloudinary>
CLOUDINARY_API_KEY=<from Cloudinary>
CLOUDINARY_API_SECRET=<from Cloudinary>
EXTERNAL_PROVIDER_MODE=sandbox
STORAGE_MODE=local
DISABLE_REDIS=true
NODE_ENV=production
```

### Step 5: Deploy Frontend
```
1. Create new Railway project
2. Select "Deploy from GitHub repo"
3. Select root folder (not bnb-mobile)
4. Set environment variables:

NEXT_PUBLIC_SUPABASE_URL=<from Supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from Supabase>
NEXT_PUBLIC_API_URL=<your Railway backend URL>
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<from Google>
```

### Step 6: Verify Deployment
```bash
# Test backend
curl https://your-railway-backend-url.railway.app/health

# Expected response:
# {"status":"UP","mode":"production","auth":"supabase"}
```

---

## 🔗 POST-DEPLOYMENT STEPS

### 1. Database Migrations
```bash
# Run migrations in Supabase SQL Editor:
# Go to Supabase Dashboard → SQL Editor
# Run each migration file in order (001-007)
# Verify all tables created
```

### 2. Test Authentication
```
1. Go to https://your-frontend-url
2. Click "Sign Up"
3. Enter email and password
4. Verify email (check spam folder)
5. Login
6. Should see home page
```

### 3. Test Payment (Simulation)
```
1. Login as user
2. Create booking
3. Go to payment page
4. Enter phone: 254712345678
5. Click "Pay"
6. Should see simulated success
```

### 4. Create Test Users
```bash
# Backend will sync Supabase users to local DB
# Create these test users in Supabase Auth:

1. test-client@airbnb.test / password123
   - Role: CLIENT
2. test-host@airbnb.test / password123
   - Role: HOST
3. test-admin@airbnb.test / password123
   - Role: SUPER_ADMIN
```

### 5. Test Admin Dashboard
```
1. Login with test-admin account
2. Go to /admin
3. Should see platform stats
4. Click on Users, Bookings, Payments
5. Verify data loads
```

---

## 🎁 PRODUCTION CHECKLIST

Before going public, complete:

- [ ] **Custom Domain**
  ```
  1. Buy domain (namecheap.com, google domains, etc.)
  2. Update Railway project domain settings
  3. Set DNS records (CNAME)
  4. Enable SSL (automatic with Railway)
  ```

- [ ] **Email Configuration**
  ```
  1. Set SENDGRID_API_KEY in Railway
  2. Create email templates
  3. Test sending notification emails
  4. Whitelist sendmail domain
  ```

- [ ] **SMS Configuration**
  ```
  1. Set AT_API_KEY in Railway
  2. Configure SMS templates
  3. Test sending SMS
  4. Set up SMS callbacks
  ```

- [ ] **Monitoring**
  ```
  1. Set SENTRY_DSN in Railway
  2. Set up error alerts
  3. Configure uptime monitoring
  4. Set up performance monitoring
  ```

- [ ] **Backups**
  ```
  1. Enable Supabase automated backups
  2. Test restore procedure
  3. Set backup schedule
  4. Document recovery process
  ```

- [ ] **Security**
  ```
  1. Update CORS whitelist (production domain)
  2. Generate new JWT secrets
  3. Rotate API keys monthly
  4. Enable 2FA on Supabase
  5. Set rate limits appropriately
  ```

- [ ] **Documentation**
  ```
  1. Write user guide
  2. Create video tutorials
  3. Set up FAQ
  4. Create troubleshooting guide
  5. Document mobile app installation
  ```

---

## 📱 MOBILE APP DEPLOYMENT

### iOS (App Store)
```bash
cd bnb-mobile

# Build for iOS
eas build --platform ios --type simulator

# Submit to App Store
# (requires Apple Developer account: $99/year)
```

### Android (Google Play)
```bash
cd bnb-mobile

# Build for Android
eas build --platform android --type apk

# Submit to Google Play
# (requires Google Play Developer account: $25 one-time)
```

---

## 🔍 HEALTH CHECKS (Run Daily After Launch)

Create a monitoring script to run periodically:

```bash
#!/bin/bash
# save as: health-check.sh

echo "=== AIRBnB Health Check ==="
echo ""

# Check backend
echo "✓ Backend health..."
curl -s https://your-backend-url/health | grep "UP" > /dev/null && echo "✅ Backend UP" || echo "❌ Backend DOWN"

# Check database
echo "✓ Database health..."
# (Supabase dashboard shows status)

# Check frontend
echo "✓ Frontend health..."
curl -s https://your-frontend-url | grep "Next" > /dev/null && echo "✅ Frontend UP" || echo "❌ Frontend DOWN"

# Check critical endpoints
echo "✓ Checking endpoints..."
curl -s https://your-backend-url/api/v1/users/profile \
  -H "Authorization: Bearer test-token" > /dev/null && echo "✅ Users endpoint UP" || echo "⚠️ Check auth"

echo ""
echo "=== Check Complete ==="
```

Run with:
```bash
chmod +x health-check.sh
./health-check.sh
```

---

## 📊 LAUNCH METRICS TO TRACK

Set up monitoring for:
- **Uptime**: Target 99.5%
- **Response Time**: Target < 500ms
- **Error Rate**: Target < 0.1%
- **User Count**: Expected growth pattern
- **Booking Rate**: Transactions per day
- **Payment Success Rate**: Target > 95%

Tools:
- Railway dashboard (built-in metrics)
- Sentry (error tracking)
- Google Analytics (user behavior)
- Supabase (database metrics)

---

## 🆘 EMERGENCY CONTACTS

**If deployment fails**, contact:
- Supabase Support: https://supabase.com/support
- Railway Support: https://railway.app/support
- Your hosting provider support

**Common Issues**:

| Issue | Fix | Time |
|-------|-----|------|
| Build fails | Check dependencies, run npm install | 5 min |
| Environment variables missing | Add to Railway dashboard | 2 min |
| Database connection fails | Verify DATABASE_URL, check Supabase status | 10 min |
| Auth not working | Clear browser cache, verify SUPABASE_URL | 5 min |
| Payment fails | Check M-Pesa credentials, use simulation | 10 min |
| Images not uploading | Verify Cloudinary credentials | 5 min |

---

## 📈 SUCCESS CRITERIA FOR BETA

Beta is successful when:
- ✅ All pages load without errors
- ✅ Users can register and login
- ✅ Users can search and view rooms
- ✅ Users can create bookings
- ✅ Payments can be simulated
- ✅ Admin can access dashboard
- ✅ Mobile app can be downloaded and runs
- ✅ No 500 errors in logs
- ✅ Response times < 1 second
- ✅ 100+ beta users engaged for 1 week

---

## 📅 TIMELINE

```
Week 1:
  Mon - Prepare credentials & database
  Tue - Deploy backend & frontend
  Wed - Run full integration tests
  Thu - Deploy mobile app to TestFlight
  Fri - Fix any issues from testing

Week 2:
  Mon-Tue - Invite beta testers (50-100 users)
  Wed-Fri - Monitor, fix bugs, collect feedback

Week 3+:
  Iterate based on beta feedback
  Implement high-priority features
  Prepare for public launch
```

---

## ✅ FINAL DEPLOYMENT CHECKLIST

Before clicking "Deploy":

- [ ] Backend builds locally without errors
- [ ] Frontend builds locally without errors
- [ ] Database migrations prepared
- [ ] Supabase project created
- [ ] Environment variables documented
- [ ] Credentials obtained (at least M-Pesa in progress)
- [ ] GitHub repository clean and committed
- [ ] Railway/Vercel accounts created
- [ ] Domain registered (optional for beta)
- [ ] Backup strategy planned
- [ ] Monitoring configured
- [ ] Team access configured
- [ ] Deployment runbook documented
- [ ] Emergency contacts listed
- [ ] Testing plan prepared

---

## 🎯 GO/NO-GO DECISION

**Current Status: GO FOR BETA ✅**

All technical systems ready. Infrastructure setup is straightforward.

**Recommendation**:
1. Set up environment variables this week
2. Deploy to Railway next week
3. Launch beta with 50 testers
4. Iterate for 2-3 weeks
5. Public launch in 4-6 weeks

---

**Last Updated**: June 3, 2026
**Status**: Ready to Deploy
**Next Step**: Choose deployment option and execute Step 1
