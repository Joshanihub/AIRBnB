# Secure Development Credentials

## Overview

This document contains development and testing credentials for the BNB SaaS platform. **These credentials are for development/testing purposes only and must never be used in production.**

## Security Warning

⚠️ **CRITICAL SECURITY WARNING** ⚠️

- **NEVER** commit these credentials to version control
- **NEVER** use these passwords in production
- **NEVER** share these credentials outside the development team
- **ALWAYS** change passwords before deployment
- **ALWAYS** use environment variables in production

## Development Database Credentials

### PostgreSQL
```bash
# Development Database
DATABASE_URL="postgresql://bnb_dev:dev_password_123@localhost:5432/bnb_dev"

# Test Database
TEST_DATABASE_URL="postgresql://bnb_test:test_password_123@localhost:5432/bnb_test"

# Redis
REDIS_URL="redis://localhost:6379"
```

### Default Admin Users

#### Super Admin
```json
{
  "email": "superadmin@bnb.dev",
  "password": "SuperAdminDev123!",
  "role": "SUPER_ADMIN",
  "name": "Development Super Admin"
}
```

#### Test Host
```json
{
  "email": "host@bnb.dev", 
  "password": "HostDev123!",
  "role": "HOST",
  "name": "Development Host",
  "business_name": "Test Properties LLC"
}
```

#### Test Client
```json
{
  "email": "client@bnb.dev",
  "password": "ClientDev123!", 
  "role": "CLIENT",
  "name": "Development Client"
}
```

## API Configuration

### JWT Secrets (Development Only)
```bash
JWT_SECRET="development-jwt-secret-key-change-in-production-256-bits-minimum"
JWT_REFRESH_SECRET="development-refresh-secret-key-change-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

### Admin Security (Development)
```bash
ADMIN_LOGIN_ENABLED="true"
ADMIN_IP_ALLOWLIST=""  # Empty for development (allows all IPs)
ADMIN_REQUIRE_2FA="false"  # Disabled for development
ADMIN_SESSION_TIMEOUT="60"  # 60 minutes for development
```

### External Services (Development/Sandbox)

#### M-Pesa Sandbox
```bash
MPESA_CONSUMER_KEY="sandbox_consumer_key"
MPESA_CONSUMER_SECRET="sandbox_consumer_secret"
MPESA_PASSKEY="sandbox_passkey"
MPESA_SHORTCODE="174379"
MPESA_ENVIRONMENT="sandbox"
MPESA_CALLBACK_URL="http://localhost:3000/api/v1/payments/mpesa/callback"
```

#### SendGrid Test
```bash
SENDGRID_API_KEY="SG.test-api-key-for-development-only"
FROM_EMAIL="test@bnb.dev"
```

#### AWS S3 (Development)
```bash
AWS_ACCESS_KEY_ID="AKIADEVACCESSKEY"
AWS_SECRET_ACCESS_KEY="dev_secret_access_key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="bnb-development-assets"
STORAGE_MODE="local"  # Use local storage for development
```

## Testing Credentials

### Payment Testing
```bash
# M-Pesa Test Phone Numbers
MPESA_TEST_PHONE="+254700000000"  # Always succeeds
MPESA_FAIL_PHONE="+254711111111"   # Always fails

# Test Amounts
TEST_AMOUNT_SUCCESS="1000"  # KES 10.00
TEST_AMOUNT_FAIL="50000"    # KES 500.00 (may fail)
```

### Email Testing
```bash
# Test Email Recipients
TEST_EMAIL_TO="test@bnb.dev"
TEST_EMAIL_BCC="admin@bnb.dev"

# Email Templates
TEST_WELCOME_TEMPLATE="welcome_dev"
TEST_BOOKING_CONFIRMATION="booking_confirm_dev"
```

## Security Configuration

### Development Security (Relaxed)
```bash
# CORS (Development)
ALLOWED_ORIGINS="http://localhost:3000,http://localhost:3001"

# Rate Limiting (Disabled for Development)
RATE_LIMIT_WINDOW_MS="0"
RATE_LIMIT_MAX_REQUESTS="999999"

# SSL (Disabled for Development)
FORCE_HTTPS="false"
```

### Session Configuration
```bash
SESSION_SECRET="development-session-secret-change-in-production"
SESSION_TIMEOUT_MS="3600000"  # 1 hour for development
```

## Database Setup Scripts

### Create Development Database
```sql
-- Development Database Setup
CREATE DATABASE bnb_dev;
CREATE USER bnb_dev WITH PASSWORD 'dev_password_123';
GRANT ALL PRIVILEGES ON DATABASE bnb_dev TO bnb_dev;

-- Test Database Setup  
CREATE DATABASE bnb_test;
CREATE USER bnb_test WITH PASSWORD 'test_password_123';
GRANT ALL PRIVILEGES ON DATABASE bnb_test TO bnb_test;

-- Enable Extensions
\c bnb_dev
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

