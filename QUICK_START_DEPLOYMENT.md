# ⚡ QUICK START DEPLOYMENT (One Page)

**Status**: 🟢 Ready to deploy
**Platform**: Railway
**Time**: 40 minutes

---

## 📋 PREREQUISITES

✅ Run this first:
```bash
./scripts/pre-deployment-checklist.sh
```

Must pass all checks before proceeding.

---

## 🚀 DEPLOY IN 4 STEPS

### STEP 1: Push to GitHub (5 min)

```bash
cd c:\Dev\AIRBnB

# Initialize/update git
git init
git add .
git commit -m "AIRBnB deployment ready"

# Create repo at github.com/new
# Then push:
git remote add origin https://github.com/YOU/airbnb.git
git branch -M main
git push -u origin main
```

### STEP 2: Create Railway Project (10 min)

```
1. Go to railway.app
2. Sign up with GitHub
3. Click "+ New Project"
4. Select your GitHub repo
5. Click "Deploy now"
6. Wait for build to complete (3-5 min)
```

### STEP 3: Add Environment Variables (15 min)

In Railway dashboard → Variables tab:

```
NODE_ENV=production
PORT=4000
SUPABASE_URL=https://your-ref.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=postgresql://...
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_PASSKEY=your_passkey
MPESA_SHORTCODE=174379
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
JWT_SECRET=your_secret_32_chars_min
SENDGRID_API_KEY=your_key
FRONTEND_URL=http://localhost:3000
```

Railway auto-redeploys when variables change ✅

### STEP 4: Deploy Database (10 min)

```bash
cd c:\Dev\AIRBnB

# Deploy migrations
npm run supabase:db:push

# Seed test users
cd bnb-backend
npm run seed:dev-users
```

---

## ✅ VERIFY DEPLOYMENT

```bash
# Get your Railway URL (shown in dashboard)
BACKEND_URL="https://your-railway-url"

# Test health
curl $BACKEND_URL/health

# Expected: {"status":"ok","uptime":"..."}
```

---

## 🎉 DONE!

Your backend is live at: `https://your-railway-url`

**Next**:
- Test endpoints
- Deploy frontend to Vercel (optional)
- Invite beta testers
- Monitor logs

---

## 🆘 QUICK TROUBLESHOOTING

| Error | Fix |
|-------|-----|
| `Build failed` | Fix locally: `npm run build`, then push |
| `Cannot connect to DB` | Check DATABASE_URL in Railway variables |
| `undefined variable` | Add missing env var to Railway, redeploy |
| `404 Not Found` | Check backend service is running (Railway Logs) |

---

**⏱️ Total Time**: ~40 minutes | **Status**: ✅ Production Ready
