# 🚀 DEPLOYMENT RUNBOOK

**Last Updated**: June 3, 2026
**Status**: Production-Ready
**Time to Deploy**: ~40 minutes
**Platform**: Railway (Recommended)

---

## 🎯 QUICK DECISION TREE

**I want to deploy...**

- **Fast & Simple** → Use Railway (this guide) ⭐
- **Separate Frontend/Backend** → Vercel + Railway → See [DEPLOYMENT_OPTIONS.md](DEPLOYMENT_OPTIONS.md)
- **Maximum Control** → Docker + AWS/GCP/Azure → See [DEPLOYMENT_OPTIONS.md](DEPLOYMENT_OPTIONS.md)

---

## ✅ PRE-DEPLOYMENT CHECKLIST

Before starting, verify:

```bash
# Run final verification
./scripts/pre-deployment-checklist.sh
```

You must have:

- [ ] ✅ All code builds successfully
- [ ] ✅ All environment variables configured
- [ ] ✅ All credentials obtained (Supabase, M-Pesa, Cloudinary, etc.)
- [ ] ✅ Git repository initialized
- [ ] ✅ GitHub account created

**If any checks fail, go back and fix before proceeding.**

---

## 📋 DEPLOYMENT STEPS

### STEP 1: Prepare GitHub Repository (5 minutes)

#### 1.1: Initialize Git (if not already done)

```bash
cd $PROJECT_ROOT

# Check if git already initialized
ls -la | grep .git

# If not, initialize
git init
git add .
git commit -m "Initial commit: AIRBnB platform ready for deployment"
```

#### 1.2: Create GitHub Repository

1. Go to https://github.com/new
2. Enter repository name: `airbnb` (or your name)
3. Choose: Public or Private (Private recommended)
4. Click **Create repository**
5. Copy the repository URL

#### 1.3: Push Code to GitHub

```bash
# Add remote origin
git remote add origin https://github.com/YOUR_USERNAME/airbnb.git

# Rename branch to main if needed
git branch -M main

# Push to GitHub
git push -u origin main

# Verify
git remote -v
```

**✅ Success**: Code is now on GitHub

---

### STEP 2: Create Railway Account (5 minutes)

#### 2.1: Sign Up

1. Go to https://railway.app/
2. Click **Sign up**
3. Choose: GitHub (easiest) or Email
4. Authorize Railway to access your GitHub

#### 2.2: Verify Email

Check your email and verify account

**✅ Success**: Railway account is active

---

### STEP 3: Create Railway Project (10 minutes)

#### 3.1: Create New Project

1. Go to https://railway.app/dashboard
2. Click **+ New Project**
3. Click **Deploy from GitHub repo**
4. Search for and select your repository
5. Click **Deploy now**

**Note**: First deploy will show build progress

#### 3.2: Wait for Initial Deploy

Railway will:
- Clone your repository
- Detect Node.js/Next.js
- Build your application
- Start services

**⏳ This takes 3-5 minutes**

You'll see:
```
✓ Building...
✓ Deploying...
✓ Running
```

#### 3.3: View Your Project

Once running, go to **Deployments** tab

You'll see:
- **Service**: Your app name
- **Status**: Running (green)
- **URL**: `https://your-app-name.up.railway.app`

**✅ Success**: Backend is deployed!

---

### STEP 4: Configure Environment Variables (10 minutes)

#### 4.1: Add Environment Variables

1. In Railway dashboard, click **Variables** tab
2. Click **+ Add Variable**
3. Copy all from `bnb-backend/.env` except secrets

**Critical variables** (must add):

```bash
NODE_ENV=production
PORT=4000
SUPABASE_URL=your_value
SUPABASE_ANON_KEY=your_value
SUPABASE_SERVICE_ROLE_KEY=your_value
DATABASE_URL=your_value
MPESA_CONSUMER_KEY=your_value
MPESA_CONSUMER_SECRET=your_value
MPESA_PASSKEY=your_value
MPESA_SHORTCODE=174379
CLOUDINARY_CLOUD_NAME=your_value
CLOUDINARY_API_KEY=your_value
CLOUDINARY_API_SECRET=your_value
JWT_SECRET=your_value
```

