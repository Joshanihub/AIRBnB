# � ENVIRONMENT SETUP GUIDE

**Last Updated**: June 3, 2026
**Status**: Complete Setup Instructions
**Time to Complete**: 2-3 hours total (can be done in parallel)

---

## 📋 Quick Reference Checklist

Use this to track your progress:

- [ ] Create Supabase project
- [ ] Create Cloudinary account
- [ ] Create Google OAuth credentials
- [ ] Get M-Pesa credentials (1-2 days)
- [ ] Configure SendGrid OR SMTP
- [ ] Configure Africa's Talking OR Twilio
- [ ] Set up all .env files
- [ ] Verify with scripts

---

## 🟢 PHASE 1: CRITICAL SETUP (Do First)

These are required for deployment. **Estimated time: 1-2 hours**

---

### 1. CREATE SUPABASE PROJECT

**Time: 30 minutes**
**Status**: 🔴 CRITICAL - Must do before deployment

#### Step 1: Create Account

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with email or GitHub
4. Create organization (or use default)

#### Step 2: Create Project

1. Click "New project"
2. Enter project name: `airbnb-dev` (or your name)
3. Enter database password (save this!)
4. Choose region closest to your users
5. Click "Create new project" (wait 3-5 min)

#### Step 3: Get Credentials

After project is created, go to **Settings → API Keys**:

```
SUPABASE_URL=         → Copy "Project URL"
SUPABASE_ANON_KEY=    → Copy "anon public" key
SUPABASE_SERVICE_ROLE_KEY= → Copy "service_role" key
```

#### Step 4: Link to Your Project

```bash
cd $PROJECT_ROOT
npx supabase link --project-ref <YOUR_PROJECT_REF>
```

**Your project ref** is in the URL: `https://[PROJECT_REF].supabase.co`

#### Step 5: Verify Connection

```bash
npx supabase db list
```

Should show your project database.

#### ✅ Success Criteria

- [ ] Project created at supabase.com
- [ ] Can access project dashboard
- [ ] Have SUPABASE_URL
- [ ] Have SUPABASE_ANON_KEY
- [ ] Have SUPABASE_SERVICE_ROLE_KEY

---

### 2. CREATE CLOUDINARY ACCOUNT

**Time: 15 minutes**
**Status**: 🔴 CRITICAL - For image uploads

#### Step 1: Create Account

1. Go to https://cloudinary.com/users/register
2. Sign up (free account is fine for starting)
3. Verify email

#### Step 2: Get API Credentials

1. Go to Dashboard
2. Click on **Settings icon** (bottom left)
3. Go to **API Keys** tab

Copy these:

```
CLOUDINARY_CLOUD_NAME= → "Cloud name" field
CLOUDINARY_API_KEY=    → "API Key" field
CLOUDINARY_API_SECRET= → "API Secret" field
```

⚠️ **Never expose API Secret in frontend code**

#### ✅ Success Criteria

- [ ] Account created
- [ ] Can access Cloudinary dashboard
- [ ] Have CLOUDINARY_CLOUD_NAME
- [ ] Have CLOUDINARY_API_KEY
- [ ] Have CLOUDINARY_API_SECRET

---

### 3. GET M-PESA CREDENTIALS

**Time: 1-2 days (approval process)**
**Status**: 🔴 CRITICAL - For payments

#### Step 1: Create Developer Account

1. Go to https://developer.safaricom.co.ke/
2. Sign up for developer account
3. Verify email
4. Log in to dashboard

#### Step 2: Create M-Pesa Sandbox Application

1. Go to **My Applications**
2. Click **Create Application**
3. Fill in:
   - Application name: `AIRBnB Payments`
   - Description: Booking platform payments
   - Application type: Web
4. Click **Create**

#### Step 3: Get Sandbox Credentials

You'll get:

```
MPESA_CONSUMER_KEY=      → "Consumer Key"
MPESA_CONSUMER_SECRET=   → "Consumer Secret"
```

Copy and save these.

#### Step 4: Get Passkey

1. Go to **M-Pesa** → **Test Credentials**
2. Look for **Business Passkey**
3. Copy it

```
MPESA_PASSKEY= → Business passkey
```

#### Step 5: Register Shortcode

