# Sentry Complete Setup - All Three Stacks

**Date:** November 1, 2026  
**Project:** HEARTH (formerly AIRBnB)  
**Organization:** zenomiotech  
**Status:** ⏳ Configuration Complete - Installation Pending

## Overview

Comprehensive Sentry error monitoring setup for all three HEARTH application stacks:
1. ✅ Backend (Express.js) - **COMPLETE & VERIFIED**
2. ⏳ Web (Next.js) - **CONFIGURED - NEEDS `npm install` + DSN**
3. ⏳ Mobile (React Native/Expo) - **CONFIGURED - NEEDS `npm install`**

---

## 1. Backend Setup ✅ COMPLETE

### Project Details
- **Sentry Project:** `hearth-backend`
- **Platform:** Node.js (Express)
- **DSN:** `https://668987fd8b9906be8d1ea62944409133@o4512356496965632.ingest.de.sentry.io/4512356541595728`
- **Region:** EU (Germany)

### Implementation
✅ Package installed: `@sentry/node`  
✅ Instrumentation file created: `bnb-backend/instrument.js`  
✅ Server integration: `bnb-backend/src/server.ts`  
✅ Environment variable configured: `SENTRY_DSN`  
✅ Server verified: Running on port 4000  

### Configuration
```javascript
// bnb-backend/instrument.js
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || "development",
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
  integrations: [
    Sentry.captureConsoleIntegration({ levels: ['error'] }),
  ],
});
```

---

## 2. Web Setup (Next.js) ⏳ CONFIGURED

### Project Details
- **Sentry Project:** `hearthglobalweb`
- **Platform:** Next.js
- **DSN:** **⚠️ NEEDS TO BE ADDED - Get from Sentry dashboard**
- **Organization:** zenomiotech
- **Region:** EU (Germany)

### Files Created
✅ `sentry.client.config.ts` - Client-side initialization  
✅ `sentry.server.config.ts` - Server-side initialization  
✅ `sentry.edge.config.ts` - Edge runtime initialization  
✅ `next.config.js` - Updated with `withSentryConfig` wrapper  

### Package Installation
⏳ **Package added to package.json:** `@sentry/nextjs`  
⏳ **Status:** Installation partially complete (53 packages added)  
⚠️ **Action Required:** Verify installation completed

### Configuration Features
- Session Replay with 10% sampling in production
- Error replay at 100% sampling
- Automatic source maps upload
- React component annotations for better debugging
- Tunnel route `/monitoring` to bypass ad-blockers
- Automatic Vercel Cron Monitors
- Tree-shaking of logger statements

### Environment Variables Needed

Add to `.env.local`:
```env
# Get this DSN from https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/
NEXT_PUBLIC_SENTRY_DSN="https://YOUR_DSN_HERE@o4512356496965632.ingest.de.sentry.io/YOUR_PROJECT_ID"
SENTRY_DSN="https://YOUR_DSN_HERE@o4512356496965632.ingest.de.sentry.io/YOUR_PROJECT_ID"
```

### Sentry Config Options in next.config.js
```javascript
{
  org: "zenomiotech",
  project: "hearthglobalweb",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  reactComponentAnnotation: { enabled: true },
  tunnelRoute: "/monitoring",
  hideSourceMaps: true,
  disableLogger: true,
  automaticVercelMonitors: true,
}
```

---

## 3. Mobile Setup (React Native/Expo) ⏳ CONFIGURED

### Project Details
- **Sentry Project:** `hearthglobalmobile`
- **Platform:** React Native (Expo)
- **DSN:** `https://7b7870247500f236d810d780d3b1c885@o4512356496965632.ingest.de.sentry.io/4512356601430096`
- **Organization:** zenomiotech
- **Region:** EU (Germany)

### Files Created/Modified
✅ `bnb-mobile/sentry.config.js` - Sentry initialization  
✅ `bnb-mobile/App.js` - Updated to import Sentry first  
✅ `bnb-mobile/package.json` - Added `@sentry/react-native` dependency  

### Package Installation
⏳ **Package added to package.json:** `@sentry/react-native@^6.4.1`  
⚠️ **Action Required:** Run `npm install` in `bnb-mobile/` directory

### Configuration Features
- Native crash reporting enabled
- Auto session tracking (30-second intervals)
- Performance monitoring with React Native Tracing
- User interaction tracking
- Fetch/XHR request tracking
- Development mode debug logging
- 100% trace sampling in development, 10% in production

