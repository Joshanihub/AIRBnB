# 🔑 Credentials Checklist - HEARTH Project

**Status:** Ready for you to add keys  
**Installations:** ✅ Complete  
**Documentation:** ✅ Complete

---

## 📋 Quick Status

| Service | Backend | Web | Mobile | Priority |
|---------|---------|-----|--------|----------|
| Sentry | ✅ Added | ⏳ Pending | ✅ Added | 🔴 High |
| Database (Neon) | ✅ Added | N/A | N/A | 🔴 High |
| Auth (Better Auth) | ✅ Added | N/A | N/A | 🔴 High |
| Google OAuth | ✅ Added | ⏳ Pending | ⏳ Pending | 🔴 High |
| Cloudinary | ✅ Added | ✅ Added | ⏳ Pending | 🟡 Medium |
| SendGrid | ⏳ Placeholder | N/A | N/A | 🟡 Medium |
| Africa's Talking | ⏳ Placeholder | N/A | N/A | 🟡 Medium |
| Google Maps | N/A | ⏳ Pending | ⏳ Pending | 🟡 Medium |
| M-Pesa | ⏳ Placeholder | N/A | N/A | 🟢 Low |

---

## 🎯 What to Add (In Order)

### 1. Web Sentry DSN 🔴 HIGH PRIORITY (2 minutes)

**File:** `.env.local` (project root)

**Get it from:**
```
https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/
```

**Add to `.env.local`:**
```env
NEXT_PUBLIC_SENTRY_DSN=your_dsn_here
SENTRY_DSN=your_dsn_here
```

**Why:** Enable error monitoring for web app

---

### 2. Google Maps API Key 🔴 HIGH PRIORITY (Already have?)

**File:** `.env.local` (project root)

**Get it from:**
```
https://console.cloud.google.com/apis/credentials
```

**Add to `.env.local`:**
```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyD...
```

**Required APIs:**
- Maps JavaScript API
- Places API
- Geocoding API

**Why:** Location features, map display, property search

---

### 3. SendGrid API Key 🟡 MEDIUM PRIORITY

**File:** `bnb-backend/.env`

**Get it from:**
```
https://app.sendgrid.com/settings/api_keys
```

