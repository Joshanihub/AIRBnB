# Sentry Setup - HEARTH

**Status:** ✅ Installed | ⏳ Add web DSN only

## Configuration

### Backend ✅ Operational
- **Project:** `hearth-backend`
- **Package:** `@sentry/node`
- **DSN:** Configured in `bnb-backend/.env`
- **Files:** `instrument.js`, `src/server.ts`

### Web ✅ Installed (Needs DSN)
- **Project:** `hearthglobalweb`
- **Package:** `@sentry/nextjs@11.10.0`
- **Files:** `sentry.client.config.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, `next.config.js`
- **Action Required:** Add to `.env.local`:
  ```env
  NEXT_PUBLIC_SENTRY_DSN=<from-dashboard>
  SENTRY_DSN=<from-dashboard>
  ```
- **Get DSN:** https://sentry.io/settings/zenomiotech/projects/hearthglobalweb/keys/

### Mobile ✅ Operational
- **Project:** `hearthglobalmobile`
- **Package:** `@sentry/react-native@6.4.1`
- **DSN:** Hardcoded in `sentry.config.js`
- **Files:** `sentry.config.js`, `App.js`

## Testing

### Backend (Working)
```bash
cd bnb-backend
npm run dev  # Port 4000, Sentry active
```

### Web (After adding DSN)
```bash
npm run dev
# Browser console: myUndefinedFunction()
```

### Mobile
```bash
cd bnb-mobile
npm start
```

## Sampling Rates
- **Development:** 100% traces
- **Production:** 10% traces
- **Errors:** 100% always

## Features
- Error capture (all stacks)
- Performance monitoring (all stacks)
- Session Replay (web: 10% sampling, privacy masked)
- Native crash reporting (mobile)
- Automatic source maps upload (web)

## Deployment
Add Sentry DSNs to environment variables:
- Vercel: `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN`
- Railway: `SENTRY_DSN` (already set)
- EAS: Hardcoded (no action needed)
