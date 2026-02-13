# Project Summary - Mira Airbnb-style Marketplace

## Detected Stack & Runtime Versions
- **Frontend**: Next.js 14+ (React 18), TypeScript, Tailwind CSS
- **Backend**: Node.js + Express + TypeScript, Prisma ORM
- **Database**: PostgreSQL with Prisma migrations
- **Mobile**: React Native + Expo
- **Queue/Workers**: Redis + BullMQ
- **Authentication**: JWT, bcrypt, speakeasy (TOTP)
- **Payments**: Multi-provider (M-Pesa, Stripe, PayPal, Flutterwave, Paystack)
- **Storage**: AWS S3 with presigned URLs
- **Monitoring**: Sentry, Winston logging
- **CI/CD**: GitHub Actions

## Entry Points & Top-level Services
- **Web Frontend**: `src/app/` (Next.js App Router)
- **Backend API**: `bnb-backend/src/server.ts` (Express server on port 4000)
- **Mobile App**: `bnb-mobile/App.js` (Expo)
- **Database**: Prisma schema with PostgreSQL
- **Workers**: BullMQ queues for background jobs

## Features Implemented vs Missing
### Implemented
- User authentication (JWT + refresh tokens)
- Role-based access (SUPER_ADMIN, HOST, CLIENT)
- Admin UI with hidden login (Ctrl+Alt+9)
- Multi-provider payment adapters (M-Pesa, Stripe, PayPal, Flutterwave, Paystack)
- Property listings with S3 image upload
- Booking system with availability checks
- Admin dashboard with KPIs and moderation
- Audit logging for admin actions
- TOTP 2FA for admins
- Promotions and subscriptions system
- Real-time messaging (Socket.io)
- Media moderation pipeline
- CI/CD with GitHub Actions

### Missing/Incomplete
- E2E tests (smoke scenario needs implementation)
- Production webhook handling for all providers
- Advanced search (Elasticsearch fallback)
- Mobile parity for all features
- Real-time dashboard updates (Redis pub/sub)
- AI listing description generator
- Smart pricing engine

## Static/Demo Data Locations & Recommended Actions
- **Dev Seeds**: `bnb-backend/src/seed-dev-users.ts` (creates 3 dev accounts)
- **Sample Properties**: `bnb-backend/scripts/seed-sample-properties.js`
- **Subscriptions**: `bnb-backend/src/seed-subscriptions.ts`
- **Amenities/Outcomes**: Various seed files in `bnb-backend/src/`
- **Recommendation**: Move all demo data to NODE_ENV=development gated seeds, remove from production builds

## Architecture Notes
- Monorepo structure with separate packages
- Multi-tenant with role separation
- Event-driven payments with webhook processing
- Scalable with Redis caching and queue workers
- Security-focused with input validation, rate limiting, audit logs

## Production Readiness Checklist
- [ ] Set ALLOW_ADMIN_UI=true after testing
- [ ] Configure production payment keys
- [ ] Set up webhook endpoints with ngrok for testing
- [ ] Enable monitoring (Sentry, Prometheus)
- [ ] Configure CDN for S3 assets
- [ ] Test mobile builds and submissions
- [ ] Implement remaining E2E tests
- [ ] Security audit and penetration testing
