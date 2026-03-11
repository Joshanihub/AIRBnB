# Mira Platform - Development Credentials
> **⚠️ FOR DEVELOPMENT/TESTING USE ONLY - NEVER COMMIT TO PRODUCTION**
> This file contains test credentials for development and staging environments
> Generated on: $(date +%Y-%m-%d %H:%M:%S)
> Environment: development

## 🛡️ Security Notice
- These credentials are **ONLY** for development and staging environments
- **NEVER** use these credentials in production
- All passwords must be rotated before production deployment
- OTP bypass is enabled in development/staging, disabled in production
- This file is listed in `.gitignore` and should never be committed to version control

---

## Test User Accounts

| Role | Email | Password | Phone | OTP | 2FA | Permissions |
|------|-------|----------|-------|-----|------------|
| **Super Admin** | `admin@bnb.app` | `Admin@12345` | — | ✅ | Full system access |
| **Gatekeeper** | `gatekeeper@bnb.app` | `Gatekeeper@12345` | — | ✅ | Admin access control |
| **Host (Basic)** | `host.dev@bnb.app` | `Host@12345` | `+254711000001` | ❌ | Property management |
| **Host (Premium)** | `host.premium@bnb.app` | `HostPremium@12345` | `+254722000002` | ❌ | Advanced features |
| **Client (Basic)** | `client.dev@bnb.app` | `Client@12345` | `+254733000003` | ❌ | Booking and search |
| **Client (Premium)** | `client.premium@bnb.app` | `ClientPremium@12345` | `+254744000004` | ❌ | Enhanced features |
| **Staff** | `staff@bnb.app` | `Staff@12345` | `+254755000005` | ❌ | Support functions |

---

## 🔐 Authentication Details

### OTP Configuration
- **All test numbers accept OTP**: `123456`
- **Development mode**: OTP bypass enabled
- **Staging mode**: OTP bypass enabled
- **Production mode**: OTP bypass disabled

### Test Phone Numbers
| Phone Number | Purpose | OTP |
|--------------|---------|-----|
| `+254711000001` | Basic Client | 123456 |
| `+254722000002` | Basic Host | 123456 |
| `+254733000003` | Premium Host | 123456 |
| `+254744000004` | Premium Client | 123456 |
| `+254755000005` | Staff | 123456 |

### 2FA Configuration
- **Super Admin**: 2FA enabled with TOTP secret
- **Gatekeeper**: 2FA enabled with TOTP secret
- **Other users**: 2FA disabled by default

---

## 🏠 Test Properties

### Basic Host Properties
- **Owner**: `host.dev@bnb.app`
- **Property 1**: Cozy Apartment in Nairobi
  - Price: 8,000 KES/night
  - Capacity: 2 guests
  - Features: WiFi, Kitchen, Free Parking
- **Property 2**: Modern Studio in Mombasa
  - Price: 6,000 KES/night
  - Capacity: 2 guests
  - Features: Beach access, AC, WiFi

### Premium Host Properties
- **Owner**: `host.premium@bnb.app`
- **Hotel**: Premium Hospitality Hotel
  - **Standard Room**: 12,000 KES/night, 2 guests
  - **Deluxe Room**: 18,000 KES/night, 2 guests
  - **Suite**: 25,000 KES/night, 4 guests
  - **Features**: Room service, Minibar, Housekeeping
- **Room Service Menu**: Available for ordering
  - **Breakfast**: 1,500 KES
  - **Lunch**: 2,000 KES
  - **Dinner**: 3,000 KES
  - **Beverages**: 500 KES

---

## 📅 Test Bookings

### Active Bookings
| Guest | Property | Check-in | Check-out | Status | Total |
|-------|----------|----------|-----------|--------|-------|
| `client.dev@bnb.app` | Cozy Apartment | 2024-12-15 | 2024-12-17 | Confirmed | 16,000 KES |
| `client.premium@bnb.app` | Premium Hotel (Deluxe) | 2024-12-20 | 2024-12-22 | Confirmed | 36,000 KES |

### Room Service Orders
| Guest | Hotel | Order | Status | Amount |
|-------|-------|-------|--------|--------|
| `client.premium@bnb.app` | Premium Hotel | Breakfast | Delivered | 1,500 KES |
| `client.premium@bnb.app` | Premium Hotel | Lunch | Pending | 2,000 KES |

---

## 🎯 Quick Test Scenarios

### Authentication Flows
```bash
# Super Admin Login (requires gatekeeper first)
curl -X POST http://localhost:5000/api/v1/auth/super-admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bnb.app","password":"Admin@12345"}'

# Regular User Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"client.dev@bnb.app","password":"Client@12345"}'

# OTP Verification
curl -X POST http://localhost:5000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+254711000001","otp":"123456"}'
```

### Property Management
```bash
# Get Host Properties
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/v1/hosts/properties

# Create New Property
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Property","description":"Test Description","price_per_night":10000}'
```

