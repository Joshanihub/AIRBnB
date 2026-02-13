# Launch Checklist

## 1. Build and Test
- [ ] Backend unit tests pass: `cd bnb-backend && npm test`
- [ ] Backend builds: `cd bnb-backend && npm run build`
- [ ] Frontend builds: `npm run build`
- [ ] Mobile builds validated

## 2. Environment and Secrets
- [ ] `.env` populated from `.env.example`
- [ ] Production database and Redis reachable
- [ ] `EXTERNAL_PROVIDER_MODE=production`
- [ ] All JWT and OAuth secrets rotated
- [ ] Sentry DSN set for production

## 3. Payments and Subscriptions
- [ ] M-Pesa callback URL set: `/api/v1/payments/mpesa/callback`
- [ ] Subscription callback URL set: `/api/v1/subscriptions/mpesa/callback`
- [ ] Callback hardening set (`MPESA_CALLBACK_TOKEN` and/or `MPESA_WEBHOOK_SECRET`)
- [ ] Callback source allowlist configured (`MPESA_ALLOWED_IPS`) if available
- [ ] Payout flow tested (`POST /api/v1/payments/payouts`)
- [ ] Idempotency keys tested for checkout and payouts

## 4. Stripe/PayPal/Flutterwave/Paystack
- [ ] Live API keys configured
- [ ] Webhook/callback secrets configured
- [ ] One successful payment and one failure scenario verified per provider in staging

## 5. Ops and Rollback
- [ ] Dashboard alerts configured (errors, latency, payment failures)
- [ ] Backup and rollback plan validated
- [ ] Runbooks shared with on-call owner
- [ ] Emergency contacts verified
