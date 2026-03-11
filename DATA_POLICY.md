# Mira Platform - Data Policy & Governance

## Overview
This document outlines Mira platform's comprehensive data governance framework, including data masking policies, retention rules, consent management, and privacy protection measures.

## Table of Contents
1. [Data Classification](#data-classification)
2. [Data Masking & Anonymization](#data-masking--anonymization)
3. [Data Retention Policies](#data-retention-policies)
4. [Consent Management](#consent-management)
5. [Data Privacy & Security](#data-privacy--security)
6. [Data Access Controls](#data-access-controls)
7. [Cross-Environment Data Flow](#cross-environment-data-flow)
8. [Compliance & Legal](#compliance--legal)
9. [Data Breach Procedures](#data-breach-procedures)
10. [Audit & Monitoring](#audit--monitoring)

---

## Data Classification

### Classification Levels

#### Highly Sensitive Data (Level 1)
- Personally Identifiable Information (PII)
  - Full names, email addresses, phone numbers
  - Physical addresses, ID numbers, biometric data
  - Financial information (bank accounts, payment cards)
  - Government-issued identifiers

#### Sensitive Data (Level 2)
- User behavior and preferences
- Booking history and patterns
- Communication records (messages, reviews)
- Location data and travel patterns
- Health and accessibility information

#### Internal Data (Level 3)
- System logs and metrics
- Performance analytics
- Internal communications
- Development and testing data
- Configuration settings

#### Public Data (Level 4)
- Published property information
- Public reviews and ratings
- Marketing content
- General platform statistics
- Publicly available pricing

### Data Classification Matrix

| Data Type | Classification | Storage | Access | Retention |
|-----------|----------------|----------|--------|-----------|
| User PII | Level 1 | Encrypted | Role-based | 7 years post-termination |
| Payment Info | Level 1 | Tokenized | Payment team only | 7 years |
| Messages | Level 2 | Encrypted | User + support | 2 years |
| Location Data | Level 2 | Encrypted | User + analytics | 1 year |
| System Logs | Level 3 | Plain text | DevOps only | 90 days |
| Public Content | Level 4 | Plain text | Public | Until deletion |

---

## Data Masking & Anonymization

### Masking Rules for Staging Environment

#### User Data Masking
```sql
-- Email addresses
UPDATE users SET email = 'user_' || id || '@dev.bnb.app';

-- Phone numbers  
UPDATE users SET phone = '+254711' || RIGHT('00000' || id, 6);

-- Personal names
UPDATE users SET name = 'User ' || id;

-- Physical addresses
UPDATE rooms SET address = 'Masked Street ' || id || ', Test City';

-- Financial data
UPDATE payments SET mpesa_transaction_id = 'MASK-' || md5(id::text);
```

#### Irreversible Anonymization
- **Hashing**: User IDs, session identifiers
- **Tokenization**: Payment information, sensitive identifiers
- **Generalization**: Dates (shift by consistent offset), locations (jittered coordinates)
- **Suppression**: Free-text fields, message content

#### Reversible Pseudonymization
- **Mapping tables**: Stored in secure vault with access controls
- **Encryption**: AES-256 for sensitive business data
- **Key management**: Rotated quarterly, stored in HSM

### Masking Implementation

#### Automated Masking Pipeline
```bash
# Production to Staging
./infra/db-copy-and-mask.sh --env=staging --confirm

# Verification
psql $STAGING_DB_URL -c "
  SELECT 
    COUNT(*) as total,
    COUNT(CASE WHEN email LIKE '%@dev.bnb.app' THEN 1 END) as masked_emails,
    COUNT(CASE WHEN phone LIKE '+254711%' THEN 1 END) as masked_phones
  FROM users;
"
```

#### Synthetic Data Generation
```bash
# Development environment
node scripts/seed-dev.js --env=development --synthetic-only

# Test data with realistic patterns
node scripts/seed-dev.js --env=development --realistic-patterns
```

---

## Data Retention Policies

### Retention Periods

#### User Data
- **Active users**: Retain indefinitely with consent
- **Inactive users**: 2 years after last activity
- **Deleted accounts**: 30 days (grace period) → permanent deletion
- **Guest users**: 90 days after last session

#### Transaction Data
- **Bookings**: 7 years (tax compliance)
- **Payments**: 7 years (financial regulations)
- **Refunds**: 7 years
- **Invoices**: 7 years

#### Communication Data
- **Messages**: 2 years
- **Reviews**: Indefinite (public content)
- **Notifications**: 90 days
- **Email logs**: 1 year

#### System Data
- **Access logs**: 90 days
- **Error logs**: 30 days
- **Performance metrics**: 1 year
- **Audit logs**: 7 years

#### Media Files
- **Property images**: Until property deletion
- **User avatars**: 2 years after account deletion
- **Documents**: 7 years (legal requirements)
- **Temporary uploads**: 24 hours

### Automated Retention Process

#### Daily Cleanup Jobs
```sql
-- Delete expired sessions
DELETE FROM user_sessions WHERE expires_at < NOW() - INTERVAL '7 days';

-- Clean up temporary files
DELETE FROM temporary_uploads WHERE created_at < NOW() - INTERVAL '24 hours';

-- Archive old logs
DELETE FROM system_logs WHERE created_at < NOW() - INTERVAL '90 days';
```

#### Monthly Data Review
```sql
-- Identify inactive users for deletion notice
SELECT email, last_login_at 
FROM users 
WHERE last_login_at < NOW() - INTERVAL '23 months'
  AND is_active = true;

-- Prepare data for compliance reporting
SELECT 
  DATE_TRUNC('month', created_at) as month,
  COUNT(*) as new_users,
  COUNT(CASE WHEN is_active THEN 1 END) as active_users
FROM users 
WHERE created_at > NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', created_at);
```

---

## Consent Management

### Consent Types

#### Essential Consent
- **Account creation**: Name, email, password
- **Service delivery**: Location, dates, guests
- **Payment processing**: Payment method, billing address

#### Optional Consent
- **Marketing communications**: Email, SMS, push notifications
- **Analytics**: Usage patterns, device information
- **Personalization**: Preferences, search history
- **Third-party sharing**: Partners, service providers

#### Special Consent
- **Sensitive data**: Health, accessibility, special needs
- **Biometric data**: Face recognition, fingerprint
- **Location tracking**: GPS, geofencing
- **Financial profiling**: Credit scoring, risk assessment

### Consent Implementation

#### Granular Consent Controls
```typescript
interface UserConsent {
  essential: {
    account_creation: boolean;
    service_delivery: boolean;
    payment_processing: boolean;
  };
  optional: {
    marketing_email: boolean;
    marketing_sms: boolean;
    analytics: boolean;
    personalization: boolean;
    third_party_sharing: boolean;
  };
  special: {
    sensitive_data: boolean;
    biometric_data: boolean;
    location_tracking: boolean;
    financial_profiling: boolean;
  };
  timestamp: Date;
  ip_address: string;
  user_agent: string;
}
```

#### Consent Management System
```bash
# Update user consent
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "consent": {
      "optional": {
        "marketing_email": true,
        "analytics": false
      }
    }
  }' \
  https://api.bnb.app/api/v1/users/consent

# Withdraw consent
curl -X DELETE -H "Authorization: Bearer $TOKEN" \
  https://api.bnb.app/api/v1/users/consent/marketing_email
```

---

## Data Privacy & Security

### Encryption Standards

#### At Rest
- **Database**: AES-256 encryption
- **File storage**: AES-256 with customer-managed keys
- **Backups**: AES-256 with separate key management
- **Logs**: Encrypted storage for sensitive entries

#### In Transit
- **API calls**: TLS 1.3 with perfect forward secrecy
- **Database connections**: Encrypted tunnels
- **Email**: TLS with SPF/DKIM/DMARC
- **SMS**: Encrypted gateway connections

#### Key Management
- **Rotation**: Quarterly automatic rotation
- **Storage**: Hardware security modules (HSM)
- **Access**: Role-based key access
- **Audit**: Complete key usage logging

### Privacy Controls

#### Data Minimization
```sql
-- Only collect necessary data
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) ENCRYPTED,
  name VARCHAR(255) ENCRYPTED,
  -- Only collect what's essential
  created_at TIMESTAMP DEFAULT NOW()
);

-- Regular data review
CREATE VIEW user_data_audit AS
SELECT 
  id,
  email,
  name,
  last_login_at,
  data_retention_expires_at
FROM users;
```

#### Purpose Limitation
```typescript
interface DataUsage {
  purpose: 'service_delivery' | 'marketing' | 'analytics' | 'legal';
  data_fields: string[];
  retention_period: number;
  consent_required: boolean;
}

const usagePolicies: DataUsage[] = [
  {
    purpose: 'service_delivery',
    data_fields: ['email', 'name', 'location'],
    retention_period: 2555, // 7 years
    consent_required: true
  },
  {
    purpose: 'marketing',
    data_fields: ['email', 'preferences'],
    retention_period: 730, // 2 years
    consent_required: true
  }
];
```

---

## Data Access Controls

### Role-Based Access

#### Access Levels
```typescript
interface DataAccessLevel {
  level: 1 | 2 | 3 | 4 | 5;
  description: string;
  permissions: string[];
  data_access: {
    pii: 'full' | 'partial' | 'masked' | 'none';
    financial: 'full' | 'partial' | 'none';
    analytics: 'full' | 'partial' | 'none';
  };
}

const accessLevels: DataAccessLevel[] = [
  {
    level: 1,
    description: 'Super Admin',
    permissions: ['*'],
    data_access: { pii: 'full', financial: 'full', analytics: 'full' }
  },
  {
    level: 2,
    description: 'Admin',
    permissions: ['user_management', 'content_moderation'],
    data_access: { pii: 'partial', financial: 'masked', analytics: 'partial' }
  },
  {
    level: 3,
    description: 'Support',
    permissions: ['user_support'],
    data_access: { pii: 'masked', financial: 'none', analytics: 'none' }
  },
  {
    level: 4,
    description: 'Analytics',
    permissions: ['data_analysis'],
    data_access: { pii: 'none', financial: 'none', analytics: 'full' }
  },
  {
    level: 5,
    description: 'User',
    permissions: ['own_data'],
    data_access: { pii: 'own', financial: 'own', analytics: 'none' }
  }
];
```

#### Access Implementation
```sql
-- Row-level security
CREATE POLICY user_own_data ON users
  FOR ALL TO application_user
  USING (id = current_setting('app.current_user_id')::integer);

-- Column-level security
CREATE VIEW masked_users AS
SELECT 
  id,
  CASE 
    WHEN current_setting('app.user_role') IN ('admin', 'super_admin') 
    THEN email 
    ELSE 'user_' || id || '@masked.bnb.app'
  END as email,
  CASE 
    WHEN current_setting('app.user_role') IN ('admin', 'super_admin') 
    THEN name 
    ELSE 'User ' || id
  END as name
FROM users;
```

### Audit Trail

#### Access Logging
```sql
CREATE TABLE data_access_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  accessed_at TIMESTAMP DEFAULT NOW(),
  accessed_table VARCHAR(255) NOT NULL,
  accessed_columns TEXT[],
  access_type VARCHAR(50) NOT NULL, -- READ, UPDATE, DELETE
  ip_address INET,
  user_agent TEXT,
  session_id VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Trigger for automatic logging
CREATE OR REPLACE FUNCTION log_data_access()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO data_access_log (
    user_id, accessed_table, accessed_columns, 
    access_type, ip_address, user_agent, session_id
  ) VALUES (
    current_setting('app.current_user_id')::integer,
    TG_TABLE_NAME,
    array_agg(NEW.*),
    TG_OP,
    inet_client_addr(),
    current_setting('app.user_agent'),
    current_setting('app.session_id')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## Cross-Environment Data Flow

### Data Flow Matrix

| Source | Destination | Data Type | Masking | Consent | Approval |
|--------|-------------|-----------|---------|---------|----------|
| Production | Staging | All data | Full | N/A | Required |
| Staging | Development | Sample data | Full | N/A | Auto |
| Production | Analytics | Aggregated | Partial | Yes | Auto |
| Production | Backup | All data | Encrypted | N/A | Auto |
| Development | Production | None | N/A | N/A | Forbidden |

### Data Transfer Procedures

#### Production to Staging
```bash
# 1. Request approval (ticket system)
# 2. Security review
# 3. Data masking
./infra/db-copy-and-mask.sh --env=staging --confirm

# 4. Verification
./scripts/verify-masking.sh --env=staging

# 5. Documentation
./scripts/generate-data-transfer-report.sh --env=staging
```

#### Analytics Data Export
```bash
# Automated daily export
./scripts/export-analytics-data.sh \
  --date=$(date +%Y-%m-%d) \
  --aggregated \
  --anonymized \
  --consent-checked

# Manual export (with approval)
./scripts/export-manual-data.sh \
  --purpose=marketing_analysis \
  --date-range=2024-01-01:2024-12-31 \
  --approval-ticket=TICKET-12345
```

---

## Compliance & Legal

### Regulatory Compliance

#### GDPR (General Data Protection Regulation)
- **Data subject rights**: Access, rectification, erasure, portability
- **Lawful basis**: Consent, contract, legal obligation, legitimate interest
- **Data protection officer**: Appointed and contactable
- **Privacy by design**: Built into system architecture
- **Breach notification**: 72-hour requirement

#### CCPA (California Consumer Privacy Act)
- **Consumer rights**: Know, delete, opt-out, non-discrimination
- **Data categories**: Clearly identified and disclosed
- **Opt-out mechanisms**: Easy to use and persistent
- **Non-discrimination**: Equal service regardless of privacy choices

#### PDPA (Kenya Data Protection Act)
- **Data processing principles**: Lawfulness, fairness, transparency
- **Data subject rights**: Similar to GDPR
- **Data controller obligations**: Registration, security, breach notification
- **Cross-border transfers**: Adequate protection required

### Compliance Implementation

#### Data Subject Rights Portal
```typescript
interface DataSubjectRequest {
  type: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction';
  user_id: number;
  request_details: string;
  identity_verification: string;
  timestamp: Date;
  status: 'pending' | 'processing' | 'completed' | 'rejected';
}

// Handle data subject requests
async function handleDataSubjectRequest(request: DataSubjectRequest) {
  // 1. Verify identity
  const verified = await verifyIdentity(request.identity_verification);
  
  // 2. Check authorization
  const authorized = await checkAuthorization(request.user_id, request.type);
  
  // 3. Process request
  switch (request.type) {
    case 'access':
      return await exportUserData(request.user_id);
    case 'erasure':
      return await deleteUserData(request.user_id);
    // ... other cases
  }
}
```

#### Privacy Policy Management
```typescript
interface PrivacyPolicy {
  version: string;
  effective_date: Date;
  sections: {
    data_collection: string;
    data_usage: string;
    data_sharing: string;
    user_rights: string;
    contact_information: string;
  };
  consent_tracking: boolean;
  user_acknowledgment: boolean;
}
```

---

## Data Breach Procedures

### Breach Classification

#### Low Risk (Level 1)
- **Scope**: Limited data exposure (< 100 records)
- **Data type**: Non-sensitive information
- **Impact**: Minimal user impact
- **Timeline**: Report within 72 hours

#### Medium Risk (Level 2)
- **Scope**: Moderate exposure (100-1000 records)
- **Data type**: Some sensitive information
- **Impact**: Potential user harm
- **Timeline**: Report within 48 hours

#### High Risk (Level 3)
- **Scope**: Large exposure (>1000 records)
- **Data type**: Highly sensitive information
- **Impact**: Significant user harm
- **Timeline**: Report within 24 hours

#### Critical Risk (Level 4)
- **Scope**: System-wide exposure
- **Data type**: All data types
- **Impact**: Severe user harm
- **Timeline**: Report immediately

### Breach Response Plan

#### Immediate Response (0-2 hours)
```bash
# 1. Containment
./scripts/isolate-affected-systems.sh --breach-id=BREACH-12345

# 2. Assessment
./scripts/assess-breach-impact.sh --breach-id=BREACH-12345

# 3. Notification
./scripts/notify-internal-team.sh --breach-id=BREACH-12345 --level=3
```

#### Investigation (2-24 hours)
```bash
# 1. Forensic analysis
./scripts/forensic-analysis.sh --breach-id=BREACH-12345

# 2. Data impact assessment
./scripts/assess-data-impact.sh --breach-id=BREACH-12345

# 3. Root cause analysis
./scripts/root-cause-analysis.sh --breach-id=BREACH-12345
```

#### Remediation (24-72 hours)
```bash
# 1. Security patches
./scripts/apply-security-patches.sh --breach-id=BREACH-12345

# 2. User notification
./scripts/notify-affected-users.sh --breach-id=BREACH-12345

# 3. Regulatory notification
./scripts/notify-regulators.sh --breach-id=BREACH-12345 --jurisdiction=GDPR
```

---

## Audit & Monitoring

### Continuous Monitoring

#### Data Access Monitoring
```sql
-- Real-time access monitoring
CREATE OR REPLACE VIEW recent_data_access AS
SELECT 
  u.email,
  dal.accessed_table,
  dal.accessed_columns,
  dal.access_type,
  dal.accessed_at,
  dal.ip_address
FROM data_access_log dal
JOIN users u ON u.id = dal.user_id
WHERE dal.accessed_at > NOW() - INTERVAL '1 hour'
ORDER BY dal.accessed_at DESC;

-- Suspicious access patterns
SELECT 
  user_id,
  COUNT(*) as access_count,
  COUNT(DISTINCT accessed_table) as table_diversity
FROM data_access_log 
WHERE accessed_at > NOW() - INTERVAL '24 hours'
GROUP BY user_id
HAVING COUNT(*) > 1000 OR COUNT(DISTINCT accessed_table) > 10;
```

#### Automated Alerts
```bash
# High-volume access alert
./scripts/monitor-access-patterns.sh --threshold=1000 --window=1h

# Unusual data export alert
./scripts/monitor-data-exports.sh --threshold=100 --window=24h

# Failed authentication attempts
./scripts/monitor-auth-failures.sh --threshold=10 --window=15m
```

### Compliance Audits

#### Monthly Compliance Checks
```bash
# Data retention compliance
./scripts/audit-data-retention.sh --month=$(date +%Y-%m)

# Consent management audit
./scripts/audit-consent-records.sh --month=$(date +%Y-%m)

# Access log review
./scripts/audit-access-logs.sh --month=$(date +%Y-%m)
```

#### Annual Security Audit
```bash
# Comprehensive security assessment
./scripts/annual-security-audit.sh

# Third-party penetration testing
./scripts/engage-penetration-testers.sh --scope=full_platform

# Data protection impact assessment
./scripts/dpia-assessment.sh --scope=new_features
```

### Reporting

#### Internal Reports
```typescript
interface ComplianceReport {
  period: string;
  data_subject_requests: {
    total: number;
    completed: number;
    pending: number;
    rejected: number;
  };
  data_breaches: {
    total: number;
    by_level: Record<string, number>;
    resolved: number;
  };
  data_retention: {
    records_deleted: number;
    retention_compliance: number;
  };
  access_audits: {
    total_access_events: number;
    suspicious_activities: number;
    policy_violations: number;
  };
}
```

#### Regulatory Reports
```bash
# GDPR annual report
./scripts/generate-gdpr-report.sh --year=2024

# CCPA annual report
./scripts/generate-ccpa-report.sh --year=2024

# PDPA annual report
./scripts/generate-pdpa-report.sh --year=2024
```

---

## Policy Updates & Review

### Review Schedule

#### Monthly Reviews
- Data access patterns
- Consent compliance
- Retention policy adherence
- Security incident trends

#### Quarterly Reviews
- Policy effectiveness
- Regulatory changes
- Technology updates
- Risk assessments

#### Annual Reviews
- Complete policy overhaul
- Legal compliance updates
- Technology architecture review
- Strategic data governance planning

### Policy Change Management

#### Change Process
1. **Proposal**: Submit policy change request
2. **Review**: Legal and security team review
3. **Approval**: Management and compliance approval
4. **Implementation**: Technical and procedural changes
5. **Communication**: Stakeholder notification
6. **Training**: Staff training and documentation
7. **Monitoring**: Implementation effectiveness monitoring

#### Documentation
```markdown
# Policy Change Log

| Date | Version | Change | Author | Approval |
|------|---------|--------|---------|----------|
| 2024-01-01 | 1.0 | Initial policy | Data Protection Officer | Board |
| 2024-06-01 | 1.1 | Added CCPA compliance | Legal Team | Compliance Manager |
| 2024-12-01 | 1.2 | Enhanced data masking | Security Team | CTO |
```

---

## Contact Information

### Data Protection Team
- **Data Protection Officer**: dpo@bnb.app
- **Security Team**: security@bnb.app
- **Legal Team**: legal@bnb.app
- **Compliance Team**: compliance@bnb.app

### External Contacts
- **Regulatory Authorities**: [Contact information]
- **Data Protection Consultants**: [Contact information]
- **Legal Counsel**: [Contact information]

### Emergency Contacts
- **Security Incident**: security-incident@bnb.app
- **Data Breach**: data-breach@bnb.app
- **Privacy Complaints**: privacy@bnb.app

---

*This data policy is reviewed quarterly and updated annually or as required by regulatory changes.*
