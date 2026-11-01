# Quick Start: Credential Rotation Guide

**Project:** HEARTH  
**Phase:** 1C - Credential Rotation  
**Time Required:** 30-60 minutes  
**Prerequisites:** Access to Railway, Vercel, EAS, and service provider dashboards

---

## Step 1: Generate New Secrets (5 minutes)

### Better Auth Secret
```bash
openssl rand -base64 32
```
Copy output → Save as `BETTER_AUTH_SECRET`

### JWT Secrets
```bash
openssl rand -base64 32
```
Copy output → Save as `JWT_SECRET`

```bash
openssl rand -base64 32
```
Copy output → Save as `REFRESH_SECRET`

---

## Step 2: Neon Database (5 minutes)

1. Visit: https://console.neon.tech
2. Click **"New Project"**
3. Name: `hearth-production` (or your preference)
4. Region: Choose closest to your users (e.g., `aws-us-east-2`)
5. Click **"Create Project"**
6. Copy **two** connection strings:
   - **Pooled connection:** `postgresql://user:pass@ep-xxx-pooler.us-east-2.aws.neon.tech/hearth?sslmode=require`
   - **Direct connection:** `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/hearth?sslmode=require`
7. Save as `DATABASE_URL` (pooled) and `DIRECT_URL` (direct)

---

## Step 3: M-PESA Credentials (5 minutes)

### For Test/Sandbox Mode:
1. Visit: https://developer.safaricom.co.ke
2. Login → My Apps → Select your app
3. Click **"Generate New Keys"**
4. Copy:
   - Consumer Key → Save as `MPESA_CONSUMER_KEY`
   - Consumer Secret → Save as `MPESA_CONSUMER_SECRET`
5. Copy **Lipa Na M-PESA Passkey** → Save as `MPESA_PASSKEY`
6. Shortcode stays: `174379` (sandbox) or your production shortcode

### For Production Mode:
- Follow Safaricom's Go Live checklist
- Use production credentials once approved

---

## Step 4: Service Provider Keys (15 minutes)

### Cloudinary (Image Storage)
1. Visit: https://cloudinary.com/console/settings/security
2. Click **"Regenerate API Secret"**
3. Copy → Save as `CLOUDINARY_API_SECRET`
4. Also copy `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_API_KEY` (unchanged)

### SendGrid (Email)
1. Visit: https://app.sendgrid.com/settings/api_keys
2. Click **"Create API Key"**
3. Name: `Hearth Backend - 2026-10-31`
4. Permissions: **Full Access** (or minimal: Mail Send, Email Activity)
5. Copy → Save as `SENDGRID_API_KEY`
6. ⚠️  **Delete old API key** after verifying new one works

### Africa's Talking (SMS)
1. Visit: https://account.africastalking.com/apps
2. Select your app → Settings → API Key
3. Click **"Generate New API Key"**
4. Copy → Save as `AFRICASTALKING_API_KEY`
5. Username stays: `sandbox` (test) or your production username

### Anthropic (Optional - AI)
1. Visit: https://console.anthropic.com/settings/keys
2. Click **"Create Key"**
3. Name: `Hearth Backend - 2026-10-31`
4. Copy → Save as `ANTHROPIC_API_KEY`

### OpenAI (Optional - AI)
1. Visit: https://platform.openai.com/api-keys
2. Click **"Create new secret key"**
3. Name: `Hearth Backend - 2026-10-31`
4. Copy → Save as `OPENAI_API_KEY`

---

## Step 5: Railway Backend (10 minutes)

1. Visit: https://railway.app/dashboard
2. Select your backend project
3. Go to **Variables** tab
4. Click **"New Variable"** for each:

```env
# Database
DATABASE_URL=postgresql://user:pass@ep-xxx-pooler.us-east-2.aws.neon.tech/hearth?sslmode=require
DIRECT_URL=postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/hearth?sslmode=require

# Authentication
BETTER_AUTH_SECRET=<paste your 32-char base64 secret>
BETTER_AUTH_URL=https://your-backend.railway.app
JWT_SECRET=<paste your JWT secret>
REFRESH_SECRET=<paste your refresh secret>

# Payments
MPESA_CONSUMER_KEY=<paste>
MPESA_CONSUMER_SECRET=<paste>
MPESA_PASSKEY=<paste>
MPESA_ENVIRONMENT=sandbox
MPESA_SHORTCODE=174379
MPESA_CALLBACK_URL=https://your-backend.railway.app/api/v1/payments/callback

# Services
CLOUDINARY_API_SECRET=<paste>
SENDGRID_API_KEY=<paste>
AFRICASTALKING_API_KEY=<paste>

# Optional AI (if using)
ANTHROPIC_API_KEY=<paste>
OPENAI_API_KEY=<paste>

# Other required variables (keep existing values)
NODE_ENV=production
PORT=4000
FRONTEND_URL=https://your-domain.vercel.app
BACKEND_URL=https://your-backend.railway.app
APP_URL=https://your-domain.vercel.app
SYSTEM_EMAIL=system@hearth.app
CLOUDINARY_CLOUD_NAME=<existing value>
CLOUDINARY_API_KEY=<existing value>
SENDGRID_FROM_EMAIL=noreply@hearth.app
AFRICASTALKING_USERNAME=sandbox
DISABLE_REDIS=true
```

5. Click **"Deploy"** (Railway will restart with new variables)

---

## Step 6: Vercel Web (5 minutes)

1. Visit: https://vercel.com/dashboard
2. Select your web project → Settings → Environment Variables
3. Add or update for **Production**:

```env
NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api/v1
NEXT_PUBLIC_AUTH_URL=https://your-backend.railway.app
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NEXT_PUBLIC_ENV=production
```

