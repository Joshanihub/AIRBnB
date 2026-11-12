# URGENT: Database Credential Rotation Required

**Date:** 2026-11-11  
**Severity:** CRITICAL  
**Action Required:** Immediate

## Issue

DATABASE_URL credentials were **exposed in terminal output** during authentication security investigation.

## Exposed Information

**What was exposed:**
- Database username: `neondb_owner`
- Database password: `npg_mW2YS6gyABei...` (partial shown here)
- Database host: `ep-dry-mouse-aouo25dv-pooler.c-2.ap-southeast-1.aws.neon.tech`
- Database name: `neondb`

**Where it appeared:**
- Terminal output during Prisma operations
- Potentially in session logs
- May be in shell history

## Immediate Actions Required

### 1. Rotate Credentials in Neon Dashboard

**Steps:**
1. Log into Neon console: https://console.neon.tech/
2. Navigate to your project
3. Go to Settings → Reset Password
4. Generate new password
5. Update connection strings

**OR create new role:**
1. In Neon console, go to Roles
2. Create new role with same permissions
3. Delete or disable old `neondb_owner` role
4. Use new role credentials

### 2. Update Local Environment

**File:** `bnb-backend/.env`

```env
# OLD (DO NOT USE - COMPROMISED)
# DATABASE_URL="postgresql://neondb_owner:npg_mW2YS6gyABei@ep-dry-mouse-aouo25dv-pooler..."

# NEW (update with rotated credentials)
DATABASE_URL="postgresql://neondb_owner:<NEW_PASSWORD>@ep-dry-mouse-aouo25dv-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
DIRECT_URL="postgresql://neondb_owner:<NEW_PASSWORD>@ep-dry-mouse-aouo25dv.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

### 3. Update Deployment Configurations

**Locations to check:**
- Environment variables in hosting platform (Vercel, Heroku, AWS, etc.)
- CI/CD secrets (GitHub Actions, GitLab CI, etc.)
- Docker compose files
- Kubernetes secrets
- Any deployment scripts

**GitHub Actions:**
If using GitHub Actions with repository secrets:
1. Go to repository Settings → Secrets and variables → Actions
2. Update `DATABASE_URL` secret
3. Re-run any recent workflow runs

### 4. Verify New Credentials

**Test connection:**
```bash
cd bnb-backend
npm run build
node -e "import('./dist/services/prisma.service.js').then(m => m.default.checkConnection()).then(r => console.log('✅ Connection works:', r)).catch(e => console.error('❌ Connection failed:', e.message))"
```

**Or use psql directly:**
```bash
psql "<NEW_DATABASE_URL>"
```

Should connect without errors.

### 5. Run Prisma Operations

```bash
cd bnb-backend

# Verify Prisma can connect
npx prisma db pull --force

# Should not timeout
# Should show schema synchronized
```

## Security Checklist

After rotation:

- [ ] New credentials generated in Neon
- [ ] `.env` file updated locally
- [ ] Deployment configurations updated
- [ ] CI/CD secrets updated
- [ ] Connection tested successfully
- [ ] Prisma operations work
- [ ] Old credentials revoked/disabled
- [ ] Team notified of rotation
- [ ] No credentials in git history (already not committed)
- [ ] Shell history cleared if needed

## Prevention for Future

### Best Practices

1. **Never log connection strings**
   - ✅ Now implemented: Sanitized logging
   - ✅ Database operations don't expose credentials

2. **Use environment variable tools**
   - Consider: direnv, dotenv-vault, AWS Secrets Manager
   - Prevents accidental exposure

3. **Regular rotation schedule**
   - Rotate database credentials quarterly
   - Rotate after any security incident
   - Rotate after team member departure

4. **Separate credentials per environment**
   - Development database ≠ Production database
   - Test database isolated
   - Different credentials for each

5. **Monitor for exposure**
   - GitHub secret scanning (if committed)
   - Log aggregation with credential detection
   - Regular security audits

## Impact Assessment

**If credentials were compromised:**
- Attacker could read all database data
- Attacker could modify database records
- Attacker could delete data
- Attacker could create new records
- Attacker could perform DoS via connection exhaustion

**Likelihood of compromise:**
- Exposure was in local terminal output
- Not committed to git repository
- Not in public logs (session-local)
- Risk: LOW if rotated immediately
- Risk: MEDIUM if delayed
- Risk: HIGH if never rotated

## Current Database Issues

**Note:** Database connectivity issues are preventing some operations.

**If rotation also fails:**
1. Check Neon dashboard for service status
2. Verify IP whitelist settings
3. Check connection pooler status
4. Try direct (non-pooled) connection
5. Contact Neon support if needed

**Symptoms of current issue:**
```
Connection terminated due to connection timeout
Error: Connection terminated unexpectedly
```

**May be unrelated to credentials** - could be:
- Connection pool exhaustion
- Network timeout
- Neon service issue
- Firewall blocking

**Rotation should still proceed** regardless of connectivity issue.

## Verification After Rotation

Once rotated and connectivity restored:

```bash
cd bnb-backend

# 1. Check connection
npx prisma db pull

# 2. Run migrations
npx prisma migrate deploy

# 3. Test queries
npm test

# 4. Verify application works
npm run dev
# Then test authentication flows manually
```

## Questions?

**How to check if credentials were actually compromised?**
- Check Neon logs for unusual connection sources
- Check database logs for unusual queries
- Monitor for unexpected data changes
- Review user activity logs

**Can I use the same password again?**
- Not recommended
- Generate completely new password
- Use Neon's password generator
- Or use password manager

**Do I need to restart application?**
- Yes, after updating .env
- Application reads DATABASE_URL at startup
- Restart all running services

**Will this affect users?**
- Brief downtime during rotation
- May cause authentication errors during switch
- Users may need to re-authenticate
- Should be < 5 minutes of impact

## Summary

**Risk:** Database credentials exposed  
**Severity:** CRITICAL  
**Time to rotate:** < 30 minutes  
**Impact:** Minimal if done immediately  

**Action:** Rotate credentials NOW, then update all configurations.

**Priority:** This should be done before continuing any other work.

---

**Status:** AWAITING CREDENTIAL ROTATION  
**Next:** Update DATABASE_URL in .env and all deployment configs  
**Then:** Verify connection and proceed with testing
