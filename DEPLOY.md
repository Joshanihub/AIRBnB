# Deployment Guide

## Prerequisites
- Node.js 18+
- PostgreSQL 13+
- Redis
- Docker & Docker Compose (optional)

## Environment Setup
1. Copy `.env.example` to `.env`
2. Fill in production values
3. Set `NODE_ENV=production`

## Database Setup
```bash
cd bnb-backend
npm run prisma:migrate
npm run prisma:generate
```

## Build & Deploy
### Frontend
```bash
npm run build
npm start
```

### Backend
```bash
cd bnb-backend
npm run build
npm start
```

### Mobile
```bash
cd bnb-mobile
expo build:android
expo build:ios
```

## Docker Deployment
```bash
docker-compose up -d
```

## Production Secrets
- Set all environment variables in production
- Use secure secrets management (AWS Secrets Manager, etc.)
- Rotate keys regularly

## Monitoring
- Sentry for error tracking
- Prometheus for metrics
- Redis for caching/session management

## Scaling
- Use Redis pub/sub for real-time features
- Horizontal scaling for backend
- CDN for static assets
