# Payments Runbook

## Supported Providers
- M-Pesa (Kenya)
- Stripe (Global)
- PayPal (Global)
- Flutterwave (Africa)
- Paystack (Africa)

## Active API Endpoints
- Checkout initiation: `POST /api/v1/payments/stk-push` (or `/api/v1/payments/mpesa/stk`)
- Booking callback: `POST /api/v1/payments/mpesa/callback`
- Subscription renewal callback: `POST /api/v1/subscriptions/mpesa/callback`
- Payout initiation: `POST /api/v1/payments/payouts`
- Payout status: `GET /api/v1/payments/payouts/:payout_id/status`
- Payout history: `GET /api/v1/payments/payouts`

## Production Setup
1. Register provider callbacks/webhooks in each dashboard.
2. Set callback trust env vars:
   - `MPESA_CALLBACK_TOKEN`
   - `MPESA_WEBHOOK_SECRET`
   - `MPESA_ALLOWED_IPS` (optional but recommended)
3. Ensure `MPESA_STK_CALLBACK_URL` points to `/api/v1/payments/mpesa/callback`.
4. Validate subscription renewal callback path is `/api/v1/subscriptions/mpesa/callback`.
5. Monitor callback logs for 403 blocks and duplicate callback handling.

## Ngrok for Development
```bash
ngrok http 5000
# Use ngrok URL for callback endpoints in sandbox
```

## Production Keys Setup
1. Obtain production API keys from providers
2. Update .env with production values
3. Test payments in sandbox first
4. Rotate dev keys after go-live

## Security
- Require callback token and/or HMAC signature in production
- Restrict callback source IPs via `MPESA_ALLOWED_IPS`
- Use idempotency keys for checkout and payout creation requests
- Keep callback handlers idempotent (pending -> paid/failed transition only once)
- Store raw payloads in database and mask sensitive fields in logs

## Troubleshooting
- Check webhook delivery logs
- Verify callback token/signature validation headers are present
- Verify callback URL matches production domain
- Test with provider's sandbox
- Monitor payment status in database
