# Production Roadmap - BnB Marketplace

This document outlines the path to a production-ready deployment, focusing on reliability, security, and scalability.

## 1. Requirement Mapping & Status

| Category | Requirement | Status | Priority |
| :--- | :--- | :--- | :--- |
| **Security** | Role-Based Access Control (RBAC) | ✅ Implemented | High |
| **Security** | Strict Auth Constraints (JWT + Refresh) | ✅ Implemented | High |
| **Payments** | M-Pesa Integration (STK Push) | ✅ Implemented | High |
| **Payments** | M-Pesa Callback Handling & Security | ✅ Implemented | High |
| **Payments** | Transaction Logging & Reconciliation | ❌ Pending | Medium |
| **Subscriptions** | Plan Gating (Free vs Pro) | ✅ Implemented | High |
| **Subscriptions** | Automated Expiry & Worker | ✅ Implemented | High |
| **Subscriptions** | Grace Periods & Payment Retries | ❌ Pending | Medium |
| **Reliability** | Centralized Logging (Winston) | ✅ Implemented | Medium |
| **Reliability** | Health Checks & Monitoring | ❌ Pending | Low |
| **DevOps** | Dockerized Environment | ✅ Implemented | Medium |
| **DevOps** | CI/CD Pipelines | ❌ Pending | Low |

## 2. Critical Implementation Tasks (Option B Focus)

### A. M-Pesa Integration Enhancements
- [x] **Callback Validation**: Secure the M-Pesa callback endpoint to ensure only Safaricom can call it.
- [ ] **Idempotency**: Ensure multiple callbacks for the same transaction don't result in duplicate entries.
- [x] **Mobile Number Formatting**: Standardize 254... format for all payment requests.

### B. Subscription Lifecycle Management
- [x] **Background Worker**: Implement a cron job or worker to check for expired subscriptions daily.
- [x] **Subscription Events**: Trigger notifications (Email/SMS) 3 days before expiry.
- [ ] **Dynamic Gating**: Listing limits based on the active plan (e.g., Free: 1 listing, Pro: Unlimited).

## 3. Architectural Decisions & Tradeoffs

### ADR 001: M-Pesa STK Push vs C2B
- **Decision**: Primary focus on STK Push (Lipa na M-Pesa Online).
- **Rationale**: Better UX as the user only enters their PIN on their phone. Lower friction than manual Paybill entry.
- **Tradeoff**: Requires the user to have their phone unlocked and ready.

### ADR 002: Soft vs Hard Subscription Gating
- **Decision**: Hard gating for "Pro" features (e.g., Analytics), Soft gating for "Quantity" features (e.g., Listing counts).
- **Rationale**: Hard gating prevents data leakage. Soft gating allows users to see their content but prevents new additions.

### ADR 003: JWT-based Session Management
- **Decision**: Short-lived Access Tokens + Long-lived Refresh Tokens stored in HTTP-only cookies.
- **Rationale**: Balances security (revocability) with user experience (staying logged in).

## 4. Replicable Patterns

### Pattern: Gated Controller Action
```typescript
// Example of how to gate a specific action in a controller
export const createListing = [
  authenticate,
  requireFeature('listing_limit'), // Checks if user can add more listings
  async (req, res) => {
    // Logic here...
  }
];
```

### Pattern: Service-Level Transaction
Always wrap multi-step payment/subscription updates in a DB transaction:
```typescript
await prisma.$transaction(async (tx) => {
  await tx.payment.update(...);
  await tx.subscription.update(...);
});
```
