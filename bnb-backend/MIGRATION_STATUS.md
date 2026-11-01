# Supabase → Neon PostgreSQL Migration Status

**Date:** November 1, 2026  
**Project:** Hearth (formerly AIRBnB)  
**Migration Phase:** 2 - Database Setup & Core Services

## ✅ Phase 1 Complete: Prisma Schema Design

- Created complete Prisma schema with 17 models
- All enums defined (Role, RoomStatus, BookingStatus, etc.)
- All relations configured
- Indexes on foreign keys and frequently queried fields
- Reset token fields added for password recovery

## ✅ Phase 2 Progress: Prisma Client Generation & Core Services

### Database Setup
- [x] Prisma schema created at `prisma/schema.prisma`
- [x] prisma.config.ts created for Prisma 7.x
- [x] Initial migration created: `20261101161407_init`
- [x] Reset token migration: Added `resetToken` and `resetTokenExpiry` fields
- [x] Database tables created in Neon PostgreSQL
- [x] Prisma Client generated to `src/generated/prisma`

### Dependencies Installed
- [x] bcrypt + @types/bcrypt (password hashing)
- [x] jsonwebtoken + @types/jsonwebtoken (JWT auth)
- [x] @prisma/adapter-neon (Prisma 7.x Neon adapter)
- [x] @neondatabase/serverless (Neon serverless driver)
- [x] ws + @types/ws (WebSocket for Neon)

### Services Created
- [x] `prisma.service.ts` - Singleton Prisma Client with Neon adapter
- [x] `auth.service.ts` - Complete authentication (register, login, password management, JWT)
- [x] `auth-password.service.ts` - Password change, reset, email verification (migrated from Supabase)

### Files Updated
- [x] `healthCheck.ts` - Now uses Prisma instead of Supabase
- [x] `server.ts` - Added graceful shutdown with Prisma disconnect
- [x] `instrument.js` - Moved to `src/` directory (Sentry)
- [x] `tsconfig.json` - Fixed deprecations and exclusions

### Server Status
- [x] Server runs on port 4000
- [x] Health endpoint responsive: `/health`
- [x] TypeScript compilation passes
- [x] No build errors

## ⚠️ Current Issue: Neon Pool Connection

**Problem:** The @neondatabase/serverless Pool is not receiving the connection string properly, despite DATABASE_URL being correctly set in environment variables.

**Error:**
```
No database host or connection string was set, and key parameters have default values 
(host: localhost, user: amani, db: amani, password: null)
```

**Environment Variables Confirmed:**
- DATABASE_URL: `postgresql://neondb_owner:npg_o8MW7COBqZAm@ep-dry-mouse-aouo25dv-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
- DIRECT_URL: `postgresql://neondb_owner:npg_o8MW7COBqZAm@ep-dry-mouse-aouo25dv.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`

**Attempted Solutions:**
1. ✅ Simplified DATABASE_URL (removed `channel_binding=require`)
2. ✅ Used Proxy pattern for lazy initialization
3. ✅ Added explicit Pool configuration
4. ❌ Pool still not connecting (likely Prisma 7.x + Neon adapter issue)

**Next Steps:**
1. Try using `pg` adapter instead of Neon adapter
2. OR: Downgrade to Prisma 6.x which has more stable adapter support
3. OR: Use direct PostgreSQL connection without pooling for development

## 📋 Remaining Migration Tasks

### Phase 3: Migrate Controllers & Routes
- [ ] Update auth controllers to use new auth.service
- [ ] Migrate auth.middleware.ts (JWT verification)
- [ ] Migrate permissions.middleware.ts
- [ ] Migrate super-admin.middleware.ts

### Phase 4: Migrate Data Services
**Priority Order:**
1. [ ] users.service.ts
2. [ ] rooms.service.ts
3. [ ] bookings.service.ts
4. [ ] payments.service.ts
5. [ ] reviews.service.ts
6. [ ] messages.service.ts
7. [ ] notifications.service.ts
8. [ ] favorites.service.ts
9. [ ] search.service.ts
10. [ ] recommendations.service.ts
11. [ ] subscriptions.service.ts
12. [ ] admin.service.ts
13. [ ] super-admin.service.ts
14. [ ] HostService.ts
15. [ ] scheduled-jobs.service.ts

### Phase 5: Cleanup
- [ ] Remove Supabase package: `npm uninstall @supabase/supabase-js`
- [ ] Delete `config/supabase.ts`
- [ ] Remove Supabase env vars from `config/env.ts` validation
- [ ] Update `.env.example` files
- [ ] Delete Supabase migration scripts
- [ ] Update documentation

### Phase 6: Testing
- [ ] Test all API endpoints
- [ ] Verify authentication flow
- [ ] Test CRUD operations on all models
- [ ] Verify relationships and cascading deletes
- [ ] Performance testing
- [ ] Error handling verification

### Phase 7: Frontend Integration
- [ ] Update frontend API calls
- [ ] Test mobile app connectivity
- [ ] Update web app authentication

## 📊 Progress Summary

- **Database Schema:** ✅ 100% Complete
- **Prisma Setup:** ✅ 95% Complete (connection issue remains)
- **Core Services:** ✅ 15% Complete (auth services done)
- **Controllers/Middleware:** ⏸️ 0% (blocked by connection issue)
- **Data Services:** ⏸️ 0% (blocked by connection issue)
- **Overall Migration:** ~20% Complete

## 🔧 Technical Notes

### Prisma 7.x Changes
- No longer uses `url` in schema.prisma datasource
- Requires `prisma.config.ts` for database URLs
- Requires driver adapter (cannot connect directly)
- Migration commands use DIRECT_URL from prisma.config.ts

### Authentication Architecture
- **Old:** Supabase Auth (email/password, OAuth, magic links)
- **New:** Custom JWT-based auth with bcrypt password hashing
  - Access tokens: 15 minutes
  - Refresh tokens: 7 days
  - Password reset tokens: 1 hour (stored in database)

### Database Schema Naming
- Prisma models use camelCase (e.g., `emailVerified`)
- Database columns use snake_case via `@map()` (e.g., `email_verified`)
- This maintains compatibility with existing Supabase column names

## 🚀 When Ready to Resume

1. **Fix Neon Pool connection** (try alternative adapters)
2. **Verify database operations** with a simple test query
3. **Migrate auth middleware** to use new JWT verification
4. **Migrate users.service.ts** as the first data service
5. **Test end-to-end authentication flow**
6. **Continue with remaining services** in priority order
