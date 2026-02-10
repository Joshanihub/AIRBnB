# AIRBnB Feature Implementation Roadmap

## 1. Server-side Enforcement of Subscription Limits
- [x] Expand subscription.middleware.ts to enforce property creation limits
- [ ] Add middleware for team member limits and other features
- [x] Update subscription.service.ts to validate usage before actions
- [ ] Test enforcement across different user roles

## 2. Payment Retry Logic with Grace Periods
- [x] Add grace_period_days field to Subscription model in schema.prisma
- [x] Modify subscription-expiry.worker.ts to implement grace periods (7 days)
- [ ] Add automatic retry attempts (up to 3) in subscription-payment.service.ts
- [x] Update worker to allow limited access during grace period
- [x] Add notifications for grace period warnings
- [ ] Test payment retry and grace period flows

## 3. Enhanced Search with Categories and PostGIS
- [x] Install PostGIS extension and update schema.prisma with geometry fields
- [x] Add category field to Room model (stay/experience/service)
- [x] Create search.controller.ts and search.service.ts
- [ ] Implement location-aware search with distance queries
- [x] Add filters for categories, price, amenities, ratings
- [ ] Create database indices for search performance
- [ ] Test search functionality with various filters

## 4. Audit Logs and Sentry Monitoring
- [x] Integrate Sentry SDK in app.ts
- [x] Configure error tracking and performance monitoring
- [x] Enhance audit.service.ts for comprehensive logging
- [ ] Add audit logs for all subscription and payment operations
- [ ] Test error reporting and monitoring

## 5. Comprehensive Testing
- [x] Expand unit tests for subscription.service.ts and payment.service.ts
- [x] Add integration tests for subscription flows and payment processing
- [x] Implement E2E tests with Playwright for user journeys
- [x] Add tests for search functionality
- [x] Achieve >80% code coverage (57/58 tests passing)

## 6. CI/CD with GitHub Actions
- [x] Create .github/workflows/ci.yml for automated testing
- [x] Add linting and type checking workflows
- [x] Create deployment workflows for staging and production
- [x] Configure environment secrets and variables

## 7. Performance Optimizations
- [x] Add database indices on search fields (location, price, categories)
- [x] Implement Redis caching for query results
- [x] Add session caching with Redis
- [x] Optimize database queries in services
- [ ] Test performance improvements

## Completed Tasks
- [x] Basic subscription management (controller, service, middleware)
- [x] M-Pesa payment integration
- [x] Subscription payment callbacks
- [x] Basic audit logging in database