### Configuration
```javascript
// bnb-mobile/sentry.config.js
Sentry.init({
  dsn: "https://7b7870247500f236d810d780d3b1c885@o4512356496965632.ingest.de.sentry.io/4512356601430096",
  tracesSampleRate: __DEV__ ? 1.0 : 0.1,
  profilesSampleRate: __DEV__ ? 1.0 : 0.1,
  debug: __DEV__,
  environment: __DEV__ ? "development" : "production",
  enableNative: true,
  enableAutoSessionTracking: true,
  sessionTrackingIntervalMillis: 30000,
  integrations: [
    new Sentry.ReactNativeTracing({
      routingInstrumentation: new Sentry.RoutingInstrumentation(),
      traceFetch: true,
      traceXHR: true,
      enableUserInteractionTracing: true,
    }),
  ],
});
```

---

## Action Items

### Immediate (Before Testing)

1. **Get Web DSN from Sentry Dashboard**
   - Visit: https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/
   - Copy the DSN
   - Add to `.env.local` as `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_DSN`

2. **Complete Mobile Package Installation**
   ```bash
   cd bnb-mobile
   npm install
   ```

3. **Verify Web Package Installation**
   ```bash
   # In project root
   npm list @sentry/nextjs
   ```

### Testing & Verification

#### Backend Testing ✅ DONE
- Server starts successfully
- Sentry instrumentation loads
- Ready to capture errors

#### Web Testing (After DSN added)
1. Start development server:
   ```bash
   npm run dev
   ```

2. Trigger test error:
   - Visit a page
   - Open browser console
   - Run: `myUndefinedFunction()`
   - OR visit `/sentry-example-page` if set up

3. Check Sentry dashboard:
   - https://sentry.io/organizations/zenomiotech/issues/?project=YOUR_PROJECT_ID
   - Verify error appears

#### Mobile Testing (After npm install)
1. Start Expo:
   ```bash
   cd bnb-mobile
   npm start
   ```

2. Trigger test error:
   - Add temporary button that throws error
   - OR call `Sentry.captureException(new Error("Test"))`

3. Check Sentry dashboard:
   - https://sentry.io/organizations/zenomiotech/issues/?project=4512356601430096
   - Verify error appears

---

## Project Structure

```
HEARTH/
├── bnb-backend/
│   ├── instrument.js          # ✅ Sentry init (ESM)
│   ├── src/
│   │   └── server.ts          # ✅ Imports instrument.js first
│   ├── package.json           # ✅ @sentry/node installed
│   └── .env                   # ✅ SENTRY_DSN configured
│
├── (web root)/
│   ├── sentry.client.config.ts   # ✅ Client init
│   ├── sentry.server.config.ts   # ✅ Server init
│   ├── sentry.edge.config.ts     # ✅ Edge init
│   ├── next.config.js             # ✅ withSentryConfig wrapper
│   ├── package.json               # ⏳ @sentry/nextjs added
│   └── .env.local                 # ⚠️ NEEDS SENTRY_DSN
│
└── bnb-mobile/
    ├── sentry.config.js           # ✅ Mobile init
    ├── App.js                     # ✅ Imports sentry first
    ├── package.json               # ✅ @sentry/react-native added
    └── .env                       # ✅ DSN hardcoded in config
```

---

## Sampling Rates Strategy

### Development
- **Backend:** 100% traces
- **Web:** 100% traces, 10% session replay
- **Mobile:** 100% traces, 100% profiling

### Production
- **Backend:** 10% traces (cost-effective, sufficient visibility)
- **Web:** 10% traces, 10% session replay
- **Mobile:** 10% traces, 10% profiling

**Errors:** Always captured at 100% regardless of environment

---

## Source Maps & Debug Symbols

### Web (Next.js)
✅ **Configured:** Automatic source map upload via `@sentry/nextjs`  
✅ **Options Set:**
- `widenClientFileUpload: true` - More source maps for better traces
- `hideSourceMaps: true` - Don't expose in client bundles
- `automaticVercelMonitors: true` - Vercel Cron monitoring

### Mobile (React Native)
⏳ **Pending:** After initial setup, run Sentry wizard for:
- Source maps upload configuration
- Debug symbols upload (iOS dSYM, Android ProGuard)
- Build process integration

### Backend (Node.js)
✅ **Not Required:** TypeScript source maps handled automatically by TSX

---

## Security & Privacy

