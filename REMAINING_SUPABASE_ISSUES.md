# Remaining Supabase Migration Issues

## Summary
FEAT-001 through FEAT-005 completed. Core functionality migrated to backend API. The following files still have Supabase imports but require additional backend endpoints or migration strategy.

## Files Requiring Backend API Migration

### 1. Admin/Gatekeeper Authentication (Priority: HIGH)
These files use Supabase Auth for two-factor gatekeeper system:

- `src/components/admin/SuperAdminGatekeeper.tsx` - Uses Supabase auth + users table query
- `src/components/admin/GatekeeperModal.tsx` - Uses Supabase auth
- `src/app/super-admin-login/page.tsx` - Uses Supabase client
- `src/app/admin/register/page.tsx` - Uses Supabase for admin registration

**Required Backend Work:**
- Add `/auth/gatekeeper-login` endpoint (email/password + role check)
- Add `/auth/admin-register` endpoint
- Update components to use unified API client

### 2. OAuth Callback Route (Priority: HIGH)
- `src/app/auth/callback/route.ts` - Handles OAuth redirects via Supabase

**Required Backend Work:**
- Already has OAuth endpoints in backend (FEAT-001)
- Need to update callback route to use backend OAuth flow
- May need `/auth/oauth/callback` endpoint handler

### 3. Middleware Proxy (Priority: MEDIUM)
- `proxy.ts` - Uses Supabase server client for middleware auth check

**Required Backend Work:**
- Update to use JWT token validation instead
- Remove Supabase server client dependency

### 4. AI Provider Route (Priority: LOW)
- `src/app/api/ai-provider/route.ts` - Uses Supabase for auth/user lookup

**Required Backend Work:**
- Update to use JWT auth middleware
- Remove Supabase server client dependency

## Compiled Dist Files (AUTO-RESOLVED)
These have old imports but will be fixed on rebuild:
- `bnb-backend/dist/routes/cloudinary.routes.js`
- `bnb-backend/dist/routes/host.js`

**Action:** Run `npm run build` in bnb-backend after type fixes

## Package Lock Files (IN PROGRESS)
- Frontend `package-lock.json` not yet updated (npm install timed out)
- Mobile `package-lock.json` not yet updated (npm install timed out)  
- Backend lockfile OK

**Action:** Run `npm install` in frontend and mobile directories to update lockfiles

## Testing Checklist
After remaining migrations:

1. **Auth Flow**
   - [ ] Regular login/register works
   - [ ] Admin login works
   - [ ] Gatekeeper 2FA works
   - [ ] OAuth (Google) works
   - [ ] Password reset works

2. **Data Operations**
   - [ ] Bookings CRUD
   - [ ] Homes/listings CRUD
   - [ ] User profile updates

3. **Mobile App**
   - [ ] Login/register
   - [ ] Booking flow
   - [ ] Profile management

4. **Build/Deploy**
   - [ ] Frontend builds without errors
   - [ ] Mobile builds without errors
   - [ ] Backend builds without errors
   - [ ] Type-check passes all packages

## Migration Strategy for Remaining Files

### Option A: Complete Migration (Recommended)
1. Add missing backend endpoints for gatekeeper/admin auth
2. Update callback route to use backend OAuth
3. Update middleware to use JWT validation
4. Update AI provider route to use JWT
5. Test all auth flows
6. Commit as FEAT-006

### Option B: Temporary Stubs
1. Comment out gatekeeper functionality (rare use case)
2. Disable OAuth callback temporarily
3. Skip AI provider auth for now
4. Focus on core user flows first
5. Add back features incrementally

## Recommendation
**Option A** - These are critical auth features. Better to complete migration now than leave half-migrated.

## Estimated Remaining Work
- Backend endpoints: 2-3 hours
- Frontend updates: 1-2 hours  
- Testing: 1-2 hours
- **Total: 4-7 hours**
