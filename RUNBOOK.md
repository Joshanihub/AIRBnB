# Mira Platform - Operations Runbook

## Overview
Comprehensive runbook for Mira platform operations including database management, testing, deployment, and emergency procedures.

## Table of Contents
1. [Database Operations](#database-operations)
2. [Environment Management](#environment-management)
3. [Testing Procedures](#testing-procedures)
4. [Deployment Process](#deployment-process)
5. [Monitoring & Alerting](#monitoring--alerting)
6. [Security Operations](#security-operations)
7. [Emergency Procedures](#emergency-procedures)
8. [Maintenance Tasks](#maintenance-tasks)

---

## Database Operations

### Production to Staging Data Copy

#### Prerequisites
- Database admin access to production
- Staging database credentials
- Masking scripts reviewed and approved

#### Step-by-Step Process

1. **Prepare Environment**
   ```bash
   # Set environment variables
   export PROD_DB_URL="postgresql://user:pass@prod-host:5432/mira_prod"
   export STAGING_DB_URL="postgresql://user:pass@staging-host:5432/mira_staging"
   export MASK_WORK_DB_URL="postgresql://user:pass@work-host:5432/mira_mask_work"
   
   # Verify connectivity
   psql $PROD_DB_URL -c "SELECT 1;"
   psql $STAGING_DB_URL -c "SELECT 1;"
   psql $MASK_WORK_DB_URL -c "SELECT 1;"
   ```

2. **Execute Data Copy & Masking**
   ```bash
   # Run the masking pipeline (interactive confirmation required)
   ./infra/db-copy-and-mask.sh --env=staging --confirm
   
   # For automated runs (use with caution)
   ./infra/db-copy-and-mask.sh --env=staging --yes-i-know
   ```

3. **Verify Results**
   ```bash
   # Check masked data
   psql $STAGING_DB_URL -c "
     SELECT 
       COUNT(*) as total_users,
       COUNT(CASE WHEN email LIKE '%@dev.bnb.app' THEN 1 END) as masked_emails
     FROM users;
   "
   
   # Verify test users exist
   psql $STAGING_DB_URL -c "
     SELECT email, role FROM users 
     WHERE email IN ('admin@bnb.app', 'host.dev@bnb.app', 'client.dev@bnb.app');
   "
   ```

4. **Add Test Users (if needed)**
   ```bash
   # Seed test users
   node scripts/seed-test-users.js --env=staging --db=$STAGING_DB_URL
   ```

#### Troubleshooting
- **Connection timeouts**: Check network connectivity and firewall rules
- **Permission errors**: Verify database user permissions
- **Masking failures**: Review mask_rules.py logs for specific errors
- **Incomplete data**: Verify pg_dump/pg_restore completed successfully

### Database Maintenance

#### Regular Maintenance Tasks
```bash
# Weekly: Update statistics
psql $DATABASE_URL -c "ANALYZE;"

# Monthly: Reindex fragmented tables
psql $DATABASE_URL -c "REINDEX DATABASE mira;"

# Quarterly: Vacuum full (during maintenance window)
psql $DATABASE_URL -c "VACUUM FULL ANALYZE;"
```

#### Backup Procedures
```bash
# Daily backup
pg_dump --format=custom --compress=9 --file=backup_$(date +%Y%m%d).dump $DATABASE_URL

# Point-in-time recovery setup
psql $DATABASE_URL -c "SELECT pg_create_physical_replication_slot('recovery_slot');"
```

---

## Environment Management

### Development Environment Setup

#### Local Development
```bash
# Clone repository
git clone https://github.com/your-org/mira-platform.git
cd mira-platform

# Install dependencies
npm install
cd bnb-backend && npm install

# Setup environment
cp .env.example .env.development
# Edit .env.development with your credentials

# Seed database
cd ../..
node scripts/seed-dev.js --env=development

# Start services
npm run dev:backend
npm run dev:frontend
```

#### Database Seeding
```bash
# Full development seed
node scripts/seed-dev.js --env=development --seed=12345

# Quick seed (test users only)
node scripts/seed-test-users.js --env=development

# Synthetic data only
node scripts/seed-dev.js --env=development --synthetic-only
```

### Staging Environment Management

#### Configuration Updates
```bash
# Update staging environment variables
# Edit .env.staging or use hosting platform dashboard

# Restart services with new configuration
docker-compose -f docker-compose.staging.yml restart

# Verify configuration
curl https://api-staging.bnb.app/health
```

#### Feature Flag Management
```bash
# Check current flags
curl -H "Authorization: Bearer $ADMIN_TOKEN" \
  https://api-staging.bnb.app/api/v1/admin/feature-flags

# Update flag (example: enable real payments)
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"key": "ENABLE_REAL_PAYMENT", "enabled": false}' \
  https://api-staging.bnb.app/api/v1/admin/feature-flags
```

### Production Environment Management

#### Safety Checks
```bash
# Verify production health before any operation
curl https://api.bnb.app/health

# Check database connections
curl https://api.bnb.app/api/v1/health/db

# Verify external services
curl https://api.bnb.app/api/v1/health/external
```

#### Production Deployments
```bash
# NEVER run these in production without proper approval:
# - Database seeding scripts
# - Data masking operations  
# - Feature flag changes affecting payments
# - Security configuration changes
```

---

## Testing Procedures

### E2E Testing

#### Running E2E Tests Locally
```bash
# Install Playwright
npm install -g @playwright/test
npx playwright install

# Run specific test suite
npx playwright test tests/e2e/auth.spec.ts --project=chromium

# Run all tests
npx playwright test

# Run with UI (for debugging)
npx playwright test --ui

# Run specific test case
npx playwright test --grep "should login existing user"
```

#### Running E2E Tests on Staging
```bash
# Set staging environment
export E2E_BASE_URL=https://staging.bnb.app

# Run authentication tests
npx playwright test tests/e2e/auth.spec.ts --project=chromium

# Run booking flow tests
npx playwright test tests/e2e/booking.spec.ts --project=chromium

# Generate report
npx playwright test --reporter=html
```

#### Test Results Analysis
```bash
# View HTML report
open playwright-report/index.html

# Check failed tests
grep "failed" test-results/results.json

# Analyze performance
grep "duration" test-results/results.json | sort -nr
```

### Performance Testing

#### Load Testing with k6
```bash
# Install k6
# macOS: brew install k6
# Ubuntu: sudo apt-get install k6

# Run search load test
k6 run perf/search-load.js --env BASE_URL=https://staging.bnb.app

# Run booking load test
k6 run perf/booking-load.js --env BASE_URL=https://staging.bnb.app

# Custom load level
k6 run --vus 50 --duration 5m perf/search-load.js
```

#### Performance Analysis
```bash
# Generate performance report
k6 run --out json=perf-results.json perf/search-load.js

# Analyze results
k6 run perf/search-load.js --env BASE_URL=https://staging.bnb.app | tee perf.log

# Check thresholds
grep "thresholds" perf.log
```

### Integration Testing

#### API Integration Tests
```bash
# Run API tests
npm run test:api

# Test with staging endpoints
API_BASE_URL=https://api-staging.bnb.app npm run test:api

# Test specific endpoints
npm run test:api -- --grep "POST /auth/login"
```

#### External Service Tests
```bash
# Test M-Pesa integration
npm run test:mpesa

# Test Stripe integration
npm run test:stripe

# Test email service
npm run test:email
```

---

## Deployment Process

### Pre-Deployment Checklist

#### Code Quality
```bash
# Run linting
npm run lint

# Run type checking
npm run type-check

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Check coverage
npm run test:coverage
```

#### Security Checks
```bash
# Run security audit
npm audit

# Check for vulnerabilities
npm audit --audit-level high

# Scan dependencies
npm run security:scan
```

#### Performance Checks
```bash
# Build performance analysis
npm run build:analyze

# Bundle size check
npm run build:size

# Lighthouse CI
npm run lighthouse:ci
```

### Deployment Steps

#### Staging Deployment
```bash
# 1. Merge to staging branch
git checkout staging
git merge main

# 2. Build and deploy
npm run build:staging
npm run deploy:staging

# 3. Run smoke tests
npm run test:smoke:staging

# 4. Run E2E tests
npm run test:e2e:staging

# 5. Performance tests
npm run test:perf:staging
```

#### Production Deployment
```bash
# 1. Create release branch
git checkout -b release/$(date +%Y%m%d)

# 2. Final checks
npm run test:full
npm run security:full

# 3. Tag release
git tag -a v$(date +%Y%m%d) -m "Release $(date +%Y%m%d)"

# 4. Deploy
npm run deploy:production

# 5. Health checks
npm run health:production

# 6. Monitor
npm run monitor:production
```

### Rollback Procedures

#### Immediate Rollback
```bash
# Identify last good deployment
git log --oneline -10

# Rollback to previous commit
git revert HEAD

# Deploy rollback
npm run deploy:production

# Verify rollback
npm run health:production
```

#### Database Rollback
```bash
# Restore from backup (emergency only)
pg_restore --dbname=$DATABASE_URL --clean backup_YYYYMMDD.dump

# Verify data integrity
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"
```

---

## Monitoring & Alerting

### Health Checks

#### Application Health
```bash
# Basic health check
curl https://api.bnb.app/health

# Detailed health check
curl https://api.bnb.app/health/detailed

# Database health
curl https://api.bnb.app/health/database

# External services health
curl https://api.bnb.app/health/external
```

#### System Metrics
```bash
# CPU and memory usage
top -p $(pgrep node)

# Database connections
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"

# Disk space
df -h

# Network connections
netstat -an | grep :3000
```

### Log Analysis

#### Application Logs
```bash
# View recent logs
tail -f logs/application.log

# Search for errors
grep "ERROR" logs/application.log | tail -20

# Monitor specific endpoints
grep "POST /auth/login" logs/application.log

# Performance analysis
grep "duration" logs/application.log | awk '{print $NF}' | sort -nr
```

#### Database Logs
```bash
# Slow queries
psql $DATABASE_URL -c "
  SELECT query, mean_time, calls 
  FROM pg_stat_statements 
  ORDER BY mean_time DESC 
  LIMIT 10;
"

# Connection issues
grep "connection" logs/postgresql.log

# Lock analysis
psql $DATABASE_URL -c "
  SELECT blocked_locks.pid AS blocked_pid,
         blocked_activity.usename AS blocked_user,
         blocking_locks.pid AS blocking_pid,
         blocking_activity.usename AS blocking_user,
         blocked_activity.query AS blocked_statement,
         blocking_activity.query AS current_statement_in_blocking_process
  FROM pg_catalog.pg_locks blocked_locks
  JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
  JOIN pg_catalog.pg_locks blocking_locks ON blocking_locks.locktype = blocked_locks.locktype
  JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
  WHERE NOT blocked_locks.granted;
"
```

### Alerting Setup

#### Critical Alerts
- Application downtime (> 5 minutes)
- Database connection failures
- Payment processing failures
- Security incidents
- High error rates (> 5%)

#### Warning Alerts
- High response times (> 2 seconds)
- Elevated memory usage (> 80%)
- Disk space low (< 20%)
- API rate limiting triggers

#### Info Alerts
- Deployments
- Feature flag changes
- Scheduled maintenance
- Performance trends

---

## Security Operations

### Incident Response

#### Security Incident Procedure
1. **Immediate Response**
   ```bash
   # Isolate affected systems
   # Block suspicious IPs
   # Enable enhanced logging
   # Notify security team
   ```

2. **Investigation**
   ```bash
   # Review access logs
   grep "suspicious" logs/access.log
   
   # Check for data breaches
   psql $DATABASE_URL -c "
     SELECT * FROM audit_log 
     WHERE created_at > NOW() - INTERVAL '1 hour'
     AND action LIKE '%DELETE%';
   "
   
   # Analyze authentication attempts
   grep "failed login" logs/auth.log | tail -50
   ```

3. **Recovery**
   ```bash
   # Reset compromised credentials
   # Restore from clean backup
   # Patch vulnerabilities
   # Monitor for recurrence
   ```

### Security Maintenance

#### Regular Security Tasks
```bash
# Weekly: Update dependencies
npm update

# Monthly: Security audit
npm audit --audit-level moderate

# Quarterly: Penetration test
# (Use external security team)

# Annually: Security review
# (Comprehensive security assessment)
```

#### Access Control
```bash
# Review admin access
psql $DATABASE_URL -c "
  SELECT email, role, last_login_at 
  FROM users 
  WHERE role IN ('ADMIN', 'SUPER_ADMIN')
  ORDER BY last_login_at DESC;
"

# Audit feature flag changes
grep "feature_flag" logs/audit.log | tail -20

# Check API key usage
grep "api_key" logs/access.log | tail -20
```

---

## Emergency Procedures

### Production Outage

#### Immediate Response
1. **Assess Impact**
   ```bash
   # Check service status
   curl -f https://api.bnb.app/health || echo "API DOWN"
   
   # Check database
   psql $DATABASE_URL -c "SELECT 1;" || echo "DB DOWN"
   
   # Check external services
   curl -f https://mpesa-api.example.com/health || echo "MPESA DOWN"
   ```

2. **Communicate**
   ```bash
   # Notify team
   # Update status page
   # Post incident on communication channels
   ```

3. **Investigate**
   ```bash
   # Check recent deployments
   git log --oneline -5
   
   # Review error logs
   tail -100 logs/error.log
   
   # Check system resources
   top -p $(pgrep node)
   df -h
   free -m
   ```

#### Recovery Steps
1. **Quick Fixes**
   ```bash
   # Restart services
   systemctl restart mira-api
   systemctl restart mira-web
   
   # Clear caches
   redis-cli FLUSHALL
   
   # Reset connections
   psql $DATABASE_URL -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle';"
   ```

2. **Rollback if Needed**
   ```bash
   # Identify last good deployment
   git log --oneline --grep="deploy" -10
   
   # Rollback
   git checkout <previous-good-commit>
   npm run deploy:production
   ```

3. **Verify Recovery**
   ```bash
   # Health checks
   curl https://api.bnb.app/health
   
   # Smoke tests
   npm run test:smoke:production
   
   # Monitor metrics
   npm run monitor:production
   ```

### Database Emergency

#### Database Corruption
```bash
# 1. Stop application
systemctl stop mira-api

# 2. Assess damage
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"

# 3. Restore from backup
pg_restore --dbname=$DATABASE_URL --clean backup_YYYYMMDD.dump

# 4. Verify data
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"

# 5. Restart application
systemctl start mira-api
```

#### Performance Degradation
```bash
# 1. Identify slow queries
psql $DATABASE_URL -c "
  SELECT query, mean_time, calls 
  FROM pg_stat_statements 
  ORDER BY mean_time DESC 
  LIMIT 5;
"

# 2. Check locks
psql $DATABASE_URL -c "
  SELECT * FROM pg_locks WHERE NOT granted;
"

# 3. Optimize if needed
psql $DATABASE_URL -c "ANALYZE;"
psql $DATABASE_URL -c "REINDEX DATABASE mira;"
```

---

## Maintenance Tasks

### Daily Tasks

#### Health Monitoring
```bash
# Check application health
curl https://api.bnb.app/health

# Check error rates
tail -100 logs/error.log | grep -c "ERROR"

# Monitor resource usage
top -b -n 1 | head -20
```

#### Backup Verification
```bash
# Verify last backup completed
ls -la backups/ | tail -5

# Test backup integrity
pg_restore --list backup_$(date +%Y%m%d).dump | head -10
```

### Weekly Tasks

#### Performance Review
```bash
# Analyze slow queries
psql $DATABASE_URL -c "
  SELECT query, mean_time, calls 
  FROM pg_stat_statements 
  WHERE mean_time > 1000 
  ORDER BY mean_time DESC;
"

# Review error trends
grep "ERROR" logs/application.log | grep "$(date +%Y-%m-%d)" | wc -l

# Check disk usage
df -h | grep -E "(9[0-9]%|100%)"
```

#### Security Review
```bash
# Review failed login attempts
grep "failed login" logs/auth.log | grep "$(date +%Y-%m-%d)" | wc -l

# Check for new vulnerabilities
npm audit

# Review admin access
psql $DATABASE_URL -c "
  SELECT email, last_login_at 
  FROM users 
  WHERE role IN ('ADMIN', 'SUPER_ADMIN') 
    AND last_login_at < NOW() - INTERVAL '30 days';
"
```

### Monthly Tasks

#### Database Maintenance
```bash
# Update statistics
psql $DATABASE_URL -c "ANALYZE;"

# Reindex if needed
psql $DATABASE_URL -c "
  SELECT schemaname, tablename, attname, n_distinct, correlation 
  FROM pg_stats 
  WHERE correlation < 0.1;
"

# Clean old logs
find logs/ -name "*.log" -mtime +30 -delete
```

#### Dependency Updates
```bash
# Check for outdated packages
npm outdated

# Update security packages
npm update

# Test updates
npm run test
```

### Quarterly Tasks

#### Performance Optimization
```bash
# Full performance analysis
k6 run perf/search-load.js --env BASE_URL=https://staging.bnb.app

# Database optimization
psql $DATABASE_URL -c "VACUUM FULL ANALYZE;"

# Review and optimize indexes
psql $DATABASE_URL -c "
  SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read, idx_tup_fetch 
  FROM pg_stat_user_indexes 
  WHERE idx_scan = 0;
"
```

#### Security Audit
```bash
# Comprehensive security scan
npm audit --audit-level low

# Review all permissions
psql $DATABASE_URL -c "
  SELECT table_name, privilege_type, grantee 
  FROM information_schema.role_table_grants 
  WHERE grantee != 'PUBLIC';
"

# Penetration testing
# (Schedule with external team)
```

---

## Contact Information

### Emergency Contacts
- **Platform Lead**: [Contact Info]
- **Database Admin**: [Contact Info]
- **Security Team**: [Contact Info]
- **DevOps Team**: [Contact Info]

### Service Providers
- **Hosting Provider**: [Contact Info]
- **Database Service**: [Contact Info]
- **CDN Provider**: [Contact Info]
- **Payment Gateway**: [Contact Info]

### Documentation Links
- [Architecture Documentation](docs/architecture.md)
- [API Documentation](docs/api.md)
- [Security Policy](docs/security.md)
- [Incident Response Plan](docs/incident-response.md)

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0.0 | 2024-12-01 | Initial runbook creation | Platform Team |
| 1.1.0 | 2024-12-15 | Added performance testing section | DevOps Team |
| 1.2.0 | 2025-01-01 | Updated security procedures | Security Team |

---

*This runbook should be reviewed and updated quarterly or after any major system changes.*