### Booking Operations
```bash
# Search Properties
curl "http://localhost:5000/api/v1/search/properties?location=Nairobi&check_in=2024-12-15&check_out=2024-12-17&guests=2"

# Create Booking
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"property_id":1,"check_in":"2024-12-15","check_out":"2024-12-17","guests":2}'
```

---

## 🔧 Environment Configuration

### Development Environment
```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/mira_dev"

# API Configuration
NEXT_PUBLIC_API_URL="http://localhost:5000/api/v1"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Feature Flags
OTP_MOCK_MODE=true
ENABLE_REAL_PAYMENT=false
MASKED_MODE=false
ALLOW_ADMIN_HOST_ACTIONS=true
```

### Staging Environment
```bash
# Database
DATABASE_URL="postgresql://user:password@staging-db:5432/mira_staging"

# API Configuration  
NEXT_PUBLIC_API_URL="https://api-staging.bnb.app/api/v1"
NEXT_PUBLIC_APP_URL="https://staging.bnb.app"

# Feature Flags
OTP_MOCK_MODE=true
ENABLE_REAL_PAYMENT=false
MASKED_MODE=true
ALLOW_ADMIN_HOST_ACTIONS=true
```

---

## 🚀 Quick Start Commands

### Seed Development Data
```bash
# Full development seed
node scripts/seed-dev.js --env=development

# Quick seed (test users only)
node scripts/seed-test-users.js --env=development

# Synthetic data only
node scripts/seed-dev.js --env=development --synthetic-only
```

### Database Operations
```bash
# Reset database
cd bnb-backend
npx prisma migrate reset

# Run seeders
npx prisma db seed

# Generate Prisma client
npx prisma generate
```

### Start Services
```bash
# Start backend
cd bnb-backend
npm run dev

# Start frontend
npm run dev

# Start with specific environment
NODE_ENV=staging npm run dev
```

---

## 🔄 Reset and Regenerate

### Reset All Credentials
```bash
# Clear existing users (development only)
cd bnb-backend
npx prisma migrate reset --force
node scripts/seed-dev.js --env=development
```

### Regenerate This File
```bash
# This file is automatically generated by the seeder
# To regenerate with new credentials:
node scripts/seed-dev.js --env=development
```

### Update Specific User Password
```bash
# Update password for specific user
cd bnb-backend
node scripts/update-user-password.js --email=client.dev@bnb.app --password=NewPassword123
```

---

## 📊 Test Data Summary

### Users Created
- **Total Users**: 8
- **Super Admin**: 1
- **Gatekeeper**: 1
- **Hosts**: 2 (1 basic, 1 premium)
- **Clients**: 2 (1 basic, 1 premium)
- **Staff**: 1

### Properties Created
- **Total Properties**: 4
- **Basic Properties**: 2
- **Hotel Properties**: 1
- **Room Types**: 3 (Standard, Deluxe, Suite)

### Bookings Created
- **Total Bookings**: 2
- **Confirmed**: 2
- **Total Value**: 52,000 KES

### Services Created
- **Room Service Items**: 6
- **Minibar Items**: 3
- **Housekeeping Schedules**: 2

---

## 🐛 Troubleshooting

### Common Issues

#### Login Failures
```bash
# Check if user exists
psql $DATABASE_URL -c "SELECT email, is_active FROM users WHERE email='admin@bnb.app';"

# Check password hash
psql $DATABASE_URL -c "SELECT email, password_hash FROM users WHERE email='admin@bnb.app';"
```

#### OTP Issues
```bash
# Check OTP configuration
echo $OTP_MOCK_MODE

# Verify phone number format
psql $DATABASE_URL -c "SELECT phone FROM users WHERE phone='+254711000001';"
```

#### Database Connection Issues
```bash
# Test database connection
psql $DATABASE_URL -c "SELECT 1;"

# Check database schema
npx prisma db pull
npx prisma generate
```

### Reset Procedures

#### Reset Entire Database
```bash
cd bnb-backend
npx prisma migrate reset --force
node scripts/seed-dev.js --env=development
```

#### Reset Specific User
```bash
# Delete user and recreate
psql $DATABASE_URL -c "DELETE FROM users WHERE email='user@example.com';"
node scripts/seed-dev.js --env=development
```

---

## 📞 Support Contacts

### Development Team
- **Platform Lead**: [Contact Information]
- **Database Admin**: [Contact Information]
- **Security Team**: [Contact Information]

### Documentation
- **API Documentation**: [Link to API docs]
- **Database Schema**: [Link to schema docs]
- **Deployment Guide**: [Link to deployment docs]

---

## 📅 Version History

| Version | Date | Changes | Author |
|--------|------|---------|--------|
| 1.0.0 | 2024-12-01 | Initial credentials file | Dev Team |
| 1.1.0 | 2024-12-15 | Added staff user | Dev Team |
| 1.2.0 | 2024-12-20 | Enhanced test data | Dev Team |

---

*This file is automatically generated and should not be manually edited. Use the seed scripts to regenerate credentials.*
