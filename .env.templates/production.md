# 🚀 BNB Production Environment Variables Template

## Railway Backend Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Authentication
JWT_SECRET=your_super_secure_jwt_secret_256_bits
JWT_REFRESH_SECRET=your_super_secure_refresh_secret_256_bits

# M-Pesa Integration
MPESA_CONSUMER_KEY=your_safaricom_consumer_key
MPESA_CONSUMER_SECRET=your_safaricom_consumer_secret
MPESA_PASSKEY=your_safaricom_passkey
MPESA_SHORTCODE=174379

# AI Services
OPENAI_API_KEY=sk-your-openai-api-key

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Email Service
SENDGRID_API_KEY=SG.your_sendgrid_api_key

# Cache
REDIS_URL=redis://user:password@host:port

# Storage Configuration
STORAGE_MODE=s3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your_s3_bucket

# Security
GATEKEEPER_SECRET_KEY=your_gatekeeper_secret_key
GATEKEEPER_USERNAME=gatekeeper
GATEKEEPER_PASSWORD=Gatekeeper@12345

# Application
NODE_ENV=production
PORT=5000
```

## Vercel Frontend Variables
```bash
# Public (Client-Side)
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Internal (Server-Side Only)
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your_super_secure_jwt_secret_256_bits
JWT_REFRESH_SECRET=your_super_secure_refresh_secret_256_bits
MPESA_CONSUMER_KEY=your_safaricom_consumer_key
MPESA_CONSUMER_SECRET=your_safaricom_consumer_secret
MPESA_PASSKEY=your_safaricom_passkey
MPESA_SHORTCODE=174379
OPENAI_API_KEY=sk-your-openai-api-key
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
SENDGRID_API_KEY=SG.your_sendgrid_api_key
REDIS_URL=redis://user:password@host:port
STORAGE_MODE=s3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your_s3_bucket
GATEKEEPER_SECRET_KEY=your_gatekeeper_secret_key
GATEKEEPER_USERNAME=gatekeeper
GATEKEEPER_PASSWORD=Gatekeeper@12345
```

## Expo Mobile Variables
```bash
# Production Build Environment
EXPO_PUBLIC_API_URL=https://your-backend.railway.app/api/v1
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name

# app.json Configuration
"extra": {
  "apiBaseUrl": "https://your-backend.railway.app/api/v1",
  "googleClientId": "178552645252-1tiv8eoqfpefhtiv2km7o1bie30t7lem.apps.googleusercontent.com",
  "cloudinaryCloudName": "your_cloudinary_cloud_name",
  "cloudinaryApiKey": "your_cloudinary_api_key"
}
```

## 🔐 Security Requirements

### Minimum Secret Strength
- **JWT Secrets**: Minimum 256 bits (32+ characters)
- **Gatekeeper Password**: Minimum 12 characters with mixed case, numbers, symbols
- **API Keys**: Use official provider keys, never share

### Required Services Setup
1. **Railway**: Database + Backend hosting
2. **Vercel**: Frontend hosting  
3. **Cloudinary**: Image storage
4. **Google Maps**: Maps integration
5. **OpenAI**: AI features
6. **SendGrid**: Email notifications
7. **M-Pesa**: Payment processing

### Cost Estimates (Monthly)
- Railway: $5-15
- Vercel: $0-20
- Cloudinary: $0-10
- Google Maps: $0-10
- OpenAI: $5-30
- SendGrid: $0-15
- **Total**: ~$15-100/month

## 🚀 Deployment Steps

### 1. Railway Backend
1. Push `bnb-backend` to GitHub
2. Connect repo to Railway
3. Add all environment variables
4. Deploy → Get HTTPS URL

### 2. Vercel Frontend  
1. Push main repo to GitHub
2. Connect repo to Vercel
3. Add environment variables
4. Deploy → Get HTTPS URL

### 3. Mobile App
1. Update `eas.json` with production URLs
2. Run `eas build --platform all --profile production`
3. Submit to app stores

## 📋 Pre-Launch Checklist
- [ ] All HTTPS URLs working
- [ ] Database connected and migrated
- [ ] Payment callbacks working
- [ ] Image uploads functional
- [ ] Maps displaying correctly
- [ ] Email sending verified
- [ ] Rate limiting active
- [ ] Security headers configured
- [ ] SSL certificates valid
- [ ] Error monitoring setup