#### 4.2: Add Variables in Railway

For each variable:
1. Click **New Variable**
2. Paste: `NAME=VALUE` format
3. Click **Add**

Or use **Raw editor**:
```
NODE_ENV=production
PORT=4000
...
```

#### 4.3: Verify Variables

- [ ] All required variables added
- [ ] No typos in names
- [ ] All secrets are proper values

**✅ Success**: Environment configured

---

### STEP 5: Deploy Database Migrations (5 minutes)

#### 5.1: Connect to Supabase

```bash
# From local machine
cd $PROJECT_ROOT

# Ensure Supabase is linked
npx supabase link --project-ref <YOUR_PROJECT_REF>

# Or check existing link
cat .supabase/config.json
```

#### 5.2: Run Migrations

```bash
# Deploy all migrations to Supabase
npm run supabase:db:push

# Or manually via Supabase dashboard:
# 1. Go to Supabase → SQL Editor
# 2. Open each migration file (001, 002, 003, ..., 007)
# 3. Copy-paste and execute in order
```

#### 5.3: Seed Test Users (Optional)

```bash
cd bnb-backend

# Create test accounts
npm run seed:dev-users

# Check if created
npm run supabase:list-users
```

**✅ Success**: Database is ready

---

### STEP 6: Test Backend Deployment (5 minutes)

#### 6.1: Get Your Backend URL

In Railway:
1. Go to **Deployments**
2. Click your service
3. Look for **URL** (e.g., `https://airbnb-backend-xyz.up.railway.app`)

#### 6.2: Test API Health

```bash
# Replace with your actual URL
curl https://your-railway-url/health

# Expected response
{"status":"ok","uptime":"..."}
```

#### 6.3: Test Database Connection

```bash
# Test one endpoint
curl -X GET https://your-railway-url/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_TEST_TOKEN"
```

**✅ Success**: Backend is working!

---

### STEP 7: Deploy Frontend (Optional - for full-stack)

If deploying frontend separately:

#### 7.1: Create Vercel Account

1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel

#### 7.2: Import Frontend Project

1. Click **New Project**
2. Select your GitHub repository
3. Set **Root Directory** to `./` (if monorepo)
4. Add environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_value
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_value
NEXT_PUBLIC_API_URL=https://your-railway-backend-url
NEXT_PUBLIC_CLOUDINARY_CLOUD=your_value
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_value
```

5. Click **Deploy**

#### 7.3: Wait for Deploy

Vercel builds and deploys automatically

You'll get a URL like: `https://your-app.vercel.app`

**✅ Success**: Frontend is deployed!

---

### STEP 8: Post-Deployment Verification (5 minutes)

#### 8.1: Health Checks

```bash
# Backend health
curl https://your-backend-url/health

# Frontend accessibility
curl https://your-frontend-url

# Database connection via API
curl https://your-backend-url/api/v1/health
```

#### 8.2: Test Key Flows

**Test Login**:
1. Go to your frontend URL
2. Click "Sign up"
3. Enter email and password
4. Should receive verification email

**Test Booking**:
1. Login as user
2. Search for a room
3. Try to book
4. Should see payment prompt

**Test Payment**:
1. In checkout, use M-Pesa simulation mode
2. Enter test phone number
3. Should see payment success/failure

#### 8.3: Monitor Logs

**In Railway**:
1. Go to **Logs** tab
2. Watch for any errors
3. Address issues immediately

**In Vercel** (if frontend):
1. Go to **Deployments** → **Current**
2. Check build logs
3. Check runtime logs

**✅ Success**: All systems operational!

---

## 🎓 MONITORING & MAINTENANCE