4. Click **"Save"**
5. Redeploy: Deployments → Latest → **"Redeploy"**

---

## Step 7: EAS Mobile (5 minutes)

1. Open terminal in `bnb-mobile/` directory
2. Create temporary production env file:

```bash
cd bnb-mobile
cat > .env.production << 'EOF'
EXPO_PUBLIC_ENV=production
EXPO_PUBLIC_APP_NAME=Hearth
EXPO_PUBLIC_API_BASE_URL=https://your-backend.railway.app/api/v1
EXPO_PUBLIC_AUTH_URL=https://your-backend.railway.app
EOF
```

3. Push secrets to EAS:

```bash
eas secret:push --scope project --env-file .env.production
```

4. **Immediately delete** the temporary file:

```bash
rm .env.production
```

5. Build new app version:

```bash
eas build --platform all --profile production
```

---

## Step 8: Verification (10 minutes)

### Backend Health Check
```bash
# Test backend is running
curl https://your-backend.railway.app/health

# Check Railway logs
railway logs --tail
# Look for: "✓ Database connected" or similar success message
```

### Database Connection Test
```bash
# SSH into Railway container (if needed)
railway run bash
npx prisma db pull  # Should connect to Neon successfully
exit
```

### Web Test
1. Visit: https://your-domain.vercel.app
2. Try to sign up or login
3. Check browser console for errors
4. Open Vercel deployment logs

### Mobile Test
1. Install new build on test device
2. Try to sign up or login
3. Check EAS build logs if issues

---

## Step 9: Deactivate Old Credentials (5 minutes)

### Supabase
1. Visit: https://app.supabase.com/project/your-project/settings/api
2. Click **"Reset Service Role Key"** (or delete project after data migration)

### SendGrid
1. Visit: https://app.sendgrid.com/settings/api_keys
2. Find old key → **Delete**

### M-PESA
- Old keys automatically invalidated when new ones generated

### Africa's Talking
1. Visit app settings
2. Confirm old key replaced

### Cloudinary/AI Keys
- Old keys automatically invalidated when regenerated

---

## Troubleshooting

### Backend Won't Start
```bash
# Check Railway logs
railway logs --tail

# Common issues:
# - DATABASE_URL format incorrect (missing ?sslmode=require)
# - BETTER_AUTH_SECRET too short (needs 32+ chars)
# - Missing required variables
```

### Database Connection Failed
```bash
# Verify Neon connection string format:
postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=require

# Common mistakes:
# - Missing ?sslmode=require
# - Using direct endpoint for DATABASE_URL (should use pooler)
# - Password contains special chars (URL encode them)
```

### M-PESA Callback Fails
```bash
# Verify callback URL in Daraja Portal matches:
https://your-backend.railway.app/api/v1/payments/callback

# Must be:
# - HTTPS (not HTTP)
# - Publicly accessible
# - Matches exactly (no trailing slash unless in code)
```

### Web Can't Connect to Backend
```bash
# Check Vercel environment variables:
# NEXT_PUBLIC_API_URL must match Railway backend URL

# Redeploy after changing env vars:
# Vercel → Deployments → Redeploy
```

---

## Completion Checklist

### P0 Critical (Must Complete Before Phase 2)
- [ ] Generated `BETTER_AUTH_SECRET`, `JWT_SECRET`, `REFRESH_SECRET`
- [ ] Created Neon project, copied `DATABASE_URL` and `DIRECT_URL`
- [ ] Set database URLs in Railway
- [ ] Backend starts successfully (Railway logs show success)
- [ ] Backend health endpoint responds: `curl https://your-backend.railway.app/health`

### P1 High (Complete Soon)
- [ ] Regenerated M-PESA keys, set in Railway
- [ ] Rotated Cloudinary API secret, set in Railway
- [ ] Regenerated SendGrid API key, set in Railway
- [ ] Rotated Africa's Talking API key, set in Railway

### P2 Medium (Complete Before Production)
- [ ] Updated Vercel environment variables
- [ ] Redeployed web with new backend URL
- [ ] Pushed EAS secrets for mobile
- [ ] Built new mobile app version
- [ ] Deleted temporary `.env.production` file

### P3 Optional (If Using Features)
- [ ] Rotated Anthropic API key (if using AI)
- [ ] Rotated OpenAI API key (if using AI)

### Verification
- [ ] Backend health check passes
- [ ] Web loads and can reach backend API
- [ ] Mobile app connects to backend
- [ ] Database connection successful (Prisma introspect works)
- [ ] Old credentials deactivated in provider dashboards

---

## Next Steps After Rotation

Once all P0 and P1 items are complete:

1. ✅ **Mark Phase 1C complete**
2. 🔄 **Begin Phase 2: Neon Foundation**
   - Introspect Supabase database schema
   - Generate Prisma schema from live database
   - Create baseline migration
   - Set up Neon dev database
   - Test migrations

See: `docs/implementation/MIGRATION_PLAN.md` for Phase 2 details.

---

## Support

**Issues?** Check:
1. Railway logs: `railway logs --tail`
2. Vercel deployment logs: Vercel dashboard → Deployments → Latest
3. EAS build logs: `eas build:list`
4. Migration docs: `docs/implementation/`

**Questions?** Reference:
- Full audit: `docs/implementation/PHASE_1B_COMPLETION_REPORT.md`
- Security details: `docs/implementation/SECURITY_REMEDIATION.md`
- Migration plan: `docs/implementation/MIGRATION_PLAN.md`
- Credential inventory: `docs/implementation/CREDENTIAL_AUDIT.md`

---

**Document Version:** 1.0  
**Last Updated:** October 31, 2026  
**Next Update:** After Phase 1C completion
