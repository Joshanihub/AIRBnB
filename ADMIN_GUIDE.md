# Super Admin Guide

## Overview

The Super Admin role provides comprehensive platform management capabilities for the BNB SaaS platform. This guide covers all available features, security protocols, and best practices.

## Access Control

### Secure Login Methods

#### 1. Hidden Admin Login (Ctrl+Alt+9)
- **Trigger**: Press Ctrl+Alt+9 simultaneously on any page
- **Requirements**: 
  - IP address must be in allowlist
  - Two-factor authentication (2FA) must be enabled
  - Admin login must be enabled via environment variable

#### 2. Direct Admin URL
- **URL**: `https://yourdomain.com/admin/login`
- **Same security requirements** as hidden login

### Security Features

#### IP Allowlist
Only specified IP addresses can access admin functions:
```bash
# Environment configuration
ADMIN_IP_ALLOWLIST="192.168.1.100,10.0.0.50,203.0.113.42"
```

#### Two-Factor Authentication (2FA)
- **Required**: All admin accounts must have 2FA enabled
- **Methods**: TOTP (Time-based One-Time Password)
- **Setup**: Use authenticator apps like Google Authenticator, Authy

#### Session Management
- **Timeout**: 30 minutes of inactivity
- **Secure**: HTTP-only, secure cookies
- **Audit**: All login attempts logged

## Dashboard Overview

### Key Metrics
1. **User Statistics**
   - Total users by role (Clients, Hosts, Super Admins)
   - Registration trends
   - Active vs inactive users

2. **Property Metrics**
   - Total properties
   - Active/published properties
   - Geographic distribution

3. **Booking Analytics**
   - Total bookings
   - Status breakdown (pending, confirmed, completed)
   - Revenue tracking

4. **Financial Overview**
   - Total revenue
   - Payment status distribution
   - Subscription metrics

### Real-time Activity Feed
- Recent admin actions
- User registrations
- Critical system events
- Failed login attempts

## User Management

### Client Management
**View**: `/admin/users`
- Search by name, email, phone
- Filter by role, status, registration date
- Pagination with customizable page size

**Actions**:
- **Create User**: Manual user creation with pre-verification
- **Ban/Unban**: Temporary suspension with reason
- **Delete**: Permanent removal with audit trail
- **Reset Password**: Force password reset

### Host Management
**View**: `/admin/hosts`
- Host approval queue
- Performance metrics (earnings, properties, bookings)
- Verification status tracking

**Actions**:
- **Approve Host**: Grant hosting privileges
- **Suspend Host**: Deactivate account and properties
- **Verify Documents**: Review identity verification
- **Trust Score**: Adjust trust ratings

## Property Management

### Property Oversight
**View**: `/admin/properties`
- All property listings
- Status filtering (published, draft, flagged)
- Image moderation queue

**Actions**:
- **Feature Property**: Highlight in search results
- **Suspend Listing**: Remove from public view
- **Moderate Images**: Approve/reject photos
- **Quality Review**: Content compliance checks

### Featured Listings Algorithm
**Rotation Logic**:
1. **Score Calculation**: Based on performance metrics
2. **Weight Factors**: 
   - Booking completion rate (40%)
   - Guest reviews (30%)
   - Response time (20%)
   - Property quality (10%)
3. **Rotation**: Weekly updates with top performers

## Booking Management

### Booking Oversight
**View**: `/admin/bookings`
- All platform bookings
- Status filtering
- Date range searches
- Guest/Host information

**Actions**:
- **Manual Refund**: Process refunds with reason
- **Cancel Booking**: Emergency cancellations
- **Modify Dates**: Administrative changes
- **Dispute Resolution**: Handle conflicts

### Payment Processing
**View**: `/admin/payments`
- All payment transactions
- Status tracking
- M-Pesa integration monitoring
- Refund processing

**Actions**:
- **Verify Payments**: Manual verification
- **Process Refunds**: Issue refunds
- **Payment Disputes**: Handle chargebacks
- **Revenue Reports**: Generate financial reports

## Promotions Engine

### Campaign Management
**View**: `/admin/promotions`

#### Promotion Types
1. **Percentage Discount**: X% off booking
2. **Fixed Amount**: $X off booking
3. **Free Nights**: X free nights

#### Targeting Options
- **Global**: All users
- **Host-specific**: Selected hosts
- **User-specific**: Selected users
- **Property-specific**: Selected properties

#### Advanced Features
- **Usage Limits**: Maximum redemptions
- **Time Restrictions**: Start/end dates
- **Promo Codes**: Unique discount codes
- **Criteria Rules**: Eligibility conditions

### Assignment Methods

#### Manual Assignment
1. Select promotion
2. Choose target type (user/host/property)
3. Select specific targets
4. Set expiration dates
5. Bulk assign

#### Lottery System
1. Define eligibility criteria
2. Set winner count
3. Run random selection
4. Automatic notifications
5. Track participation

#### Example Lottery Criteria
```json
{
  "minBookings": 5,
  "minSpent": 1000,
  "accountAge": "90 days",
  "excludeExisting": true,
  "expiresAt": "2024-12-31"
}
```

