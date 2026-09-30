# 🚀 AIRBnB - Complete Deployment Guide
## Frontend, Mobile, and Backend Deployment Instructions

---

## 📋 Table of Contents
1. [Backend Deployment](#backend-deployment)
2. [Frontend Deployment](#frontend-deployment)
3. [Mobile App Deployment](#mobile-app-deployment)
4. [Production Checklist](#production-checklist)

---

# 🛠️ BACKEND DEPLOYMENT

## Database Setup (Required First)

Before deploying backend, ensure your Supabase database is set up with all required tables:

### Run Migrations
```bash
# Go to your Supabase project dashboard
# Click "SQL Editor" → "New Query"
# Copy and run each migration file in order:

# 1. 001_enforce_auth_constraints.sql
# 2. 002_add_admin_features.sql
# 3. 003_add_admin_approval_fields.sql
# 4. 004_platform_features.sql
# 5. 005_add_messaging_system.sql  <- NEW (for messaging)

# Or run them all:
cd bnb-backend
cat migrations/*.sql | pbcopy  # macOS
# paste into Supabase SQL editor
```

### What's Created
- ✅ Users table with roles
- ✅ Rooms/listings table
- ✅ Bookings table
- ✅ Payments table
- ✅ Reviews table
- ✅ Admin tables
- ✅ **Messages table** (NEW)
- ✅ **Blocked users table** (NEW)

---

## Option 1: Railway.app (Recommended - Simplest)

### Prerequisites
- Railway account (free tier available)
- GitHub repository connected

### Step-by-Step

1. **Connect GitHub to Railway**
   ```bash
   # Go to railway.app
   # Click "New Project" → "Deploy from GitHub"
   # Connect your GitHub account
   # Select AIRBnB repository
   ```

2. **Set Environment Variables**
   - In Railway dashboard, go to `Variables`
   - Add these variables:
   ```
   DATABASE_URL=your_supabase_connection_string
   SUPABASE_URL=https://tdinzhvuanppoitiweqt.supabase.co
   SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   JWT_SECRET=your_jwt_secret
   NODE_ENV=production
   PORT=3000

   # Payment Integration
   MPESA_CONSUMER_KEY=your_key
   MPESA_CONSUMER_SECRET=your_secret
   MPESA_PASSKEY=your_passkey

   # Image Storage
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   # Monitoring
   SENTRY_DSN=your_sentry_dsn

   # Security
   ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
   FRONTEND_URL=https://yourdomain.com
   ```

3. **Deploy**
   ```bash
   # Push to main branch - Railway auto-deploys
   git push origin main
   ```

4. **Verify Deployment**
   ```bash
   # Check logs in Railway dashboard
   # Test health: https://your-railway-url/api/v1/auth/health
   ```

---

## Option 2: Vercel with Serverless Functions

### Prerequisites
- Vercel account
- Backend refactored for serverless (requires changes)

### Limitation
⚠️ Vercel is optimized for Next.js frontend. For backend, Railway is better.

---

## Option 3: Heroku (Free tier ended, paid only)

### Prerequisites
- Heroku account
- Heroku CLI installed

### Commands
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create airbnb-backend

# Set environment variables
heroku config:set DATABASE_URL=...
heroku config:set SUPABASE_URL=...
heroku config:set SUPABASE_SERVICE_ROLE_KEY=...

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

---

## Option 4: Docker + AWS/DigitalOcean (Advanced)

### Build Docker Image
```bash
cd bnb-backend

# Build image
docker build -t airbnb-backend:latest .

# Test locally
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e SUPABASE_URL="..." \
  airbnb-backend:latest

# Push to registry (AWS ECR or Docker Hub)
docker tag airbnb-backend:latest your-registry/airbnb-backend:latest
docker push your-registry/airbnb-backend:latest
```

### Deploy to AWS ECS
```bash
# Create ECS cluster
# Create task definition from Docker image
# Create service and load balancer
# Point domain to load balancer
```

### Deploy to DigitalOcean App Platform
```bash
# Go to digitalocean.com
# New App → GitHub → Select repo
# Set build command: npm run build
# Set run command: npm start
# Set environment variables
# Deploy
```

---

## Verify Backend is Running

```bash
# Test health endpoint
curl https://your-backend-url/api/v1/auth/health

# Expected response:
# {"status":"UP","mode":"production",...}

# Test messaging endpoint (requires auth)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://your-backend-url/api/v1/messages/conversations

# Test rooms endpoint (no auth needed)
curl https://your-backend-url/api/v1/rooms/search

# Test payments endpoint (no auth needed)
curl https://your-backend-url/api/v1/payments/validate-phone/254712345678
```

---

# 🌐 FRONTEND DEPLOYMENT

## Option 1: Vercel (Recommended for Next.js)

### Prerequisites
- Vercel account
- GitHub repo connected

### Step-by-Step

1. **Connect to Vercel**
   ```bash
   # Go to vercel.com
   # Click "New Project"
   # Import from GitHub
   # Select AIRBnB repository
   ```

2. **Set Environment Variables**
   - In Vercel dashboard, go to Settings → Environment Variables
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url/api/v1
   NEXT_PUBLIC_SUPABASE_URL=https://tdinzhvuanppoitiweqt.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```

3. **Deploy**
   ```bash
   # Push to main - auto deploys
   git push origin main
   ```

4. **Custom Domain**
   - Go to Vercel Settings → Domains
   - Add your custom domain
   - Update DNS records

### Verification
```bash
# Test frontend
curl https://your-domain.com

# Check environment variables are loaded
curl https://your-domain.com/api/health
```

---

## Option 2: Netlify

### Step-by-Step
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=.next

# Or connect GitHub for auto-deploy
netlify init
```

---

## Option 3: AWS Amplify

```bash
# Install AWS Amplify CLI
npm install -g @aws-amplify/cli

# Initialize
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

---

## Option 4: Self-Hosted (VPS)

### Prerequisites
- VPS with Ubuntu 20.04+
- Node.js 18+ installed
- Nginx installed

### Commands
```bash
# SSH into server
ssh root@your-vps-ip

# Clone repo
git clone https://github.com/Joshanihub/AIRBnB.git
cd AIRBnB

# Install dependencies
npm install

# Build Next.js
npm run build

# Install PM2 for process management
npm install -g pm2

# Start with PM2
pm2 start npm --name "airbnb-frontend" -- start

# Setup Nginx reverse proxy
sudo nano /etc/nginx/sites-available/default

# Add this:
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable SSL with Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com

# Restart Nginx
sudo systemctl restart nginx
```

---

# 📱 MOBILE APP DEPLOYMENT

## iOS Deployment (App Store)

### Prerequisites
- Apple Developer Account ($99/year)
- Mac with Xcode
- iOS device for testing

### Step-by-Step

1. **Build for iOS**
   ```bash
   cd bnb-mobile

   # Install EAS CLI
   npm install -g eas-cli

   # Login
   eas login

   # Build iOS
   eas build --platform ios
   ```

2. **Create App Store Connect Record**
   - Go to App Store Connect
   - Create new app
   - Fill in app details, screenshots, privacy policy
   - Set pricing tier

3. **Submit for Review**
   - Upload build from EAS
   - Fill in review information
   - Submit for review

4. **Wait for Approval**
   - Apple reviews in 1-2 days
   - Once approved, app appears on App Store

### Manual Build (If using native Xcode)
```bash
cd bnb-mobile/ios
open AIRBnB.xcworkspace
# Set team ID, signing certificate
# Product → Archive
# Upload to App Store Connect
```

---

## Android Deployment (Google Play Store)

### Prerequisites
- Google Play Developer Account ($25 one-time)
- Android device or emulator

### Step-by-Step

1. **Build for Android**
   ```bash
   cd bnb-mobile

   # Using Expo
   eas build --platform android
   ```

2. **Create Google Play Console Record**
   - Go to play.google.com/console
   - Create new app
   - Fill in app details
   - Add screenshots, privacy policy, content rating

3. **Generate Signed APK**
   ```bash
   # EAS will handle this automatically
   # Or manually:
   cd android
   ./gradlew bundleRelease
   ```

4. **Upload to Google Play**
   - Upload AAB (Android App Bundle) from EAS
   - Set pricing tier
   - Complete testing information

5. **Roll Out**
   - Start with 25% rollout
   - Monitor crashes
   - Expand to 100% after verification

### APK Distribution (Sideload)
```bash
# For direct distribution without Play Store:
eas build --platform android
# Download APK from EAS
# Share with users
# Users install via: adb install app.apk
```

---

## iOS and Android (Using EAS Managed Workflow)

### Complete Flow
```bash
# Install EAS CLI
npm install -g eas-cli

cd bnb-mobile

# Configure
eas init

# Build
eas build --platform all  # Builds both iOS and Android

# Preview on device
eas build --platform ios --distribution simulator

# Submit to stores
eas submit --platform ios --latest
eas submit --platform android --latest
```

---

## Testing Before Submission

```bash
# Local testing
npm start

# Emulator testing (iOS)
npx expo start --ios

# Emulator testing (Android)
npx expo start --android

# Run tests
npm test

# Build APK for testing
eas build --platform android --distribution internal
```

---

# ✅ PRODUCTION CHECKLIST

## Security

- [ ] All API endpoints require authentication
- [ ] HTTPS/SSL enabled on all domains
- [ ] CORS properly configured (only allowed origins)
- [ ] Rate limiting enabled on all endpoints
- [ ] Input validation on all forms
- [ ] SQL injection prevention (using parameterized queries)
- [ ] XSS protection enabled
- [ ] CSRF tokens implemented
- [ ] Sensitive data not logged
- [ ] API keys not exposed in frontend code

## Performance

- [ ] Database indexes created
- [ ] Frontend assets minified and compressed
- [ ] Images optimized and lazy-loaded
- [ ] CDN configured for static assets
- [ ] Caching headers set properly
- [ ] Database connection pooling enabled
- [ ] API response times < 500ms
- [ ] Frontend page load time < 3s

## Reliability

- [ ] Error logging (Sentry/Rollbar)
- [ ] Monitoring and alerting setup
- [ ] Database backups automated (daily)
- [ ] Health check endpoints configured
- [ ] Load balancer with auto-scaling
- [ ] Graceful shutdown handling
- [ ] Retry logic for external APIs
- [ ] Circuit breaker pattern implemented

## Operations

- [ ] SSL certificate auto-renewal
- [ ] Database migration strategy
- [ ] Deployment rollback plan
- [ ] Emergency access procedures
- [ ] Incident response plan
- [ ] Runbooks for common issues
- [ ] Log aggregation setup
- [ ] Environment variable management

## Testing

- [ ] Unit tests passing (npm test)
- [ ] Integration tests passing
- [ ] E2E tests covering critical flows
- [ ] Load testing done
- [ ] Security testing done
- [ ] Browser compatibility tested
- [ ] Mobile responsiveness verified
- [ ] Accessibility compliance checked

## Monitoring

```bash
# Setup monitoring dashboard
# Tools: Datadog, New Relic, CloudWatch

# Key metrics to monitor:
- API response times
- Error rates (4xx, 5xx)
- Database query performance
- Memory usage
- CPU usage
- Request volume
- User sessions
- Conversion funnel
```

## Environment Variables Template

**Backend (.env.production)**
```
DATABASE_URL=postgresql://user:pass@host/db
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=xxx
JWT_SECRET=xxx
NODE_ENV=production
PORT=3000
MPESA_CONSUMER_KEY=xxx
MPESA_CONSUMER_SECRET=xxx
CLOUDINARY_CLOUD_NAME=xxx
SENTRY_DSN=https://xxx@sentry.io/xxx
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
LOG_LEVEL=info
```

**Frontend (.env.production)**
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

**Mobile (.env.production)**
```
EXPO_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=xxx
```

---

## Deployment Sequence (Recommended)

1. **Week 1: Testing**
   - Run full integration test suite
   - Load test backend
   - Manual QA on all flows

2. **Week 2: Staging**
   - Deploy to staging environment
   - Test with real data volume
   - Security audit
   - Performance benchmarking

3. **Week 3: Soft Launch**
   - Deploy to production
   - Beta test with small user group
   - Monitor error rates and performance
   - Collect user feedback

4. **Week 4: Full Launch**
   - Public announcement
   - App Store submissions (iOS/Android)
   - Marketing campaign
   - Full production traffic

---

## Post-Launch Operations

```bash
# Daily checks
- Monitor error rates
- Check database performance
- Review user feedback
- Update status page

# Weekly
- Review security logs
- Update dependencies (npm audit)
- Analyze usage patterns
- Plan improvements

# Monthly
- Full security audit
- Database maintenance/optimization
- Capacity planning
- Performance review meeting
```

---

## Useful Commands

```bash
# Backend
cd bnb-backend
npm run build      # Compile TypeScript
npm start          # Start production server
npm run dev        # Start development server
npm run seed:dev   # Seed test data

# Frontend
cd ..
npm run build      # Build Next.js
npm start          # Start Next.js
npm run dev        # Development with hot reload

# Mobile
cd bnb-mobile
npm start          # Start Expo
eas build          # Build for stores
eas submit         # Submit to App Store/Play Store
```

---

## Support & Troubleshooting

### Backend Issues
- **High response time**: Check database indexes, add caching
- **Memory leak**: Monitor with `npm top`, profile with Node profiler
- **Database connection errors**: Check connection pool size
- **Payment failures**: Verify M-Pesa credentials, check network

### Frontend Issues
- **Slow page load**: Optimize images, lazy load components, enable CDN
- **Blank page**: Check console errors, verify API URL
- **Mobile responsiveness**: Test on actual devices
- **Auth issues**: Verify Supabase configuration

### Mobile Issues
- **App crashes**: Check logs in Expo dashboard
- **Build failures**: Clear cache (`eas build --clear-cache`)
- **Store rejection**: Review store guidelines, add required permissions

---

## Next Steps After Deployment

1. **Setup Analytics**
   - Google Analytics for frontend
   - Mixpanel for mobile
   - Custom event tracking

2. **Setup Customer Support**
   - Email/chat support system
   - FAQ page
   - Feedback form

3. **Implement Notifications**
   - Booking confirmations
   - Payment receipts
   - Messages from hosts
   - Promotions

4. **Gather Feedback**
   - User surveys
   - App store reviews
   - Direct user interviews

5. **Plan Next Features**
   - Based on user feedback
   - Analytics insights
   - Competitive analysis

---

**Good luck with your launch! 🚀**
