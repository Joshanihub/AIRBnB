# 🚀 BNB Platform Deployment Runbook

## 📋 Pre-Deployment Checklist

### ✅ Backend (Railway) Setup
- [ ] GitHub repository pushed and up-to-date
- [ ] Railway account created and billing setup
- [ ] Railway PostgreSQL database provisioned
- [ ] All environment variables configured in Railway
- [ ] Database migrations run successfully
- [ ] Health check endpoint `/health` responding
- [ ] CORS configured for frontend domain
- [ ] Rate limiting active on all endpoints
- [ ] Security headers configured
- [ ] SSL certificate active (automatic with Railway)

### ✅ Frontend (Vercel) Setup  
- [ ] GitHub repository connected to Vercel
- [ ] Environment variables configured in Vercel
- [ ] Build process completes successfully
- [ ] Preview deployments working
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active (automatic with Vercel)
- [ ] API endpoints reachable from frontend
- [ ] Maps integration working
- [ ] Image uploads functional
- [ ] Responsive design tested

### ✅ Mobile App (Expo) Setup
- [ ] `eas.json` configured with production URLs
- [ ] `app.json` updated with production settings
- [ ] Build profiles tested (development, preview, production)
- [ ] Google Play Console account ready
- [ ] Apple Developer account ready
- [ ] App store listings prepared
- [ ] Build artifacts generated successfully
- [ ] TestFlight/internal testing setup

### ✅ Third-Party Services
- [ ] **Cloudinary**: Account created, API keys configured
- [ ] **Google Maps**: API key generated, billing enabled
- [ ] **OpenAI**: API key configured, usage limits set
- [ ] **SendGrid**: Account verified, templates ready
- [ ] **M-Pesa**: Sandbox → Production migration complete
- [ ] **Redis**: Cache instance provisioned (if needed)
- [ ] **AWS S3**: Bucket created, IAM policies configured

### ✅ Security & Compliance
- [ ] All secrets stored in platform secrets managers
- [ ] No hardcoded secrets in code
- [ ] HTTPS enforced everywhere
- [ ] Security headers configured
- [ ] Rate limiting active
- [ ] Input validation implemented
- [ ] SQL injection prevention active
- [ ] XSS protection enabled
- [ ] CORS properly configured
- [ ] Authentication flows tested
- [ ] Admin access controls verified

## 🚀 Deployment Steps

### Phase 1: Backend Deployment
```bash
# 1. Push latest code to GitHub
git add .
git commit -m "Production deployment prep"
git push origin main

# 2. Deploy to Railway
# - Connect repository to Railway
# - Configure environment variables
# - Trigger deployment
# - Wait for health check to pass
# - Test API endpoints

# 3. Verify database
# - Run migrations: `prisma migrate deploy`
# - Seed data if needed
# - Test database connections
```

### Phase 2: Frontend Deployment
```bash
# 1. Update environment variables
# - Set NEXT_PUBLIC_API_URL to Railway URL
# - Configure other public variables

# 2. Deploy to Vercel
# - Connect repository to Vercel
# - Configure environment variables
# - Trigger deployment
# - Test frontend functionality

# 3. Verify integration
# - Test API calls
# - Verify authentication flow
# - Test payment processing
# - Check image uploads
```

### Phase 3: Mobile App Deployment
```bash
# 1. Build for production
eas build --platform all --profile production

# 2. Submit to stores
# Android:
eas submit --platform android --profile production

# iOS:
eas submit --platform ios --profile production

# 3. Set up store listings
# - Upload screenshots
# - Write descriptions
# - Set pricing
# - Configure in-app purchases if applicable
```

## 🔍 Post-Deployment Verification

### Critical Functionality Tests
- [ ] User registration and login
- [ ] Property creation and listing
- [ ] Booking flow end-to-end
- [ ] Payment processing (M-Pesa)
- [ ] Image uploads to Cloudinary
- [ ] Maps integration
- [ ] Email notifications
- [ ] Admin dashboard access
- [ ] Real-time notifications (WebSocket)
- [ ] Search and filtering

### Performance Tests
- [ ] Page load times < 3 seconds
- [ ] API response times < 500ms
- [ ] Mobile app performance smooth
- [ ] Database queries optimized
- [ ] Image loading optimized

### Security Tests
- [ ] Authentication bypass attempts
- [ ] SQL injection attempts
- [ ] XSS prevention
- [ ] Rate limiting effectiveness
- [ ] CORS enforcement
- [ ] HTTPS enforcement

### Monitoring Setup
- [ ] Error tracking (Sentry) configured
- [ ] Performance monitoring active
- [ ] Uptime monitoring setup
- [ ] Log aggregation configured
- [ ] Alert thresholds set

