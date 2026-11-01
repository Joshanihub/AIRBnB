# Sentry Setup Summary - Quick Start

**Status:** 🟡 Configuration Complete - Action Required

## What's Done ✅

### Backend (Express.js) - **100% COMPLETE & TESTED**
- ✅ Package installed and verified
- ✅ Server running with Sentry active
- ✅ DSN configured
- ✅ Ready to capture errors

### Web (Next.js) - **90% COMPLETE**
- ✅ `@sentry/nextjs` installed (53 packages added)
- ✅ Config files created (client, server, edge)
- ✅ `next.config.js` updated
- ⚠️ **NEED DSN** from Sentry dashboard

### Mobile (React Native/Expo) - **80% COMPLETE**
- ✅ `@sentry/react-native` added to package.json
- ✅ `sentry.config.js` created
- ✅ `App.js` updated to load Sentry first
- ✅ DSN already configured
- ⚠️ **NEED** to run `npm install` in `bnb-mobile/`

---

## Action Items (Before You Add Keys)

### 1. Get Web DSN 🔑
Visit: https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/

Copy the DSN and add to `.env.local`:
```env
NEXT_PUBLIC_SENTRY_DSN="YOUR_DSN_HERE"
SENTRY_DSN="YOUR_DSN_HERE"
```

### 2. Install Mobile Dependencies 📦
```bash
cd bnb-mobile
npm install
```

**Note:** If it times out, try:
```bash
npm install --legacy-peer-deps
```

---

## Quick Test

### Backend (Already Working!)
```bash
cd bnb-backend
npm run dev
# Visit http://localhost:4000 - errors will be captured
```

### Web (After adding DSN)
```bash
npm run dev
# In browser console: myUndefinedFunction()
# Check Sentry dashboard for the error
```

### Mobile (After npm install)
```bash
cd bnb-mobile
npm start
# Add a test error in the app
# Check Sentry dashboard
```

---

## Sentry Projects

| Stack | Project Name | DSN Status |
|-------|-------------|------------|
| Backend | `hearth-backend` | ✅ Configured |
| Web | `hearthglobalweb` | ⚠️ Needs adding |
| Mobile | `hearthglobalmobile` | ✅ Configured |

**Organization:** zenomiotech  
**Region:** EU (Germany - `ingest.de.sentry.io`)

---

## Files Changed

```
✅ Committed (Commit: c082708)
├── Backend
│   ├── bnb-backend/instrument.js
│   ├── bnb-backend/src/server.ts
│   └── bnb-backend/.env (SENTRY_DSN added)
│
├── Web
│   ├── sentry.client.config.ts
│   ├── sentry.server.config.ts
│   ├── sentry.edge.config.ts
│   ├── next.config.js
│   ├── package.json
│   └── package-lock.json
│
└── Mobile
    ├── bnb-mobile/sentry.config.js
    ├── bnb-mobile/App.js
    └── bnb-mobile/package.json
```

---

## What Sentry Will Capture

### Errors 🐛
- **Backend:** Unhandled exceptions, console.error()
- **Web:** JavaScript errors, React errors, API failures
- **Mobile:** Crashes, unhandled promise rejections, native errors

### Performance 📊
- **Backend:** API response times, database queries
- **Web:** Page load times, component render duration
- **Mobile:** Screen loads, network requests, user interactions

### Additional Features
- **Web Only:** Session Replay (10% of sessions)
- **Mobile Only:** Native crash reporting
- **All:** Trace sampling (100% dev, 10% prod)

---

## Full Documentation

For complete details, see:
- `docs/implementation/SENTRY_COMPLETE_SETUP.md` - Comprehensive guide
- `docs/implementation/SENTRY_BACKEND_SETUP.md` - Backend-specific docs

---

## Quick Links

- **Sentry Dashboard:** https://sentry.io/organizations/zenomiotech/projects/
- **Web DSN:** https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/
- **Mobile Issues:** https://sentry.io/organizations/zenomiotech/issues/?project=4512356601430096
- **Backend Issues:** https://sentry.io/organizations/zenomiotech/issues/?project=hearth-backend

---

## Next Steps (After DSN & npm install)

1. Test error capture on all three stacks
2. Verify errors appear in Sentry dashboard
3. Set up alerting rules (Slack, email, etc.)
4. Configure source maps upload for production builds
5. Add Sentry DSNs to deployment environments (Vercel, Railway, EAS)
6. Continue with credential setup for other services

---

**Need Help?** Check the troubleshooting section in `SENTRY_COMPLETE_SETUP.md`