### Weekly Checks

```bash
# Check backend health
curl https://your-backend-url/health

# Check deployment logs
# In Railway: Logs tab
# In Vercel: Deployments → Logs
```

### Update Environment Variables

If you need to change variables:

**In Railway**:
1. Go to Variables tab
2. Edit the value
3. Click save
4. App automatically redeploys

**In Vercel**:
1. Go to Settings → Environment Variables
2. Edit or add
3. Redeploy

### Roll Back Deployment

**If something breaks**:

**In Railway**:
1. Go to Deployments
2. Click previous working deployment
3. Click **Redeploy**

**In Vercel**:
1. Go to Deployments
2. Click previous version
3. Click **Promote to Production**

---

## 🆘 TROUBLESHOOTING

### Backend Won't Deploy

**Error**: `Build failed`

**Solution**:
```bash
# Check build locally first
npm run build
npm run type-check

# If it fails locally, fix the error
# Then push to GitHub and redeploy
```

### Environment Variables Not Working

**Error**: `undefined is not a function`

**Solution**:
1. Go to Railway Variables tab
2. Verify all variables are there
3. Check for typos
4. Restart deployment: go to Deployments → Redeploy

### Database Connection Failed

**Error**: `Cannot connect to database`

**Solution**:
1. Check DATABASE_URL is correct in Railway
2. Verify Supabase project is active
3. Test connection locally:
   ```bash
   psql $DATABASE_URL -c "SELECT 1"
   ```

### M-Pesa Payments Not Working

**Error**: `Safaricom request failed`

**Solution**:
1. Check MPESA credentials in Railway
2. Verify M-Pesa app is active in Safaricom console
3. Test in sandbox first
4. Check callback URL is correct

### Cloudinary Upload Fails

**Error**: `Upload failed`

**Solution**:
1. Check CLOUDINARY_* variables in Railway
2. Verify cloud name is not project name
3. Test upload locally first

---

## 📊 DEPLOYMENT SUCCESS CHECKLIST

After deployment, verify:

- [ ] ✅ Backend URL is accessible
- [ ] ✅ Frontend loads without errors
- [ ] ✅ Can login with test account
- [ ] ✅ Can create/view listings
- [ ] ✅ Can make a booking
- [ ] ✅ Payment flow works (simulation)
- [ ] ✅ Can leave reviews
- [ ] ✅ Can send messages
- [ ] ✅ Admin dashboard accessible
- [ ] ✅ All API endpoints respond
- [ ] ✅ Database queries complete in < 1s
- [ ] ✅ No errors in logs
- [ ] ✅ Images upload and display

---

## 📞 SUPPORT & ESCALATION

| Issue | Contact | Time |
|-------|---------|------|
| Railway deployment | Railway support | 24 hours |
| Vercel deployment | Vercel support | 1 hour |
| M-Pesa issue | Safaricom | 2-4 hours |
| Supabase issue | Supabase | 24 hours |
| Custom code bug | Your team | ASAP |

---

## 🎉 YOU'RE LIVE!

**Congratulations!** Your AIRBnB platform is now deployed and live.

### Next Steps:

1. **Invite beta testers**: Send your URLs to 50-100 testers
2. **Monitor closely**: Watch logs for errors daily
3. **Gather feedback**: Note bugs and feature requests
4. **Plan iteration**: Prioritize fixes for next week
5. **Scale up**: Add more users gradually (load test first)

---

## 💾 IMPORTANT: BACKUPS

**Protect your data**:

```bash
# Backup Supabase database
# 1. Go to Supabase dashboard
# 2. Settings → Backups → Download backup

# Backup environment variables
# Keep .env files in secure location (NOT in git!)
# Export to secure storage:
env > .env.backup-$(date +%Y%m%d).txt
```

---

**🎯 DEPLOYMENT COMPLETE**

Your platform is ready for users. Monitor closely and iterate based on feedback!