### Seed Development Data
```sql
-- Insert Development Admin
INSERT INTO users (
  email, 
  password_hash, 
  role, 
  name, 
  is_verified,
  is_active,
  created_at,
  updated_at
) VALUES (
  'superadmin@bnb.dev',
  crypt('SuperAdminDev123!', gen_salt('bf')),
  'SUPER_ADMIN',
  'Development Super Admin',
  true,
  true,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Insert Test Host
INSERT INTO users (
  email, 
  password_hash, 
  role, 
  name, 
  business_name,
  is_verified,
  is_active,
  created_at,
  updated_at
) VALUES (
  'host@bnb.dev',
  crypt('HostDev123!', gen_salt('bf')),
  'HOST',
  'Development Host',
  'Test Properties LLC',
  true,
  true,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Insert Test Client
INSERT INTO users (
  email, 
  password_hash, 
  role, 
  name, 
  is_verified,
  is_active,
  created_at,
  updated_at
) VALUES (
  'client@bnb.dev',
  crypt('ClientDev123!', gen_salt('bf')),
  'CLIENT',
  'Development Client',
  true,
  true,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;
```

## API Testing

### Authentication Endpoints
```bash
# Login as Super Admin
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@bnb.dev",
    "password": "SuperAdminDev123!",
    "isAdmin": true
  }'

# Login as Host
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "host@bnb.dev",
    "password": "HostDev123!"
  }'

# Login as Client
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@bnb.dev", 
    "password": "ClientDev123!"
  }'
```

### Admin Endpoints
```bash
# Get Dashboard (requires Super Admin token)
curl -X GET http://localhost:3000/api/v1/admin/overview \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Create Test User
curl -X POST http://localhost:3000/api/v1/admin/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "testuser@bnb.dev",
    "password": "TestPassword123!",
    "role": "CLIENT"
  }'
```

## Development Tools

### Database Management
```bash
# Reset Development Database
cd bnb-backend
npx prisma migrate reset --force
npx prisma db seed

# View Database
npx prisma studio

# Generate New Migration
npx prisma migrate dev --name migration_name
```

### Testing Commands
```bash
# Run All Tests
npm run test

# Run Specific Test Suite
npm run test:unit
npm run test:integration
npm run test:e2e

# Run with Coverage
npm run test:coverage

# Watch Mode
npm run test:watch
```

### Development Server
```bash
# Start Backend
cd bnb-backend
npm run dev

# Start Frontend  
cd ../
npm run dev

# Start Both (Concurrently)
npm run dev:all
```

## Production Migration Checklist

### Before Deployment
- [ ] Change all default passwords
- [ ] Update JWT secrets to strong values
- [ ] Configure production database credentials
- [ ] Set up production Redis instance
- [ ] Configure real M-Pesa credentials
- [ ] Set up production SendGrid API key
- [ ] Configure AWS S3 bucket and credentials
- [ ] Set up SSL certificates
- [ ] Configure production CORS origins
- [ ] Enable rate limiting
- [ ] Set up admin IP allowlist
- [ ] Enable 2FA requirement
- [ ] Configure monitoring and logging
- [ ] Set up backup procedures

### Environment Variables for Production
```bash
# Replace these with production values
DATABASE_URL="postgresql://prod_user:STRONG_PASSWORD@prod-host:5432/bnb_prod"
JWT_SECRET="YOUR_STRONG_256_BIT_JWT_SECRET"
JWT_REFRESH_SECRET="YOUR_STRONG_REFRESH_SECRET"
ADMIN_IP_ALLOWLIST="YOUR_OFFICE_IPS,YOUR_HOME_IPS"
MPESA_CONSUMER_KEY="PRODUCTION_CONSUMER_KEY"
MPESA_CONSUMER_SECRET="PRODUCTION_CONSUMER_SECRET"
SENDGRID_API_KEY="PRODUCTION_SENDGRID_KEY"
AWS_ACCESS_KEY_ID="PRODUCTION_AWS_KEY"
AWS_SECRET_ACCESS_KEY="PRODUCTION_AWS_SECRET"
```

## Security Best Practices

### Password Management
1. **Use Password Manager**: Store credentials securely
2. **Strong Passwords**: Minimum 12 characters with complexity
3. **Regular Rotation**: Change passwords every 90 days
4. **Unique Passwords**: Different passwords for each service
5. **No Sharing**: Never share credentials via email/chat

### Environment Variables
1. **Never Commit**: Exclude .env files from git
2. **Use .env.example**: Provide template without secrets
3. **Production Separation**: Different credentials per environment
4. **Access Control**: Limit who can view production secrets
5. **Audit Trail**: Track access to credentials

### Development Security
1. **Local Development**: Keep development data isolated
2. **Test Data**: Use fake/test data only
3. **No Real User Data**: Never use production data in development
4. **Secure Disposal**: Clean up test data regularly
5. **Access Logs**: Monitor development environment access

## Emergency Procedures

### Compromised Credentials
If development credentials are compromised:

1. **Immediate Action**:
   - Change all passwords immediately
   - Rotate all API keys and secrets
   - Review access logs for unauthorized usage

2. **Investigation**:
   - Check git history for committed secrets
   - Review system access logs
   - Identify potential data exposure

3. **Prevention**:
   - Implement credential rotation policy
   - Add secrets scanning to CI/CD
   - Educate team on security practices

### Data Breach Response
1. **Containment**:
   - Isolate affected systems
   - Change all credentials
   - Enable additional monitoring

2. **Assessment**:
   - Determine scope of breach
   - Identify affected data
   - Document timeline

3. **Recovery**:
   - Restore from clean backups
   - Implement additional security measures
   - Notify stakeholders if required

---

**Remember**: This document contains sensitive information and should be treated accordingly. Always follow security best practices when handling credentials.
