/**
 * Security Audit Service
 * Comprehensive security monitoring and audit logging
 */

import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

interface SecurityEvent {
  userId?: number;
  action: string;
  entity: string;
  entityId?: number;
  ipAddress?: string;
  userAgent?: string;
  oldValues?: any;
  newValues?: any;
  severity: 'low' | 'medium' | 'high' | 'critical';
  metadata?: any;
}

interface SuspiciousActivity {
  type: string;
  userId?: number;
  ipAddress: string;
  details: any;
  riskScore: number;
}

// Rate limiting store for suspicious activities
const suspiciousActivities = new Map<string, { count: number; firstOccurrence: Date; lastOccurrence: Date }>();

/**
 * Log a security event to the audit trail
 */
export async function logSecurityEvent(event: SecurityEvent): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        user_id: event.userId || 0,
        action: event.action,
        entity: event.entity,
        entity_id: event.entityId,
        old_values: event.oldValues,
        new_values: event.newValues,
        ip_address: event.ipAddress,
        user_agent: event.userAgent,
      }
    });

    // Check for critical events and trigger alerts
    if (event.severity === 'critical') {
      await triggerSecurityAlert(event);
    }

    // Track suspicious patterns
    await analyzeSuspiciousPatterns(event);
  } catch (error) {
    console.error('Failed to log security event:', error);
  }
}

/**
 * Analyze patterns for suspicious activity
 */
async function analyzeSuspiciousPatterns(event: SecurityEvent): Promise<void> {
  const key = event.ipAddress || 'unknown';
  const now = new Date();
  
  // Track failed login attempts
  if (event.action === 'LOGIN_FAILED' || event.action === 'LOGIN_ATTEMPT') {
    const tracking = suspiciousActivities.get(key) || { 
      count: 0, 
      firstOccurrence: now, 
      lastOccurrence: now 
    };
    
    tracking.count++;
    tracking.lastOccurrence = now;
    
    suspiciousActivities.set(key, tracking);
    
    // Alert if too many failed attempts
    if (tracking.count >= 5) {
      await logSecurityEvent({
        action: 'SUSPICIOUS_ACTIVITY_DETECTED',
        entity: 'security',
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        severity: 'high',
        metadata: {
          type: 'BRUTE_FORCE_ATTEMPT',
          attemptCount: tracking.count,
          timeWindow: now.getTime() - tracking.firstOccurrence.getTime()
        }
      });
      
      // Reset tracking after alert
      suspiciousActivities.delete(key);
    }
  }
}

/**
 * Trigger security alert for critical events
 */
async function triggerSecurityAlert(event: SecurityEvent): Promise<void> {
  console.error('🚨 SECURITY ALERT:', {
    action: event.action,
    entity: event.entity,
    entityId: event.entityId,
    userId: event.userId,
    ipAddress: event.ipAddress,
    timestamp: new Date().toISOString(),
    severity: event.severity
  });
  
  // In production, this would send alerts via email, Slack, etc.
  // For now, we log it prominently
}

/**
 * Generate a secure token for password reset, email verification, etc.
 */
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Hash a sensitive value (like security answers)
 */
export function hashSensitiveValue(value: string): string {
  return crypto
    .createHash('sha256')
    .update(value.toLowerCase().trim())
    .digest('hex');
}

/**
 * Verify a hashed value
 */
export function verifyHashedValue(value: string, hash: string): boolean {
  return hashSensitiveValue(value) === hash;
}

/**
 * Generate a 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Check if an IP is in a suspicious range or blocked
 */
export async function isIpSuspicious(ipAddress: string): Promise<{ suspicious: boolean; reason?: string }> {
  // Check for known malicious IP patterns
  const suspiciousPatterns = [
    /^10\./, // Private IP (only suspicious if from external)
    /^192\.168\./, // Private IP
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // Private IP
  ];
  
  // Check if IP has been flagged for suspicious activity
  const recentSuspiciousEvents = await prisma.auditLog.count({
    where: {
      ip_address: ipAddress,
      action: { in: ['SUSPICIOUS_ACTIVITY_DETECTED', 'LOGIN_FAILED', 'BRUTE_FORCE_ATTEMPT'] },
      created_at: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    }
  });
  
  if (recentSuspiciousEvents >= 10) {
    return { suspicious: true, reason: 'Too many suspicious activities from this IP' };
  }
  
  return { suspicious: false };
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): { 
  valid: boolean; 
  score: number; 
  issues: string[] 
} {
  const issues: string[] = [];
  let score = 0;
  
  if (password.length >= 8) score += 1;
  else issues.push('Password must be at least 8 characters');
  
  if (password.length >= 12) score += 1;
  
  if (/[A-Z]/.test(password)) score += 1;
  else issues.push('Add uppercase letters');
  
  if (/[a-z]/.test(password)) score += 1;
  else issues.push('Add lowercase letters');
  
  if (/[0-9]/.test(password)) score += 1;
  else issues.push('Add numbers');
  
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else issues.push('Add special characters');
  
  // Check for common patterns
  const commonPatterns = [
    /password/i,
    /123456/,
    /qwerty/i,
    /abc123/i,
    /letmein/i,
    /welcome/i,
  ];
  
  if (commonPatterns.some(pattern => pattern.test(password))) {
    issues.push('Password contains common patterns');
    score -= 2;
  }
  
  return {
    valid: score >= 4 && issues.length === 0,
    score: Math.max(0, Math.min(6, score)),
    issues
  };
}

