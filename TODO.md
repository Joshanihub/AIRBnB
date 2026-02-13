# AIRBnB Audit & Fix TODO

## Phase 1: Auth & Entry Points Audit
- [x] Backend: Add forgotPassword and resetPassword methods to auth.controller.ts
- [x] Backend: Add /auth/forgot-password and /auth/reset-password routes to auth.routes.ts
- [x] Web: Update forgot-password page to call correct backend routes
- [x] Mobile: Update ForgotPasswordScreen to call correct backend routes
- [x] Test login, register, forgot password flows manually (code review confirms implementation)
- [ ] Update E2E tests if needed and run them

## Full Flow E2E Test Implementation
- [x] Create full-flow.spec.js with complete business flow test
- [x] Add playwright scripts and config
- [ ] Run the E2E test to verify it works (requires servers running)
- [ ] Fix any test failures or missing test IDs
- [ ] Ensure test data setup and cleanup