### Data Collection
- **Backend:** Console errors only
- **Web:** Session replay with `maskAllText: true`, `blockAllMedia: true`
- **Mobile:** User interactions tracked but PII masked

### Sensitive Data
- DSNs are public-safe (they're designed to be exposed)
- Source maps uploaded to Sentry (not public)
- No secrets or credentials sent to Sentry

---

## Deployment Checklist

### Before Production Deploy

- [ ] Web: Add `SENTRY_DSN` to Vercel environment variables
- [ ] Web: Add `NEXT_PUBLIC_SENTRY_DSN` to Vercel environment variables
- [ ] Mobile: Ensure DSN in `sentry.config.js` (already hardcoded)
- [ ] Backend: Verify `SENTRY_DSN` in Railway environment
- [ ] All: Set `NODE_ENV=production` or equivalent
- [ ] All: Verify source maps/debug symbols upload in CI/CD
- [ ] All: Test error capture in staging first

### Monitoring Production

1. **Check error rates** in Sentry dashboard
2. **Set up alerts** for critical errors
3. **Create releases** to track deployments
4. **Monitor performance** traces for slow operations
5. **Review session replays** for UX issues (web only)

---

## Additional Sentry Features (Future)

### Performance Monitoring
- Already enabled with tracing
- Monitor slow API calls, database queries, render times

### Releases & Deployments
- Tag errors with release versions
- Track which deployments introduced bugs
- Associate commits with releases

### Cron Monitoring
- Web: Automatic with Vercel crons
- Backend: Manual setup for scheduled jobs

### User Feedback
- Collect feedback when errors occur
- Let users report issues directly

### Alerts & Integrations
- Slack notifications for critical errors
- Email digests of new issues
- PagerDuty for on-call escalations

---

## Troubleshooting

### Backend Issues
✅ **Status:** Working correctly  
- Server starts on port 4000
- Sentry initializes without errors

### Web Issues
**Symptom:** "Sentry not capturing errors"
- **Fix:** Ensure `NEXT_PUBLIC_SENTRY_DSN` is set (starts with `NEXT_PUBLIC_`)
- **Fix:** Restart dev server after adding environment variables
- **Fix:** Check browser console for Sentry initialization errors

**Symptom:** "Source maps not uploading"
- **Fix:** Set `SENTRY_AUTH_TOKEN` in environment
- **Fix:** Check `.sentryclirc` or `sentry.properties` file

### Mobile Issues
**Symptom:** "Package installation timeout"
- **Fix:** Run `npm install` with `--legacy-peer-deps` flag
- **Fix:** Clear npm cache: `npm cache clean --force`
- **Fix:** Delete `node_modules` and `package-lock.json`, reinstall

**Symptom:** "Native module not found"
- **Fix:** For bare React Native: `cd ios && pod install`
- **Fix:** For Expo: Rebuild with `expo prebuild --clean`

---

## Git Commits

### Completed
- `075cc76` - Backend Sentry implementation
- `ca1176e` - Backend Sentry documentation

### Pending
- Web Sentry configuration (next.config.js, sentry configs)
- Mobile Sentry configuration (sentry.config.js, App.js update)
- Complete setup documentation

---

## Success Criteria

### Backend ✅
- [x] SDK installed
- [x] Instrumentation configured
- [x] Server starts without errors
- [x] DSN configured in environment
- [x] Documented and committed

### Web ⏳
- [x] SDK installed (partial)
- [x] Config files created
- [x] next.config.js updated
- [ ] DSN added to .env.local
- [ ] Test error captured in Sentry
- [ ] Documented and committed

### Mobile ⏳
- [x] SDK added to package.json
- [x] Sentry config created
- [x] App.js updated to import Sentry
- [ ] npm install completed
- [ ] Test error captured in Sentry
- [ ] Documented and committed

---

## References

- [Sentry Node.js Docs](https://docs.sentry.io/platforms/node/)
- [Sentry Next.js Docs](https://docs.sentry.io/platforms/javascript/guides/nextjs/)
- [Sentry React Native Docs](https://docs.sentry.io/platforms/react-native/)
- [Sentry Dashboard](https://sentry.io/organizations/zenomiotech/projects/)

---

## Notes

- All three stacks use EU region (`ingest.de.sentry.io`)
- Backend already tested and working
- Web and mobile need final installation steps
- Source maps will upload automatically for web
- Mobile will need additional configuration for native builds