## 📊 Production Monitoring

### Key Metrics to Monitor
- **Uptime**: 99.9% target
- **Response Time**: < 500ms average
- **Error Rate**: < 1%
- **Database Performance**: < 100ms query time
- **User Engagement**: Daily active users
- **Conversion Rate**: Booking completion
- **Revenue**: Daily/weekly totals

### Alert Thresholds
- **Downtime**: > 5 minutes
- **Error Rate**: > 5%
- **Response Time**: > 2 seconds
- **Database Connections**: > 80% capacity
- **Memory Usage**: > 85%
- **Disk Space**: > 90%

### Daily Health Checks
```bash
# Backend health
curl https://your-backend.railway.app/health

# Frontend accessibility
curl https://your-domain.vercel.app

# Database connectivity
# Check connection logs in Railway

# Third-party services
# Test Cloudinary uploads
# Verify Google Maps API
# Check SendGrid delivery
```

## 🔄 Maintenance Schedule

### Daily
- [ ] Check error logs
- [ ] Monitor performance metrics
- [ ] Verify backup completion
- [ ] Review security alerts

### Weekly
- [ ] Update dependencies
- [ ] Review usage statistics
- [ ] Optimize slow queries
- [ ] Clean up old logs

### Monthly
- [ ] Security audit
- [ ] Performance review
- [ ] Cost analysis
- [ ] Backup restoration test

### Quarterly
- [ ] Major dependency updates
- [ ] Security patches
- [ ] Architecture review
- [ ] Disaster recovery test

## 🚨 Emergency Procedures

### Service Outage
1. **Identify affected service** (backend, frontend, database, third-party)
2. **Check status pages** (Railway, Vercel, Cloudinary, etc.)
3. **Review recent deployments** for potential causes
4. **Roll back if necessary**
5. **Communicate with users** about downtime
6. **Document incident** for post-mortem

### Security Incident
1. **Immediately block suspicious IPs**
2. **Rotate compromised credentials**
3. **Audit access logs**
4. **Notify affected users**
5. **Report to authorities if required**
6. **Implement additional security measures**

### Data Loss
1. **Stop all write operations**
2. **Assess extent of data loss**
3. **Restore from most recent backup**
4. **Verify data integrity**
5. **Communicate with affected users**
6. **Review and improve backup procedures**

## 📞 Emergency Contacts

### Team Contacts
- **Lead Developer**: [Contact Info]
- **DevOps Engineer**: [Contact Info]
- **Product Manager**: [Contact Info]
- **Customer Support**: [Contact Info]

### Service Providers
- **Railway Support**: https://railway.app/support
- **Vercel Support**: https://vercel.com/support
- **Expo Support**: https://expo.dev/support
- **Cloudinary Support**: https://cloudinary.com/support
- **Google Cloud Support**: https://cloud.google.com/support

## 💰 Cost Management

### Monthly Budget Breakdown
- **Railway**: $5-15 (Backend + Database)
- **Vercel**: $0-20 (Frontend hosting)
- **Cloudinary**: $0-10 (Image storage)
- **Google Maps**: $0-10 (Maps API)
- **OpenAI**: $5-30 (AI features)
- **SendGrid**: $0-15 (Email service)
- **App Stores**: $25 + $99/year (Google + Apple)
- **Domain**: $1-15/year
- **Total**: ~$50-150/month

### Cost Optimization Tips
- **Monitor usage** regularly
- **Set spending alerts** on all services
- **Optimize images** before upload
- **Cache API responses** aggressively
- **Use CDN** for static assets
- **Review unused services** monthly

## 🎯 Success Metrics

### Technical Metrics
- **99.9% uptime**
- **< 500ms API response time**
- **< 3s page load time**
- **< 1% error rate**

### Business Metrics
- **User registration rate**
- **Property listing growth**
- **Booking conversion rate**
- **Revenue per user**
- **Customer satisfaction score**

### User Experience Metrics
- **App store ratings**
- **User retention rate**
- **Support ticket volume**
- **Feature adoption rate**

---

## 📝 Deployment Notes

### Version History
- **v1.0.0**: Initial production deployment
- **v1.1.0**: Added payment processing
- **v1.2.0**: Enhanced security features
- **v1.3.0**: Mobile app optimization

### Known Issues
- None currently

### Future Improvements
- Implement CDN for static assets
- Add comprehensive logging
- Set up automated testing pipeline
- Implement feature flags
- Add performance monitoring dashboard

---

**Last Updated**: 2026-02-17
**Next Review**: 2026-03-17
**Approved By**: [Your Name]
