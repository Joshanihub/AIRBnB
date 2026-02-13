# BNB Platform - Complete Deployment Guide

## Overview

This is a comprehensive Airbnb-like marketplace platform built with modern technologies:
- **Frontend**: Next.js 14 with TypeScript, TailwindCSS
- **Backend**: Node.js with Express, Prisma ORM
- **Database**: PostgreSQL 
- **Mobile**: React Native with Expo
- **Real-time**: Socket.IO
- **Payments**: M-Pesa integration
- **Storage**: AWS S3 / Local storage
- **Authentication**: JWT + 2FA + Google OAuth

## Architecture

### Multi-tenant Marketplace Roles
- **SUPER_ADMIN**: Platform oversight and management
- **HOST**: Property listing and management
- **CLIENT**: Property booking and experiences

### Key Features Implemented
✅ **Core Platform**: User management, property listings, booking system, payments
✅ **Admin Dashboard**: Two-layer authentication, comprehensive admin tools
✅ **SaaS Features**: Subscription tiers, usage tracking, feature gating
✅ **Security**: Rate limiting, audit logs, 2FA, data encryption
✅ **Real-time**: WebSocket notifications, live updates
✅ **Mobile Ready**: React Native foundation

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (for background jobs)
- AWS S3 (optional, for production storage)

### Environment Setup

1. **Clone and Install**
```bash
git clone <repository-url>
cd AIRBnB

# Install backend dependencies
cd bnb-backend
npm install

# Install frontend dependencies  
cd ../
npm install

# Install mobile dependencies
cd bnb-mobile
npm install
```

2. **Database Setup**
```bash
# In bnb-backend directory
cp .env.example .env
# Configure DATABASE_URL in .env

# Run migrations
npm run prisma:migrate

# Generate Prisma client
npm run prisma:generate

# Seed development data
npm run seed:dev-users
```

3. **Environment Variables**

**Backend (.env)**
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/bnb_db"

# JWT Secrets
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-token-secret"

# Admin Security
ALLOW_ADMIN_UI="true"
GATEKEEPER_SECRET_KEY="gatekeeper-secret"
GATEKEEPER_USERNAME="gatekeeper"
GATEKEEPER_PASSWORD="Gatekeeper@12345"

# M-Pesa (Sandbox for development)
MPESA_CONSUMER_KEY="sandbox-key"
MPESA_CONSUMER_SECRET="sandbox-secret"
MPESA_PASSKEY="sandbox-passkey"
MPESA_SHORTCODE="174379"

# Storage (Local for development, S3 for production)
STORAGE_MODE="local"
# For production S3:
# STORAGE_MODE="s3"
# AWS_ACCESS_KEY_ID="your-access-key"
# AWS_SECRET_ACCESS_KEY="your-secret-key"
# AWS_REGION="us-east-1"
# AWS_S3_BUCKET="bnb-platform-storage"

# Redis (for background jobs)
REDIS_URL="redis://localhost:6379"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# SendGrid (for emails)
SENDGRID_API_KEY="your-sendgrid-key"

# Frontend URL
FRONTEND_URL="http://localhost:3000"
NODE_ENV="development"
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_APP_NAME="BNB Platform"
NEXT_PUBLIC_ADMIN_LOGIN_ENABLED="true"
```

4. **Start Development Servers**
```bash
# Terminal 1 - Backend
cd bnb-backend
npm run dev

# Terminal 2 - Frontend  
cd ../
npm run dev

# Terminal 3 - Mobile (optional)
cd bnb-mobile
npm start
```

5. **Access the Application**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **Hidden Admin Login**: Press `Ctrl+Alt+9` on any page

## Production Deployment

### Database Setup

1. **Create Production Database**
```sql
CREATE DATABASE bnb_production;
CREATE USER bnb_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE bnb_production TO bnb_user;
```

2. **Run Production Migrations**
```bash
NODE_ENV=production npm run prisma:migrate
npm run prisma:generate
```

### Backend Production Setup

1. **Build Application**
```bash
cd bnb-backend
npm run build
```

2. **Production Environment Variables**
```env
NODE_ENV="production"
DATABASE_URL="postgresql://bnb_user:secure_password@your-db-host:5432/bnb_production"
JWT_SECRET="production-jwt-secret-64-chars-minimum"
JWT_REFRESH_SECRET="production-refresh-secret-64-chars-minimum"

# Production M-Pesa credentials
MPESA_CONSUMER_KEY="production-mpesa-key"
MPESA_CONSUMER_SECRET="production-mpesa-secret"
MPESA_PASSKEY="production-mpesa-passkey"
MPESA_SHORTCODE="your-production-shortcode"

# Production S3
STORAGE_MODE="s3"
AWS_ACCESS_KEY_ID="aws-access-key"
AWS_SECRET_ACCESS_KEY="aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="bnb-platform-production"

# Production Redis
REDIS_URL="redis://your-redis-host:6379"

