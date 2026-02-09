# BNB SaaS Platform - Deployment Guide

## Overview

This guide covers the deployment of the BNB SaaS platform with Super Admin functionality, promotions engine, and comprehensive admin tools.

## Prerequisites

### System Requirements
- **Node.js**: 18.x or higher
- **PostgreSQL**: 14.x or higher
- **Redis**: 6.x or higher (for caching and sessions)
- **Nginx**: 1.20 or higher (reverse proxy)
- **SSL Certificate**: For HTTPS

### Infrastructure
- **Minimum RAM**: 4GB
- **Recommended RAM**: 8GB+
- **Storage**: 50GB+ SSD
- **CPU**: 2+ cores recommended

## Environment Configuration

### Production Environment Variables

Create `.env.production` with the following variables:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/bnb_db"
DATABASE_SSL_MODE="require"

# JWT Configuration
JWT_SECRET="your-super-secure-jwt-secret-key-256-bits-minimum"
JWT_REFRESH_SECRET="your-refresh-token-secret-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Admin Security
ADMIN_LOGIN_ENABLED="true"
ADMIN_IP_ALLOWLIST="192.168.1.100,10.0.0.50,203.0.113.42"
ADMIN_REQUIRE_2FA="true"
ADMIN_SESSION_TIMEOUT="30"

# Server Configuration
NODE_ENV="production"
PORT="3000"
HOST="0.0.0.0"

# CORS Configuration
ALLOWED_ORIGINS="https://yourdomain.com,https://www.yourdomain.com"

# Storage Configuration
STORAGE_MODE="s3"  # or "local"
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-bnb-bucket"

# Email Configuration
SENDGRID_API_KEY="your-sendgrid-api-key"
FROM_EMAIL="noreply@yourdomain.com"

# M-Pesa Configuration
MPESA_CONSUMER_KEY="your-mpesa-consumer-key"
MPESA_CONSUMER_SECRET="your-mpesa-consumer-secret"
MPESA_PASSKEY="your-mpesa-passkey"
MPESA_SHORTCODE="174379"
MPESA_CALLBACK_URL="https://yourdomain.com/api/v1/payments/mpesa/callback"

# Redis Configuration
REDIS_URL="redis://localhost:6379"

# Rate Limiting
RATE_LIMIT_WINDOW_MS="900000"  # 15 minutes
RATE_LIMIT_MAX_REQUESTS="100"

# Security
BCRYPT_ROUNDS="12"
SESSION_SECRET="your-session-secret-key"

# Monitoring
LOG_LEVEL="info"
SENTRY_DSN="your-sentry-dsn"  # Optional error tracking
```

## Database Setup

### 1. Create Database
```sql
CREATE DATABASE bnb_db;
CREATE USER bnb_app WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE bnb_db TO bnb_app;
```

### 2. Run Migrations
```bash
cd bnb-backend
npx prisma migrate deploy
npx prisma db seed
```

### 3. Create Super Admin User
```bash
psql -d bnb_db -c "
INSERT INTO users (
  email, 
  password_hash, 
  role, 
  name, 
  is_verified,
  is_active,
  created_at,
  updated_at
) VALUES (
  'admin@yourdomain.com',
  crypt('SuperSecurePassword123!', gen_salt('bf')),
  'SUPER_ADMIN',
  'Platform Administrator',
  true,
  true,
  NOW(),
  NOW()
);
"
```

## Application Deployment

### 1. Build Application
```bash
# Backend
cd bnb-backend
npm ci --production
npm run build

# Frontend
cd ../
npm ci --production
npm run build
```

### 2. Setup Process Manager (PM2)
```bash
# Install PM2 globally
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'bnb-backend',
      script: './dist/index.js',
      cwd: './bnb-backend',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time: true
    }
  ]
};
EOF

# Start application
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 3. Nginx Configuration
```nginx
# /etc/nginx/sites-available/bnb
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

    # Frontend
    location / {
        root /var/www/bnb/frontend;
        try_files $uri $uri/ /index.html;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # File uploads (large files)
    client_max_body_size 50M;
}
```

## Security Hardening