/**
 * Check if user has 2FA enabled
 */
export async function has2FAEnabled(userId: number): Promise<boolean> {
  const twoFA = await prisma.user2FASecret.findUnique({
    where: { user_id: userId }
  });
  return !!twoFA;
}

/**
 * Generate backup codes for 2FA
 */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    codes.push(`${code.slice(0, 4)}-${code.slice(4)}`);
  }
  return codes;
}

/**
 * Record user session
 */
export async function recordSession(
  userId: number, 
  token: string, 
  ipAddress: string, 
  userAgent: string
): Promise<void> {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  
  await prisma.refreshToken.create({
    data: {
      token,
      user_id: userId,
      device_info: userAgent,
      expires_at: expiresAt
    }
  });
  
  await logSecurityEvent({
    userId,
    action: 'SESSION_CREATED',
    entity: 'session',
    ipAddress,
    userAgent,
    severity: 'low'
  });
}

/**
 * Revoke all sessions for a user (useful for "logout all devices")
 */
export async function revokeAllSessions(userId: number): Promise<number> {
  const result = await prisma.refreshToken.deleteMany({
    where: { user_id: userId }
  });
  
  await logSecurityEvent({
    userId,
    action: 'ALL_SESSIONS_REVOKED',
    entity: 'session',
    severity: 'medium'
  });
  
  return result.count;
}

/**
 * Check if a session is valid
 */
export async function isSessionValid(token: string): Promise<{ valid: boolean; userId?: number }> {
  const session = await prisma.refreshToken.findUnique({
    where: { token },
    include: { users: true }
  });
  
  if (!session) {
    return { valid: false };
  }
  
  if (session.expires_at < new Date()) {
    await prisma.refreshToken.delete({ where: { token } });
    return { valid: false };
  }
  
  return { valid: true, userId: session.user_id };
}

/**
 * Detect if account is compromised based on suspicious activities
 */
export async function detectCompromisedAccount(userId: number): Promise<{ 
  compromised: boolean; 
  riskLevel: 'low' | 'medium' | 'high'; 
  indicators: string[] 
}> {
  const indicators: string[] = [];
  let riskScore = 0;
  
  // Check for multiple failed login attempts
  const failedLogins = await prisma.auditLog.count({
    where: {
      user_id: userId,
      action: 'LOGIN_FAILED',
      created_at: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    }
  });
  
  if (failedLogins > 5) {
    indicators.push('Multiple failed login attempts');
    riskScore += 2;
  }
  
  // Check for logins from multiple IPs
  const recentIps = await prisma.auditLog.groupBy({
    by: ['ip_address'],
    where: {
      user_id: userId,
      action: 'LOGIN_SUCCESS',
      created_at: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    }
  });
  
  if (recentIps.length > 3) {
    indicators.push('Logins from multiple locations');
    riskScore += 1;
  }
  
  // Check for password changes
  const recentPasswordChanges = await prisma.auditLog.count({
    where: {
      user_id: userId,
      action: 'PASSWORD_CHANGED',
      created_at: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    }
  });
  
  if (recentPasswordChanges > 1) {
    indicators.push('Multiple password changes');
    riskScore += 3;
  }
  
  // Check for email changes
  const emailChanges = await prisma.auditLog.count({
    where: {
      user_id: userId,
      action: 'EMAIL_CHANGED',
      created_at: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    }
  });
  
  if (emailChanges > 0) {
    indicators.push('Email address changed');
    riskScore += 2;
  }
  
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  if (riskScore >= 5) riskLevel = 'high';
  else if (riskScore >= 2) riskLevel = 'medium';
  
  return {
    compromised: riskScore >= 5,
    riskLevel,
    indicators
  };
}

/**
 * Security headers for responses
 */
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
};

export default {
  logSecurityEvent,
  generateSecureToken,
  hashSensitiveValue,
  verifyHashedValue,
  generateOTP,
  isIpSuspicious,
  validatePasswordStrength,
  has2FAEnabled,
  generateBackupCodes,
  recordSession,
  revokeAllSessions,
  isSessionValid,
  detectCompromisedAccount,
  securityHeaders
};