**Replace placeholders:**
```env
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

**Current:** `placeholder`  
**Why:** Email notifications, password reset, booking confirmations

---

### 4. Africa's Talking (SMS) 🟡 MEDIUM PRIORITY

**File:** `bnb-backend/.env`

**Get it from:**
```
https://account.africastalking.com/
```

**Replace placeholders:**
```env
AT_API_KEY=your_api_key
AT_USERNAME=your_username
```

**Current:** `placeholder`  
**Why:** SMS notifications, 2FA codes

---

### 5. Mobile Environment 🟡 MEDIUM PRIORITY

**File:** `bnb-mobile/.env`

**Copy from `.env.example` and fill:**
```env
EXPO_PUBLIC_API_URL=http://localhost:4000
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyD...
EXPO_PUBLIC_CLOUDINARY_CLOUD=djkuhwwzf
```

**Why:** Mobile app functionality

---

### 6. M-Pesa (Optional/Later) 🟢 LOW PRIORITY

**File:** `bnb-backend/.env`

**Get it from:**
```
https://developer.safaricom.co.ke/
```

**Replace placeholders (if using):**
```env
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_PASSKEY=your_passkey
MPESA_SHORTCODE=your_shortcode
```

**Current:** `placeholder` (working in mock mode)  
**Why:** Kenya mobile payments

---

## 🔧 Backend Environment Status

### ✅ Already Configured
```env
✅ NODE_ENV=development
✅ PORT=4000
✅ DATABASE_URL (Neon PostgreSQL)
✅ DIRECT_URL (Neon)
✅ BETTER_AUTH_SECRET
✅ BETTER_AUTH_URL
✅ JWT_SECRET
✅ REFRESH_SECRET
✅ FRONTEND_URL
✅ BACKEND_URL
✅ APP_URL
✅ SYSTEM_EMAIL
✅ GOOGLE_CLIENT_ID
✅ GOOGLE_CLIENT_SECRET
✅ CLOUDINARY_CLOUD_NAME
✅ CLOUDINARY_API_KEY
✅ CLOUDINARY_API_SECRET
✅ SENTRY_DSN (Backend)
✅ EXTERNAL_PROVIDER_MODE=mock
✅ STORAGE_MODE=local
✅ DISABLE_REDIS=true
✅ All config flags set
```

### ⏳ Need Real Values
```env
⏳ SENDGRID_API_KEY (currently: placeholder)
⏳ SENDGRID_FROM_EMAIL (currently: noreply@hearth.local)
⏳ AT_API_KEY (currently: placeholder)
⏳ AT_USERNAME (currently: placeholder)
```

### 🟢 Optional (Can Stay as Placeholders)
```env
🟢 MPESA_* (working in mock mode)
🟢 TWILIO_* (not actively used)
🟢 AI_PROVIDER (not configured)
```

---

## 📝 Step-by-Step Guide

### Adding Web Sentry DSN

1. Open Sentry dashboard:
   ```
   https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/
   ```

2. Copy the DSN (looks like this):
   ```
   https://xxxxx@o4512356496965632.ingest.de.sentry.io/PROJECT_ID
   ```

3. Open `.env.local` in the project root

4. Find these lines:
   ```env
   NEXT_PUBLIC_SENTRY_DSN=
   SENTRY_DSN=
   ```

5. Paste the DSN into both:
   ```env
   NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@o4512356496965632.ingest.de.sentry.io/PROJECT_ID
   SENTRY_DSN=https://xxxxx@o4512356496965632.ingest.de.sentry.io/PROJECT_ID
   ```

6. Save the file

7. **Done!** Web Sentry is now active

---

### Adding SendGrid

1. Visit: https://app.sendgrid.com/settings/api_keys

2. Click "Create API Key"

3. Name: `HEARTH Backend`

4. Permissions: Full Access (or Mail Send only)

5. Copy the key (starts with `SG.`)

6. Open `bnb-backend/.env`

7. Replace:
   ```env
   SENDGRID_API_KEY=SG.your_key_here
   SENDGRID_FROM_EMAIL=noreply@yourdomain.com
   ```

8. Save and restart backend

---

### Adding Africa's Talking

1. Visit: https://account.africastalking.com/

2. Go to Settings → API Key

3. Copy your API key and username

4. Open `bnb-backend/.env`

5. Replace:
   ```env
   AT_API_KEY=your_api_key
   AT_USERNAME=your_username
   ```

6. Save and restart backend

---

## 🧪 Testing After Adding Keys

### Test Web (After Sentry DSN)
```bash
npm run dev
# Open http://localhost:3000
# Open browser console:
myUndefinedFunction();
# Check Sentry dashboard for the error
```

### Test Backend (After SendGrid)
```bash
cd bnb-backend
npm run dev
# Try password reset or email feature
# Check SendGrid dashboard for sent emails
```

### Test SMS (After Africa's Talking)
```bash
# Try 2FA or SMS notification feature
# Check Africa's Talking dashboard for logs
```

---

## 📂 File Locations

```
HEARTH/
├── .env.local                    # 🌐 Web environment
├── bnb-backend/.env              # 🔧 Backend environment
└── bnb-mobile/.env               # 📱 Mobile environment
```

---

## 🎯 Priority Levels

### 🔴 HIGH - Add Now (Core Functionality)
- Web Sentry DSN
- Google Maps API Key (if not already added)

### 🟡 MEDIUM - Add Soon (Important Features)
- SendGrid (email)
- Africa's Talking (SMS)
- Mobile environment variables

### 🟢 LOW - Add Later (Optional)
- M-Pesa (Kenya payments)
- Twilio (alternative SMS)
- AI providers

---

## ✅ Verification Checklist

After adding credentials, verify:

### Backend
- [ ] Server starts without errors (`npm run dev`)
- [ ] No "placeholder" errors in console
- [ ] Database connection works (Neon)
- [ ] Sentry captures errors
- [ ] Email sends (if SendGrid added)
- [ ] SMS sends (if AT added)

### Web
- [ ] Dev server starts (`npm run dev`)
- [ ] Sentry initialized (check browser console)
- [ ] Maps display (if Maps key added)
- [ ] Images load (Cloudinary)
- [ ] API calls work

### Mobile
- [ ] Expo starts (`npm start`)
- [ ] App loads without crashes
- [ ] Sentry captures errors
- [ ] API calls work

---

## 🆘 Common Issues

### "SENTRY_DSN not found"
**Fix:** Make sure it's in `.env.local` for web, `bnb-backend/.env` for backend

### "SendGrid authentication failed"
**Fix:** Check API key has Mail Send permissions

### "Maps not displaying"
**Fix:** Verify Maps JavaScript API is enabled in Google Cloud Console

### "Backend won't start"
**Fix:** Check for typos in `.env`, ensure DATABASE_URL is correct

---

## 📞 Where to Get Keys

| Service | Dashboard URL |
|---------|--------------|
| Sentry (Web) | https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/ |
| Google Cloud | https://console.cloud.google.com/ |
| SendGrid | https://app.sendgrid.com/settings/api_keys |
| Africa's Talking | https://account.africastalking.com/ |
| Cloudinary | https://cloudinary.com/console/ |
| Neon | https://console.neon.tech/ |
| M-Pesa | https://developer.safaricom.co.ke/ |

---

## 🎉 Summary

**Sentry Installations:** ✅ Complete  
**Backend Running:** ✅ Yes (port 4000)  
**Keys to Add:** 2-5 (depending on priority)  
**Time Required:** 10-20 minutes  

**What's Working:**
- ✅ Backend Sentry monitoring
- ✅ Mobile Sentry monitoring
- ✅ Database (Neon PostgreSQL)
- ✅ Authentication (Better Auth)
- ✅ Image storage (Cloudinary)
- ✅ Google OAuth

**What Needs Keys:**
- ⏳ Web Sentry DSN (2 mins)
- ⏳ SendGrid (5 mins)
- ⏳ Africa's Talking (5 mins)
- ⏳ Google Maps (if needed)

---

Once you've added the credentials, you'll be ready for local testing, then deployment to:
- 🚀 Railway (Backend)
- 🚀 Vercel (Web)
- 🚀 EAS (Mobile)

Let me know when you're ready to start adding keys, or if you want help with any specific service!