### 1. Firewall Configuration
```bash
# UFW setup
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### 2. SSL Certificate (Let's Encrypt)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 3. Database Security
```sql
-- Create read-only user for analytics
CREATE USER bnb_readonly WITH PASSWORD 'readonly_password';
GRANT CONNECT ON DATABASE bnb_db TO bnb_readonly;
GRANT USAGE ON SCHEMA public TO bnb_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO bnb_readonly;

-- Enable row-level security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
```

## Monitoring and Logging

### 1. Application Monitoring
```bash
# PM2 Monitoring
pm2 monit

# Log rotation
sudo nano /etc/logrotate.d/bnb
```

### 2. Database Monitoring
```bash
# Enable slow query log
ALTER SYSTEM SET log_min_duration_statement = 1000;
ALTER SYSTEM SET log_statement = 'all';
SELECT pg_reload_conf();
```

### 3. Error Tracking (Sentry)
```javascript
// In backend/src/app.ts
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

## Backup Strategy

### 1. Database Backups
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/bnb"
mkdir -p $BACKUP_DIR

pg_dump -h localhost -U bnb_app -d bnb_db | gzip > $BACKUP_DIR/bnb_$DATE.sql.gz

# Keep last 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete
```

### 2. File Backups
```bash
# S3 sync
aws s3 sync s3://your-bnb-bucket /var/backups/s3 --delete
```

### 3. Automated Backups
```bash
# Add to crontab
0 2 * * * /path/to/backup.sh
```

## Performance Optimization

### 1. Database Indexes
```sql
-- Critical indexes for performance
CREATE INDEX CONCURRENTLY idx_users_email_active ON users(email, is_active);
CREATE INDEX CONCURRENTLY idx_bookings_dates ON bookings(check_in, check_out);
CREATE INDEX CONCURRENTLY idx_payments_status ON payments(status, created_at);
CREATE INDEX CONCURRENTLY idx_rooms_location ON rooms USING GIST(location);
```

### 2. Redis Caching
```javascript
// Cache frequently accessed data
const cacheKey = `user:${userId}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

await redis.setex(cacheKey, 300, JSON.stringify(userData));
```

### 3. CDN Configuration
```nginx
# Static assets via CDN
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header X-CDN-Cache "HIT";
}
```

## Scaling Considerations

### 1. Horizontal Scaling
- Use load balancer for multiple app instances
- Database read replicas for read-heavy operations
- Redis cluster for session storage

### 2. Vertical Scaling
- Monitor CPU, memory, and disk usage
- Scale based on metrics
- Use auto-scaling groups in cloud environments

## Health Checks

### 1. Application Health
```javascript
// /api/v1/health
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await redis.ping();
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});
```

### 2. Database Health
```bash
# Health check script
pg_isready -h localhost -p 5432 -U bnb_app
```

## Troubleshooting

### Common Issues
1. **Database Connection**: Check DATABASE_URL and firewall
2. **JWT Errors**: Verify JWT_SECRET is consistent
3. **File Uploads**: Check S3 credentials and bucket permissions
4. **M-Pesa**: Verify callback URL is accessible
5. **Admin Access**: Check IP allowlist and 2FA setup

### Log Locations
- Application: `./logs/combined.log`
- Nginx: `/var/log/nginx/error.log`
- Database: `/var/log/postgresql/`
- System: `/var/log/syslog`

## Post-Deployment Checklist

- [ ] SSL certificate installed and valid
- [ ] Database migrations applied
- [ ] Super admin user created
- [ ] Admin IP allowlist configured
- [ ] 2FA enabled for admin accounts
- [ ] Backup scripts scheduled
- [ ] Monitoring tools configured
- [ ] Error tracking integrated
- [ ] Performance benchmarks run
- [ ] Security audit completed
- [ ] Load testing performed
- [ ] Documentation updated

## Support

For deployment issues:
1. Check application logs
2. Verify environment variables
3. Test database connectivity
4. Validate network configuration
5. Review security settings

---

**Note**: This deployment guide assumes a Linux-based production environment. Adjust paths and commands based on your specific infrastructure.
