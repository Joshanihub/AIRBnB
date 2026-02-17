# Railway Deployment Guide

## Quick Setup (5 minutes)

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for Railway deployment"
git push origin main
```

### 2. Deploy Backend on Railway
1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your `AIRBnB` repository
4. Select `bnb-backend` folder as root directory
5. Railway will auto-detect Node.js and deploy

### 3. Set Environment Variables
In Railway dashboard → Settings → Variables:

```bash
# Database
DATABASE_URL=postgresql://postgres:password@containers.railway.app:5432/railway

# JWT Secrets
JWT_SECRET=your-super-secure-jwt-secret-min-32-chars
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-min-32-chars

# M-Pesa (Sandbox first)
MPESA_CONSUMER_KEY=your-sandbox-consumer-key
MPESA_CONSUMER_SECRET=your-sandbox-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-sandbox-passkey
MPESA_CALLBACK_URL=https://your-backend-url.railway.app/api/payments/mpesa/callback

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email (SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@yourapp.com

# Storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AI (OpenAI)
OPENAI_API_KEY=your-openai-api-key

# Maps
GOOGLE_MAPS_API_KEY=your-google-maps-key

# Rate Limiting
REDIS_URL=redis://default:password@containers.railway.app:6379

# Security
CORS_ORIGIN=https://your-frontend-domain.vercel.app
GATEKEEPER_SECRET_KEY=your-gatekeeper-secret
GATEKEEPER_USERNAME=gatekeeper
GATEKEEPER_PASSWORD=Gatekeeper@12345
```

### 4. Add PostgreSQL
1. In Railway project → "New Service"
2. Select "PostgreSQL"
3. Railway will provide `DATABASE_URL`
4. Update backend variables with the new URL

### 5. Add Redis (Optional but recommended)
1. "New Service" → "Redis"
2. Get `REDIS_URL`
3. Add to environment variables

### 6. Deploy
Railway will automatically redeploy when you add variables.
Your backend will be available at: `https://your-app-name.up.railway.app`

## Health Check
Backend exposes `/health` endpoint for Railway monitoring.

## Scaling
- Go to Settings → Scaling
- Adjust based on traffic (start with 1 instance)

## Costs
- Backend: ~$5-10/month
- PostgreSQL: ~$5/month (included in many plans)
- Redis: ~$0-5/month

## Production Checklist
- [ ] All environment variables set
- [ ] HTTPS enabled (automatic)
- [ ] Health check passing
- [ ] Database connected
- [ ] M-Pesa callbacks working
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Logs monitored
