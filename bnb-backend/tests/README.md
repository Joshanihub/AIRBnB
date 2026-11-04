# Integration Tests

## Setup

Integration tests have been updated to use JWT authentication instead of Supabase.

### Configuration

1. Create test users in your database:
   ```bash
   # Set your test password (or use default)
   export TEST_USER_PASSWORD="YourSecurePassword123!"
   
   # Run the seed script (create it based on your needs)
   npx tsx scripts/seed-test-users.ts
   ```

2. Test users should have these roles:
   - CLIENT
   - HOST
   - ADMIN
   - SUPER_ADMIN

3. Configure email addresses in your local test configuration

### Running Tests

```bash
# Ensure backend server is running
npm run dev

# In another terminal, run tests
npm run test:integration
```

## Security Note

**DO NOT commit test credentials, email addresses, or passwords to version control.**

Test files with actual credentials should be:
- Added to .gitignore
- Configured via environment variables
- Kept local to your development environment

## Test Coverage

Current integration tests cover:
- Authentication (login, signup, token refresh)
- User profiles (get, update)
- Room management
- Search and bookings
- Admin access control
