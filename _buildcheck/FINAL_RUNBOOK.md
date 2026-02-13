# Final Production Runbook - Mira Launch

## Pre-Launch Checklist
- [ ] Review PROJECT_SUMMARY.md for feature completeness
- [ ] Run full test suite: `npm test` in backend
- [ ] Build all packages: `npm run build` everywhere
- [ ] Test admin login: Ctrl+Alt+9 on web login page
- [ ] Verify payment flows in sandbox
- [ ] Verify subscription renewal callback (`/api/v1/subscriptions/mpesa/callback`)
- [ ] Verify host payout flow (`POST /api/v1/payments/payouts`)
- [ ] Check mobile builds: `expo build:android/ios`

## Production Secrets Setup
1. **M-Pesa Production Keys**
   - Obtain from Safaricom developer portal
   - Update MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET
   - Set MPESA_STK_CALLBACK_URL to production webhook URL
   - Set MPESA_CALLBACK_TOKEN and MPESA_WEBHOOK_SECRET
   - Optionally restrict MPESA_ALLOWED_IPS
   - Test STK push in sandbox first

2. **Stripe Production Keys**
   - Switch to live keys: pk_live_xxx, sk_live_xxx
   - Update STRIPE_WEBHOOK_SECRET for live webhooks
   - Configure Stripe Connect for marketplace payouts

3. **Other Payment Providers**
   - PayPal: Switch to live client_id/secret
   - Flutterwave/Paystack: Update to production keys
   - Test all webhook endpoints

4. **S3 & CDN**
   - Create production S3 bucket
   - Configure CloudFront distribution
   - Update S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY

5. **OAuth & External Services**
   - Google OAuth: Update client_id/secret for production domain
   - SendGrid/Twilio: Production API keys
   - Sentry: Production DSN

## Environment Configuration
- Set NODE_ENV=production
- Configure ALLOW_ADMIN_UI=true (after testing)
- Set ADMIN_IP_ALLOWLIST for security
- Enable PROMETHEUS_ENABLED=true
- Configure REDIS_URL for production Redis

## Database Migration
```bash
cd bnb-backend
npm run prisma:migrate
# DO NOT run dev seeds in production
```

## Deployment Steps
1. Deploy backend to production server
2. Deploy frontend to Vercel/Netlify/CDN
3. Submit mobile apps to stores
4. Update DNS and SSL certificates
5. Test all endpoints and flows

## Post-Launch Monitoring
- Monitor Sentry for errors
- Check payment webhook logs
- Check blocked callback logs (403 unauthorized callback source)
- Review admin audit logs
- Monitor Redis queue performance
- Watch database performance

## Rollback Plan
- Keep previous version deployed as backup
- Database backups before migration
- Feature flags for gradual rollout
- Monitor error rates closely

## Security Final Steps
- Rotate all development credentials
- Delete SECURE_DEV_CREDENTIALS.md
- Enable 2FA for all admin accounts
- Set up IP allowlists
- Regular security audits

## Go-Live Command
After all checks pass:
```bash
# Backend
cd bnb-backend && npm run build && npm start

# Frontend
npm run build && npm start

# Mobile
expo publish
```

## Emergency Contacts
- Dev Team: [contact info]
- Payment Providers: Support contacts
- Hosting Provider: Support contacts