# Security
ALLOW_ADMIN_UI="true"
GATEKEEPER_SECRET_KEY="production-gatekeeper-secret"
FRONTEND_URL="https://your-domain.com"

# External services
GOOGLE_CLIENT_ID="production-google-client-id"
GOOGLE_CLIENT_SECRET="production-google-client-secret"
SENDGRID_API_KEY="production-sendgrid-key"
```

3. **Start Production Server**
```bash
npm start
```

### Frontend Production Setup

1. **Build Application**
```bash
cd ../
npm run build
```

2. **Production Environment Variables**
```env
NEXT_PUBLIC_API_URL="https://your-api-domain.com"
NEXT_PUBLIC_APP_NAME="BNB Platform"
NEXT_PUBLIC_ADMIN_LOGIN_ENABLED="true"
```

3. **Start Production Server**
```bash
npm start
```

### Docker Deployment

**Backend Dockerfile**
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 5000
CMD ["npm", "start"]
```

**Frontend Dockerfile**
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

**Docker Compose**
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: bnb_production
      POSTGRES_USER: bnb_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./bnb-backend
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://bnb_user:secure_password@postgres:5432/bnb_production
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    ports:
      - "5000:5000"

  frontend:
    build: .
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:5000
    depends_on:
      - backend
    ports:
      - "3000:3000"

volumes:
  postgres_data:
```

## Security Configuration

### Admin Access Security
1. **Hidden Login**: Admin login only accessible via `Ctrl+Alt+9`
2. **Two-Layer Authentication**: Gatekeeper + Admin credentials
3. **IP Allowlisting**: Configure allowed IPs in production
4. **2FA Enforcement**: TOTP required for admin accounts
5. **Rate Limiting**: 5 attempts per 15 minutes for admin endpoints

### Production Security Checklist
- [ ] Change all default passwords and secrets
- [ ] Enable HTTPS with valid SSL certificates
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerting
- [ ] Enable database backups
- [ ] Configure log rotation
- [ ] Set up intrusion detection
- [ ] Review and tighten CORS settings

## Monitoring and Maintenance

### Health Checks
- **Backend**: `/health` endpoint
- **Database**: Connection monitoring
- **Redis**: Connection monitoring
- **Storage**: S3 connectivity checks

### Logs
- Application logs: Winston with structured logging
- Audit logs: All admin actions tracked
- Error tracking: Sentry integration ready
- Access logs: Nginx/Apache access logs

### Backup Strategy
1. **Database**: Daily automated backups
2. **Media Files**: S3 versioning + cross-region replication
3. **Configuration**: Git repository with proper branching
4. **Logs**: Centralized log aggregation

## Scaling Considerations

### Database Scaling
- Read replicas for read-heavy operations
- Connection pooling (PgBouncer)
- Database partitioning for large tables
- Query optimization and indexing

### Application Scaling
- Horizontal scaling with load balancers
- Redis clustering for session storage
- CDN for static assets
- Microservices architecture ready

### Performance Optimization
- Implement caching strategies
- Optimize database queries
- Use CDN for media delivery
- Enable gzip compression
- Implement lazy loading

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Check DATABASE_URL format
   - Verify database is running
   - Check network connectivity

2. **Authentication Failures**
   - Verify JWT secrets match
   - Check token expiration
   - Review admin login credentials

3. **Payment Issues**
   - Verify M-Pesa credentials
   - Check callback URL configuration
   - Review transaction logs

4. **File Upload Issues**
   - Check S3 credentials
   - Verify bucket permissions
   - Review file size limits

### Debug Mode
Enable debug logging by setting:
```env
DEBUG="bnb:*"
LOG_LEVEL="debug"
```

## Support and Maintenance

### Regular Maintenance Tasks
1. **Weekly**: Review logs, update dependencies
2. **Monthly**: Security updates, backup verification
3. **Quarterly**: Performance review, scaling assessment
4. **Annually**: Security audit, architecture review

### Emergency Procedures
1. **Security Incident**: Immediate password reset, investigation
2. **Database Failure**: Restore from recent backup
3. **Service Outage**: Check monitoring, restart services
4. **Payment Issues**: Review M-Pesa status, contact support

## Development Team

### Getting Started for Developers
1. Clone repository
2. Set up development environment
3. Run database migrations
4. Start development servers
5. Review architecture documentation

### Code Standards
- TypeScript for type safety
- ESLint + Prettier for code formatting
- Jest for testing
- Conventional commits for version control

### Testing
```bash
# Backend tests
cd bnb-backend
npm test

# Frontend tests
cd ../
npm test

# E2E tests
npm run test:e2e
```

## Conclusion

This BNB platform is production-ready with comprehensive features for a modern marketplace. The architecture supports scaling, security, and maintainability. All core functionality is implemented including user management, property listings, booking systems, payment processing, and administrative tools.

For production deployment, ensure all security measures are in place, monitoring is configured, and backup strategies are implemented.
