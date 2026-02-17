# Vercel Deployment Guide

## Quick Setup (3 minutes)

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project" → "Import Git Repository"
3. Select your `AIRBnB` repository
4. Vercel will auto-detect Next.js
5. Click "Deploy"

### 3. Set Environment Variables
In Vercel dashboard → Settings → Environment Variables:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://your-backend-url.up.railway.app/api/v1

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-key

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id

# App Configuration
NEXT_PUBLIC_APP_NAME=BNB
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=true
NEXT_PUBLIC_ENABLE_CHAT=true

# Storage (Cloudinary)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset

# Stripe (if using)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
```

### 4. Custom Domain (Optional)
1. In Vercel → Settings → Domains
2. Add your domain (e.g., `bnb.app`)
3. Update DNS to point to Vercel

### 5. Preview Deployments
Vercel automatically creates preview URLs for every PR.
Great for testing before production.

## Performance Optimizations

### Built-in Optimizations
- Automatic image optimization
- Global CDN
- Edge functions
- Automatic HTTPS
- Compression

### Custom Headers
- API routes: No caching for security
- Static assets: Long-term caching
- CORS properly configured

## Scaling & Costs

### Free Tier (Generous)
- 100GB bandwidth/month
- 100 function invocations/day
- Unlimited static sites
- Custom domains

### Pro Tier ($20/month)
- 100GB bandwidth/month
- Unlimited function invocations
- Edge functions
- Advanced analytics
- Team collaboration

## Production Checklist

### Before Going Live
- [ ] All environment variables set
- [ ] API URL pointing to Railway backend
- [ ] Google Maps API key working
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active (automatic)
- [ ] Build successful
- [ ] Preview deployments tested

### Performance Checks
- [ ] Core Web Vitals passing
- [ ] Images loading optimized
- [ ] API responses < 2s
- [ ] Mobile performance good

### Security Checks
- [ ] Environment variables hidden
- [ ] API endpoints protected
- [ ] CORS properly configured
- [ ] No sensitive data in client bundle

## Monitoring

### Vercel Analytics
- Page views
- Web Vitals
- Route performance
- Error tracking

### Custom Monitoring
Add this to your Next.js config:

```javascript
// next.config.js
const { withAxiom } = require('next-axiom');

module.exports = withAxiom({
  // Your existing config
});
```

## Deployment Commands

### Manual Deploy
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to production
vercel --prod

# Deploy preview
vercel
```

### GitHub Integration
- Automatic deployments on push to main
- Preview deployments for PRs
- Rollback functionality

## Troubleshooting

### Common Issues
1. **Build fails**: Check environment variables
2. **API errors**: Verify backend URL and CORS
3. **Images not loading**: Check Cloudinary config
4. **Maps not working**: Verify Google Maps API key

### Debug Mode
```bash
# Deploy with debug logs
vercel --prod --debug
```

## Next Steps
1. Set up custom domain
2. Configure analytics
3. Set up error monitoring (Sentry)
4. Add performance budgets
5. Set up automated testing