Contact Safaricom support or:
1. Go to **My Applications** → Your app
2. Look for shortcode assignment
3. You'll get a 6-digit shortcode

```
MPESA_SHORTCODE= → Your shortcode (e.g., 174379)
```

#### ⏳ Note on Production

For production payments, you'll need:
- Actual M-Pesa merchant account (apply separately)
- Business registration proof
- KYC verification (1-2 weeks)

**For testing & beta**: Sandbox credentials work fine

#### ✅ Success Criteria

- [ ] Developer account created
- [ ] Sandbox application created
- [ ] Have MPESA_CONSUMER_KEY
- [ ] Have MPESA_CONSUMER_SECRET
- [ ] Have MPESA_PASSKEY
- [ ] Have MPESA_SHORTCODE (or 174379 for testing)

---

### 4. CREATE GOOGLE OAUTH CREDENTIALS

**Time: 20 minutes**
**Status**: 🟡 IMPORTANT - For authentication

#### Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **Select a project** → **NEW PROJECT**
3. Name: `AIRBnB`
4. Click **CREATE**

#### Step 2: Enable APIs

1. Search **Google Maps JavaScript API**
2. Click → **ENABLE**
3. Search **Places API** → **ENABLE**
4. Search **Geocoding API** → **ENABLE**

#### Step 3: Create OAuth Credentials

1. Go to **Credentials** (left sidebar)
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Choose **Web application**
4. Add authorized redirect URIs:
   ```
   http://localhost:3000
   http://localhost:3000/auth/callback
   https://yourdomain.com/auth/callback  (production)
   ```
5. Click **CREATE**

#### Step 4: Copy Credentials

Get:
```
GOOGLE_CLIENT_ID=     → "Client ID"
GOOGLE_CLIENT_SECRET= → "Client secret"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY= → Copy from API keys
```

#### ✅ Success Criteria

- [ ] Google Cloud project created
- [ ] APIs enabled
- [ ] OAuth credentials created
- [ ] Have GOOGLE_CLIENT_ID
- [ ] Have GOOGLE_CLIENT_SECRET

---

## 🟡 PHASE 2: OPTIONAL BUT IMPORTANT (Do Second)

These add important features. **Estimated time: 1-2 hours**

---

### 5. CONFIGURE EMAIL SERVICE

**Time: 30 minutes**
**Status**: 🟡 IMPORTANT - For email notifications

**Choose ONE option**:

#### OPTION A: SendGrid (Recommended)

1. Go to https://sendgrid.com/ → Sign up
2. Verify email
3. Go to **Settings** → **API Keys**
4. Click **Create API Key**
5. Copy it:
   ```
   SENDGRID_API_KEY= → Your API key
   ```

#### OPTION B: Gmail SMTP

1. Enable 2FA on your Google account
2. Go to **Account Settings** → **Security**
3. Scroll to **App passwords**
4. Generate password for "Mail" → "Other"
5. Copy:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

#### ✅ Success Criteria

- [ ] Email service account created
- [ ] API keys/passwords obtained
- [ ] Test email sending works

---

### 6. CONFIGURE SMS SERVICE

**Time: 30 minutes**
**Status**: 🟡 IMPORTANT - For SMS notifications

**Choose ONE option**:

#### OPTION A: Africa's Talking

1. Go to https://africastalking.com/ → Sign up
2. Verify account
3. Go to **Account Settings** → **API Keys**
4. Copy:
   ```
   AFRICASTALKING_USERNAME= → Your username
   AFRICASTALKING_API_KEY= → Your API key
   ```

#### OPTION B: Twilio

1. Go to https://www.twilio.com/ → Sign up
2. Get trial phone number
3. Copy:
   ```
   TWILIO_ACCOUNT_SID=   → Account SID
   TWILIO_AUTH_TOKEN=    → Auth token
   TWILIO_PHONE=         → Your number (e.g., +1234567890)
   ```

#### ✅ Success Criteria

- [ ] SMS service account created
- [ ] API credentials obtained
- [ ] Test SMS sending works

---

## 🔧 PHASE 3: SETUP ENV FILES

**Time: 30 minutes**
**Status**: 🔴 CRITICAL - Required for deployment

### Backend (.env)

```bash
# In: bnb-backend/
cp .env.example .env
```

Edit `bnb-backend/.env` and fill in:

```bash
# From Supabase
SUPABASE_URL=https://your-ref.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=postgresql://...

# From M-Pesa
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_PASSKEY=your_passkey
MPESA_SHORTCODE=174379

# From Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# From SendGrid or SMTP
SENDGRID_API_KEY=your_key
# OR
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your_password

# JWT Secret (generate new one)
JWT_SECRET=generate_a_random_32_char_string_here
```

### Frontend (.env.local)

```bash
# In: root directory
cp .env.local.example .env.local
```

Edit `.env.local` and fill in:

```bash
# From Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# From Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD=your_cloud

# From Google
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyD...

# Backend URL
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Mobile (.env)

```bash
# In: bnb-mobile/
cp .env.example .env
```

Edit `bnb-mobile/.env` and fill in:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyD...
```

---

## ✅ VERIFICATION

### Step 1: Verify All Scripts

```bash
# From project root
./scripts/verify-build.sh          # Check builds work
./scripts/verify-environment.sh    # Check env vars
./scripts/verify-database.sh       # Check migrations
./scripts/pre-deployment-checklist.sh  # Final check
```

### Step 2: Test Supabase Connection

```bash
# From project root
cd bnb-backend
npm run test:supabase  # If available
```

### Step 3: Manual Verification

```bash
# Test frontend can reach API
curl http://localhost:4000/health

# Test Supabase auth
curl https://your-supabase-url/auth/v1/health
```

---

## 🆘 TROUBLESHOOTING

### "SUPABASE_URL is invalid"

