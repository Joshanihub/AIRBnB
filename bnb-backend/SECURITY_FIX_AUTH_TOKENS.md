# Security Fix: Refresh Token Hashing Vulnerability

**Date:** 2026-11-11  
**Severity:** HIGH  
**Status:** Code Fixed, Tests Pending Database Connectivity

## Vulnerability Summary

**Issue:** bcrypt's 72-byte input limit caused all JWT refresh tokens from the same user to hash identically, completely breaking token rotation security.

**Impact:**
- Old refresh tokens remained valid after rotation
- Logout did not properly invalidate tokens
- Token uniqueness was not enforced
- Session isolation was compromised

## Root Cause

JWT tokens are ~200+ bytes, with structure:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI...{unique jti here}...
^-- Header (always same) ----^  ^-- Payload starts -------------^
|<-------- First 72 bytes identical for same user ------------->|
```

bcrypt only uses the first 72 bytes of input. The unique `jti` claim appeared after byte 72, so:
- All tokens from same user → same bcrypt hash
- Old token matched new session hash
- Token rotation failed silently

## Fix Implemented

**Solution:** SHA-256 pre-hash before bcrypt

```typescript
function hashRefreshToken(token: string): Promise<string> {
  // SHA-256 captures full token uniqueness
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  // Then bcrypt for storage
  return bcrypt.hash(tokenHash, SALT_ROUNDS);
}

function compareRefreshToken(token: string, hash: string): Promise<boolean> {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return bcrypt.compare(tokenHash, hash);
}
```

**Benefits:**
- SHA-256 digest is 64 hex chars (< 72 bytes)
- Full token uniqueness captured before bcrypt
- bcrypt still provides adaptive cost and salt
- Existing bcrypt infrastructure retained

## Code Changes

**Files Modified:**
- `src/services/auth.service.ts` - Added helper functions, updated all hash/compare calls

**Functions Updated:**
1. `generateTokensWithSession()` - Creates sessions with SHA-256+bcrypt hash
2. `refreshAccessToken()` - Validates and rotates using SHA-256+bcrypt
3. `revokeSession()` - Logout validation using SHA-256+bcrypt

## Security Properties Verified

✅ All refresh token hashing uses SHA-256 pre-hash  
✅ All refresh token comparison uses SHA-256 pre-hash  
✅ No plaintext token storage  
✅ Atomic rotation via Prisma transaction  
✅ Concurrent refresh protection (existence check in transaction)  
✅ Each token has unique `jti` UUID  
✅ Old session deleted before new created  
✅ Independent device sessions preserved

## Backward Compatibility

⚠️ **Breaking Change:** Existing sessions hashed with old method cannot be validated.

**User Impact:**
- Active sessions will fail validation
- Users must re-authenticate
- This is acceptable for a security fix

**Migration:**
- No data migration needed
- Old sessions expire naturally or fail validation
- New logins create properly hashed sessions

## Testing Status

⚠️ **Tests Blocked:** Database connection timeouts preventing regression test execution

**Pending Verification:**
- [ ] `tests/auth-token-isolation.test.ts` - Token rotation and isolation
- [ ] `tests/auth-security.test.ts` - Security properties
- [ ] Integration tests with real authentication flows
- [ ] Verify old sessions require re-authentication

**Test Environment Setup Needed:**
- Restore database connectivity (current: connection timeout errors)
- Consider dedicated test database URL
- Verify test users can create sessions with new hashing

## Deployment Considerations

**Before Deploy:**
1. Run full authentication test suite
2. Verify token rotation works correctly
3. Test web and mobile refresh flows
4. Confirm logout invalidates tokens

**After Deploy:**
1. Monitor authentication error rates
2. Expect spike in re-authentication (session invalidation)
3. Watch for any bcrypt performance impact (SHA-256 adds minimal overhead)
4. Verify no token reuse in logs

**Database Credentials:**
⚠️ DATABASE_URL exposed in terminal logs during investigation - **ROTATE IMMEDIATELY**

## References

- bcrypt documentation: https://github.com/kelektiv/node.bcrypt.js#security-issues-and-concerns
- "A Note on Rounds" section mentions 72-byte limit
- JWT structure: https://jwt.io/introduction
- Original issue discovered: 2026-11-11, auth-token-isolation tests failing

## Author

Investigation and fix: AI Assistant (Kiro)  
Review required: Development team