### Analytics and Reporting
- **Usage Statistics**: Redemption rates
- **Performance Metrics**: ROI calculations
- **User Engagement**: Participation rates
- **Revenue Impact**: Discount effectiveness

## Subscription Management

### Plan Oversight
**Current Plans**:
- **Free**: $0/month - 1 property
- **Starter**: $29/month - 5 properties
- **Professional**: $99/month - 25 properties
- **Enterprise**: $299/month - Unlimited

### Trial Management
- **Trial Periods**: 14-30 days based on plan
- **Usage Tracking**: Monitor trial usage
- **Upgrade Prompts**: Automatic notifications
- **Conversion Tracking**: Trial-to-paid rates

### Billing Operations
- **Subscription Status**: Active, trialing, canceled
- **Payment Processing**: M-Pesa integration
- **Usage Limits**: Enforce plan restrictions
- **Grace Periods**: Handle failed payments

## Audit and Compliance

### Audit Logging
**View**: `/admin/audit-logs`

#### Logged Events
- **User Actions**: Login, registration, profile changes
- **Admin Actions**: All administrative operations
- **System Events**: Configuration changes, errors
- **Security Events**: Failed logins, suspicious activity

#### Search and Filter
- **Date Range**: Time-based filtering
- **User Filter**: Actions by specific user
- **Action Type**: Categorized event filtering
- **Entity Type**: Target resource filtering

### GDPR Compliance
- **Data Export**: User data requests
- **Data Deletion**: Right to be forgotten
- **Consent Management**: Privacy preferences
- **Audit Trail**: Processing records

### Security Monitoring
- **Failed Login Attempts**: IP tracking
- **Suspicious Activity**: Pattern detection
- **Access Violations**: Unauthorized attempts
- **Security Alerts**: Real-time notifications

## Advanced Features

### Real-time Notifications
- **WebSocket Integration**: Live updates
- **Event Types**: Booking changes, payments, messages
- **User Targeting**: Specific user notifications
- **Bulk Operations**: Mass notifications

### Image Moderation
- **Automatic Detection**: AI-powered content analysis
- **Manual Review**: Human moderation queue
- **Classification**: Safe, flagged, rejected
- **Appeals Process**: Reconsideration requests

### API Management
- **Rate Limiting**: Prevent abuse
- **Key Management**: API key generation
- **Usage Analytics**: API call tracking
- **Documentation**: Developer resources

## Best Practices

### Security
1. **Strong Passwords**: Minimum 12 characters, complexity required
2. **Regular Rotation**: Change passwords every 90 days
3. **2FA Enforcement**: Mandatory for all admins
4. **Access Reviews**: Quarterly permission audits
5. **Session Security**: Log out from inactive sessions

### Operational
1. **Daily Reviews**: Check platform metrics
2. **Weekly Reports**: Generate performance summaries
3. **Monthly Audits**: Review system logs
4. **Backup Verification**: Ensure data integrity
5. **Performance Monitoring**: Track system health

### User Management
1. **Fair Treatment**: Consistent policy application
2. **Clear Communication**: Transparent decision-making
3. **Documentation**: Record all actions
4. **Escalation Process**: Handle disputes properly
5. **Privacy Protection**: Respect user data

## Troubleshooting

### Common Issues

#### Login Problems
- **Check IP**: Verify in allowlist
- **2FA Issues**: Verify time sync on device
- **Account Status**: Confirm not suspended
- **Browser Issues**: Clear cache and cookies

#### Performance Issues
- **Database**: Check connection and query performance
- **Cache**: Verify Redis functionality
- **Network**: Check bandwidth and latency
- **Resources**: Monitor CPU and memory usage

#### Payment Issues
- **M-Pesa**: Verify API credentials
- **Callbacks**: Check webhook URLs
- **Timeouts**: Adjust timeout settings
- **Disputes**: Review transaction details

### Emergency Procedures

#### System Outage
1. **Assess Impact**: Determine affected services
2. **Communicate**: Notify users of issues
3. **Investigate**: Check logs and metrics
4. **Restore**: Implement fixes or rollbacks
5. **Review**: Document and prevent recurrence

#### Security Incident
1. **Contain**: Isolate affected systems
2. **Assess**: Determine breach scope
3. **Notify**: Inform affected users
4. **Remediate**: Fix vulnerabilities
5. **Report**: Document compliance requirements

## Support Resources

### Documentation
- **API Reference**: `/docs/api`
- **Database Schema**: `/docs/database`
- **Integration Guides**: `/docs/integrations`
- **Troubleshooting**: `/docs/troubleshooting`

### Contact Information
- **Technical Support**: admin@yourdomain.com
- **Security Issues**: security@yourdomain.com
- **Business Inquiries**: business@yourdomain.com

### Training Materials
- **Video Tutorials**: Platform overview
- **Best Practices**: Security and operations
- **Case Studies**: Common scenarios
- **FAQ Section**: Frequently asked questions

---

**Important**: This guide contains sensitive operational information. Access should be restricted to authorized personnel only.