**Problem**: URL format is wrong
**Solution**: Check URL format: `https://xxxxx.supabase.co` (include https://)

### "Invalid API key"

**Problem**: Pasted wrong key or expired key
**Solution**:
1. Go back to Supabase dashboard
2. Get fresh copy from Settings → API Keys
3. Paste again

### "M-Pesa payment fails"

**Problem**: Credentials haven't been approved yet
**Solution**:
1. Go to Safaricom Developer Console
2. Check if credentials are in "Active" state
3. Contact Safaricom support if blocked

### "Cloudinary upload fails"

**Problem**: Cloud name or API key incorrect
**Solution**:
1. Go to Cloudinary dashboard
2. Verify cloud name (not project name)
3. Check API key is not expired

---

## 📊 CREDENTIAL CHECKLIST

Print this and check as you go:

### 🟢 Completed

- [ ] **Supabase**
  - [ ] Account created
  - [ ] Project created
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_ANON_KEY
  - [ ] SUPABASE_SERVICE_ROLE_KEY
  - [ ] DATABASE_URL

- [ ] **Cloudinary**
  - [ ] Account created
  - [ ] CLOUDINARY_CLOUD_NAME
  - [ ] CLOUDINARY_API_KEY
  - [ ] CLOUDINARY_API_SECRET

- [ ] **M-Pesa** (1-2 days)
  - [ ] Developer account created
  - [ ] Sandbox app created
  - [ ] MPESA_CONSUMER_KEY
  - [ ] MPESA_CONSUMER_SECRET
  - [ ] MPESA_PASSKEY
  - [ ] MPESA_SHORTCODE

- [ ] **Google OAuth**
  - [ ] Cloud project created
  - [ ] APIs enabled
  - [ ] OAuth credentials created
  - [ ] GOOGLE_CLIENT_ID
  - [ ] GOOGLE_CLIENT_SECRET

- [ ] **Email** (SendGrid OR SMTP)
  - [ ] Account created
  - [ ] SENDGRID_API_KEY or SMTP credentials

- [ ] **SMS** (Africa's Talking OR Twilio)
  - [ ] Account created
  - [ ] API credentials obtained

### 🔵 .env Files

- [ ] bnb-backend/.env created and filled
- [ ] .env.local created and filled
- [ ] bnb-mobile/.env created and filled

### ✅ Verification

- [ ] ./scripts/verify-build.sh passed
- [ ] ./scripts/verify-environment.sh passed
- [ ] ./scripts/verify-database.sh passed
- [ ] ./scripts/pre-deployment-checklist.sh passed

---

## 🎯 NEXT STEPS

After completing setup:

1. **Deploy migrations**:
   ```bash
   npm run supabase:db:push
   ```

2. **Seed test users**:
   ```bash
   cd bnb-backend && npm run seed:dev-users
   ```

3. **Run tests**:
   ```bash
   cd bnb-backend && npm run test
   ```

4. **Deploy to production**:
   See `DEPLOYMENT_RUNBOOK.md`

---

## 📞 SUPPORT

If you get stuck:

1. Check error message in script output
2. Look at `TROUBLESHOOTING.md`
3. Review credentials checklist
4. Compare against `.env.example` files

---

**Total Time**: 2-3 hours (M-Pesa may take longer if not approved)
**Status**: Ready for deployment after completion

**1.1 Create Supabase Account**
```
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with GitHub or email
4. Create new organization
```

**1.2 Create Project**
```
1. Click "New Project"
2. Enter project name: "airbnb"
3. Create password (save this)
4. Select region closest to you (East Africa: prefer South Africa)
5. Click "Create new project"
```

**1.3 Get Credentials**
```
Go to Project Settings (bottom left gear icon) → API

Copy these values:

PROJECT_URL = https://[your-project-id].supabase.co
  → Set as: SUPABASE_URL
  → Set as: NEXT_PUBLIC_SUPABASE_URL

ANON KEY = eyJ...
  → Set as: NEXT_PUBLIC_SUPABASE_ANON_KEY

SERVICE_ROLE_KEY = eyJ...
  → Set as: SUPABASE_SERVICE_ROLE_KEY (Backend only!)
```

**1.4 Get Database Connection String**
```
Go to Project Settings → Database → Connection Info

Select "URI" tab

Copy Full URI: postgres://...
  → Set as: DATABASE_URL

Also get DIRECT_URL (for migrations):
  → Set as: DIRECT_URL
```

**1.5 Run Database Migrations**
```bash
# In bnb-backend directory:
cd bnb-backend

# Link to your Supabase project:
npx supabase link --project-ref [your-project-id]

# Push migrations:
npm run supabase:db:push

# Verify migrations ran:
# Go to Supabase dashboard → SQL Editor → Run:
SELECT * FROM information_schema.tables WHERE table_schema = 'public';
# Should show users, rooms, bookings, payments, messages, etc.
```

---

### Step 2: Generate JWT Secrets (5 minutes)

**Generate random 32+ character strings:**

```bash
# On Mac/Linux:
openssl rand -base64 32

# On Windows PowerShell:
[Convert]::ToBase64String((1..32 | % {Get-Random -Max 256}))
```

Create two different secrets:

```
JWT_SECRET = [random string 1]
REFRESH_SECRET = [random string 2]
```

---

### Step 3: M-Pesa Setup (1-2 days)

**3.1 Contact Safaricom**
```
Contact: Safaricom Business Team
Email: developer@safaricom.co.ke
Phone: +254 20 2100000

Request: M-Pesa Daraja API credentials for development

You'll receive:
- Consumer Key
- Consumer Secret
- Short Code (your business code, e.g., 123456)
- Pass Key (authorization key)
- Test phone numbers to use
```

**3.2 Get Credentials**
```
Once approved, save:

MPESA_CONSUMER_KEY = [your key]
MPESA_CONSUMER_SECRET = [your secret]
MPESA_SHORTCODE = 174379  # (or your assigned code)
MPESA_PASSKEY = [your pass key]
```

**3.3 Test in Sandbox**
```bash
# Backend includes simulation endpoint for testing
# No real money charged

curl -X POST http://localhost:3000/api/v1/payments/simulate \
  -H "Content-Type: application/json" \
  -d '{"phone": "254712345678", "amount": 5000}'
```

⚠️ **NOTE**: M-Pesa can take 3-5 business days to approve. Request ASAP!

---

### Step 4: Cloudinary Setup (15 minutes)

**4.1 Create Cloudinary Account**
```
1. Go to https://cloudinary.com/users/register/free
2. Sign up with email
3. Verify email
4. Go to https://cloudinary.com/console
```

**4.2 Get Credentials**
```
Dashboard shows:

CLOUDINARY_CLOUD_NAME = [your cloud name, e.g., "airbnb-prod"]
CLOUDINARY_API_KEY = [visible in dashboard]
CLOUDINARY_API_SECRET = [visible in dashboard]
```

**4.3 Configure Upload Settings** (Optional)
```
Dashboard → Settings → Upload

Recommended:
- Auto-tag files: enabled
- Backup to account: enabled
- Resource type: Image + Video
- File size limit: 100MB
```

---

### Step 5: Google OAuth Setup (20 minutes)

**5.1 Create Google Cloud Project**
```
1. Go to https://console.cloud.google.com
2. Create new project: "AIRBnB"
3. Wait for project creation
```

**5.2 Enable OAuth 2.0**
```
1. Go to APIs & Services → OAuth consent screen
2. User Type: External
3. Create
4. Fill app name: "AIRBnB"
5. Add dev email
6. Save
```

**5.3 Create Credentials**
```
1. APIs & Services → Credentials
2. Create Credentials → OAuth 2.0 Client ID
3. Application type: Web application
4. Authorized redirect URIs:
   - http://localhost:3000/auth/callback
   - http://localhost:3000/api/auth/callback/google
   - https://yourdomain.com/auth/callback (production)

5. Create → Copy credentials

GOOGLE_CLIENT_ID = [Client ID]
GOOGLE_CLIENT_SECRET = [Client Secret]
```

---

### Step 6: Email Setup (Optional - Can do in Beta)

**6.1 Create SendGrid Account**
```
1. Go to https://sendgrid.com
2. Sign up free account
3. Verify email
4. Go to Settings → API Keys
5. Create new API key
```

**6.2 Save Credential**
```
SENDGRID_API_KEY = [your API key]
SYSTEM_EMAIL = noreply@yourdomain.com
```

---

### Step 7: SMS Setup (Optional - Can do in Beta)

**7.1 Africa's Talking Account**
```
1. Go to https://africastalking.com
2. Sign up free account
3. Go to Dashboard → API
4. Get credentials
```

**7.2 Save Credentials**
```
AT_API_KEY = [your API key]
AT_USERNAME = [your username]
```

---

### Step 8: Monitoring Setup (Recommended)

**8.1 Sentry (Error Tracking)**
```
1. Go to https://sentry.io
2. Create free account
3. Create project → Select Node.js
4. Get DSN

SENTRY_DSN = https://[key]@sentry.io/[project-id]
```

**8.2 Firebase (Backup Storage)**
```
1. Go to https://firebase.google.com
2. Create project
3. Go to Project Settings
4. Get credentials

FIREBASE_API_KEY = [your key]
FIREBASE_PROJECT_ID = [your project]
```

---

## 📝 ENVIRONMENT FILE CONFIGURATION

### Backend (.env)

Create file: `bnb-backend/.env`

```env
# Core Configuration
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgres://user:password@host:5432/postgres
DIRECT_URL=postgres://user:password@host:5432/postgres

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# JWT
JWT_SECRET=your-32-character-random-string-here
REFRESH_SECRET=another-32-character-random-string

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:3001
APP_URL=http://localhost:3000

# OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# Email
SYSTEM_EMAIL=noreply@airbnb.test
SENDGRID_API_KEY=SG.your-key

# SMS
AT_API_KEY=your-africa-talking-key
AT_USERNAME=your-username

# M-Pesa
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-pass-key

# External Services
EXTERNAL_PROVIDER_MODE=sandbox  # or 'mock' for dev
STORAGE_MODE=local              # or 's3' for production

# Redis (Optional)
DISABLE_REDIS=true              # Set to 'false' for Redis
REDIS_URL=redis://localhost:6379

# Monitoring
SENTRY_DSN=https://key@sentry.io/project
```

### Frontend (.env.local)

Create file: `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### Mobile (.env.local)

Create file: `bnb-mobile/.env.local`

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_API_URL=http://localhost:3001/api/v1
EXPO_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
```

---

## ✅ VERIFICATION CHECKLIST

After setting up, verify each service:

### Supabase Connection
```bash
curl https://your-project.supabase.co

# Expected: Webpage loads (not JSON response)
```

### Database Connection
```bash
cd bnb-backend
npm run build

# Expected: No errors, dist/ created
```

### Cloudinary
```bash
curl https://res.cloudinary.com/your-cloud-name

# Expected: Success (image hosting works)
```

### Google OAuth
```
Go to http://localhost:3000/auth/signin
Click "Sign in with Google"

Expected: Google login popup appears
```

### M-Pesa (Simulation)
```bash
curl -X POST http://localhost:3000/api/v1/payments/simulate \
  -H "Content-Type: application/json" \
  -d '{"phone": "254712345678", "amount": 1000}'

# Expected: { "success": true, "message": "Payment simulated" }
```

---

## 🔄 ENVIRONMENT SWITCHING

### Development
```bash
# Load development environment
npm run env:dev

# Builds with .env.development
```

### Production
```bash
# Load production environment
npm run env:prod

# Builds with .env.production
```

### Staging
```bash
# Load staging environment
npm run env:staging

# Builds with .env.staging
```

---

## 🚨 SECURITY BEST PRACTICES

### DO ✅
- [ ] Keep `.env` files in `.gitignore`
- [ ] Use different secrets for each environment
- [ ] Rotate API keys periodically
- [ ] Never commit `.env` files
- [ ] Use strong passwords (32+ chars)
- [ ] Store secrets in production Secret Manager
- [ ] Use environment variables for all sensitive data

### DON'T ❌
- [ ] Don't hardcode secrets in code
- [ ] Don't share `.env` files via email
- [ ] Don't use same secret for all environments
- [ ] Don't commit API keys to GitHub
- [ ] Don't log sensitive data
- [ ] Don't expose secrets in error messages
- [ ] Don't use weak passwords

---

## 📱 DEPLOYMENT ENVIRONMENT VARIABLES

When deploying (Railway, Vercel, etc.), set these in their dashboard:

**Critical (Must Have)**:
```
DATABASE_URL
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
JWT_SECRET
REFRESH_SECRET
FRONTEND_URL
BACKEND_URL
```

**Important (For Features)**:
```
MPESA_CONSUMER_KEY
MPESA_CONSUMER_SECRET
MPESA_SHORTCODE
MPESA_PASSKEY
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
SYSTEM_EMAIL
```

**Optional (Nice to Have)**:
```
SENDGRID_API_KEY
AT_API_KEY
AT_USERNAME
SENTRY_DSN
REDIS_URL
```

---

## 🆘 TROUBLESHOOTING

### "Database connection failed"
```
1. Verify DATABASE_URL is correct
2. Check SUPABASE_SERVICE_ROLE_KEY is valid
3. Verify project is not paused
4. Test connection: psql $DATABASE_URL
```

### "M-Pesa payment fails"
```
1. Verify MPESA_CONSUMER_KEY is correct
2. Verify MPESA_CONSUMER_SECRET is correct
3. Use simulation mode for testing (sandbox)
4. Check phone number format (254XXXXXXXXX)
```

### "Images not uploading"
```
1. Verify CLOUDINARY_CLOUD_NAME is correct
2. Verify CLOUDINARY_API_KEY is correct
3. Check file size limit
4. Verify file type (jpg, png, webp only)
```

### "Auth not working"
```
1. Verify NEXT_PUBLIC_SUPABASE_URL is set
2. Verify NEXT_PUBLIC_SUPABASE_ANON_KEY is set
3. Check SUPABASE_SERVICE_ROLE_KEY on backend
4. Verify JWT_SECRET is 32+ characters
```

---

## 📞 SUPPORT RESOURCES

| Service | Support Link |
|---------|--------------|
| Supabase | https://supabase.com/docs |
| M-Pesa | safaricom.co.ke/business |
| Cloudinary | https://support.cloudinary.com |
| SendGrid | https://sendgrid.com/docs |
| Africa's Talking | https://africastalking.com/resources |

---

## ⏱️ TIMELINE ESTIMATE

| Task | Time | Dependencies |
|------|------|--------------|
| Supabase Setup | 30 min | None |
| Secrets Generation | 5 min | None |
| M-Pesa Setup | 1-2 days | Contact Safaricom |
| Cloudinary Setup | 15 min | None |
| Google OAuth | 20 min | Google account |
| Email Setup | 10 min | SendGrid account |
| SMS Setup | 10 min | Africa's Talking account |
| **Total** | **2-3 days** | M-Pesa approval is blocker |

**Recommendation**: Start M-Pesa setup immediately, complete other services in parallel.

---

**Last Updated**: June 3, 2026
**Status**: Ready to Configure
**Next Step**: Follow steps 1-7 above
