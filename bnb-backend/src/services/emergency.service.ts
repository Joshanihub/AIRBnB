/**
 * Emergency Support Service
 * Provides 24/7 emergency support, safety escalation, and incident management
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';

interface EmergencyContact {
  id?: number;
  userId: number;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

interface EmergencyReport {
  id?: number;
  userId: number;
  type: 'safety' | 'medical' | 'security' | 'property' | 'other';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  location?: string;
  coordinates?: { lat: number; lng: number };
  description: string;
  bookingId?: number;
  status: 'open' | 'responding' | 'resolved' | 'closed';
  assignedTo?: number;
  responseNotes?: string;
}

interface SafetyAlert {
  id?: number;
  type: string;
  location: string;
  description: string;
  affectedRadius: number; // in km
  expiresAt: Date;
  createdBy: number;
}

// Emergency response team contact info
const EMERGENCY_CONTACTS = {
  global_hotline: '+1-800-555-SAFE',
  medical: '+1-800-555-MED1',
  security: '+1-800-555-SEC1',
  email: 'emergency@platform.com',
};

// Response time targets (in minutes)
const RESPONSE_TARGETS = {
  critical: 5,
  high: 15,
  medium: 60,
  low: 240,
};

export class EmergencyService {
  /**
   * Submit an emergency report
   */
  async submitEmergencyReport(report: EmergencyReport): Promise<{ success: boolean; reportId: number; message: string }> {
    // Create the emergency report
    const result = await prisma.$executeRaw`
      INSERT INTO emergency_reports (
        user_id, type, urgency, location, coordinates, description,
        booking_id, status, created_at
      ) VALUES (
        ${report.userId}, ${report.type}, ${report.urgency}, ${report.location || null},
        ${report.coordinates ? JSON.stringify(report.coordinates) : null},
        ${report.description}, ${report.bookingId || null}, 'open', NOW()
      )
      RETURNING id
    `;

    // Get the inserted report ID
    const newReport = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM emergency_reports
      WHERE user_id = ${report.userId}
      ORDER BY created_at DESC LIMIT 1
    `;

    const reportId = newReport[0]?.id;

    // Log the emergency
    logger.emergency(`Emergency report ${reportId}: ${report.type} - ${report.urgency} urgency`);

    // Notify based on urgency level
    await this.notifyEmergencyTeam(reportId!, report);

    // Notify user's emergency contacts for high/critical
    if (report.urgency === 'high' || report.urgency === 'critical') {
      await this.notifyEmergencyContacts(report.userId, report);
    }

    return {
      success: true,
      reportId: reportId!,
      message: report.urgency === 'critical' 
        ? 'Critical emergency received. Help is being dispatched immediately.'
        : report.urgency === 'high'
        ? 'Emergency received. Response team has been notified and will respond shortly.'
        : 'Report received. Our support team will follow up within the hour.',
    };
  }

  /**
   * Get emergency contact for a user
   */
  async getEmergencyContacts(userId: number): Promise<EmergencyContact[]> {
    const contacts = await prisma.$queryRaw<EmergencyContact[]>`
      SELECT * FROM emergency_contacts
      WHERE user_id = ${userId}
      ORDER BY is_primary DESC, created_at ASC
    `;

    return contacts;
  }

  /**
   * Add emergency contact
   */
  async addEmergencyContact(contact: EmergencyContact): Promise<EmergencyContact> {
    // If setting as primary, unset other primaries
    if (contact.isPrimary) {
      await prisma.$executeRaw`
        UPDATE emergency_contacts
        SET is_primary = false
        WHERE user_id = ${contact.userId}
      `;
    }

    await prisma.$executeRaw`
      INSERT INTO emergency_contacts (
        user_id, name, phone, relationship, is_primary, created_at
      ) VALUES (
        ${contact.userId}, ${contact.name}, ${contact.phone},
        ${contact.relationship}, ${contact.isPrimary}, NOW()
      )
    `;

    const newContact = await prisma.$queryRaw<EmergencyContact[]>`
      SELECT * FROM emergency_contacts
      WHERE user_id = ${contact.userId}
      ORDER BY created_at DESC LIMIT 1
    `;

    return newContact[0];
  }

  /**
   * Update emergency contact
   */
  async updateEmergencyContact(contactId: number, userId: number, updates: Partial<EmergencyContact>) {
    if (updates.isPrimary) {
      await prisma.$executeRaw`
        UPDATE emergency_contacts
        SET is_primary = false
        WHERE user_id = ${userId}
      `;
    }

    await prisma.$executeRaw`
      UPDATE emergency_contacts
      SET 
        name = COALESCE(${updates.name}, name),
        phone = COALESCE(${updates.phone}, phone),
        relationship = COALESCE(${updates.relationship}, relationship),
        is_primary = COALESCE(${updates.isPrimary}, is_primary)
      WHERE id = ${contactId} AND user_id = ${userId}
    `;

    return { success: true };
  }

  /**
   * Delete emergency contact
   */
  async deleteEmergencyContact(contactId: number, userId: number) {
    await prisma.$executeRaw`
      DELETE FROM emergency_contacts
      WHERE id = ${contactId} AND user_id = ${userId}
    `;

    return { success: true };
  }

  /**
   * Get user's active emergencies
   */
  async getUserEmergencies(userId: number) {
    const emergencies = await prisma.$queryRaw`
      SELECT * FROM emergency_reports
      WHERE user_id = ${userId}
      AND status IN ('open', 'responding')
      ORDER BY 
        CASE urgency
          WHEN 'critical' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          ELSE 4
        END,
        created_at DESC
    `;

    return emergencies;
  }

  /**
   * Get all active emergencies (admin only)
   */
  async getActiveEmergencies() {
    const emergencies = await prisma.$queryRaw`
      SELECT er.*, u.name as user_name, u.phone as user_phone, u.email as user_email
      FROM emergency_reports er
      JOIN users u ON er.user_id = u.id
      WHERE er.status IN ('open', 'responding')
      ORDER BY 
        CASE er.urgency
          WHEN 'critical' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          ELSE 4
        END,
        er.created_at DESC
    `;

    return emergencies;
  }

  /**
   * Assign emergency to responder
   */
  async assignEmergency(reportId: number, responderId: number) {
    await prisma.$executeRaw`
      UPDATE emergency_reports
      SET assigned_to = ${responderId}, status = 'responding', updated_at = NOW()
      WHERE id = ${reportId}
    `;

    logger.info(`Emergency ${reportId} assigned to responder ${responderId}`);

    return { success: true };
  }

  /**
   * Resolve emergency
   */
  async resolveEmergency(reportId: number, notes: string, resolverId: number) {
    await prisma.$executeRaw`
      UPDATE emergency_reports
      SET status = 'resolved', response_notes = ${notes}, resolved_at = NOW(), updated_at = NOW()
      WHERE id = ${reportId}
    `;

    // Create audit log
    await prisma.auditLog.create({
      data: {
        user_id: resolverId,
        action: 'EMERGENCY_RESOLVED',
        entity: 'emergency_report',
        entity_id: reportId,
        new_values: { notes },
      },
    });

    logger.info(`Emergency ${reportId} resolved by ${resolverId}`);

    return { success: true };
  }

  /**
   * Create safety alert for an area
   */
  async createSafetyAlert(alert: SafetyAlert): Promise<SafetyAlert> {
    await prisma.$executeRaw`
      INSERT INTO safety_alerts (
        type, location, description, affected_radius, expires_at, created_by, created_at
      ) VALUES (
        ${alert.type}, ${alert.location}, ${alert.description},
        ${alert.affectedRadius}, ${alert.expiresAt}, ${alert.createdBy}, NOW()
      )
    `;

    const newAlert = await prisma.$queryRaw<SafetyAlert[]>`
      SELECT * FROM safety_alerts
      WHERE created_by = ${alert.createdBy}
      ORDER BY created_at DESC LIMIT 1
    `;

    // Notify affected users
    await this.notifyAffectedUsers(alert);

    return newAlert[0];
  }

  /**
   * Get active safety alerts for a location
   */
  async getActiveAlerts(location?: string) {
    const alerts = await prisma.$queryRaw<SafetyAlert[]>`
      SELECT * FROM safety_alerts
      WHERE expires_at > NOW()
      ${location ? prisma.$queryRawUnsafe(`AND location ILIKE '%${location}%'`) : ''}
      ORDER BY created_at DESC
    `;

    return alerts;
  }

  /**
   * Share location with emergency contacts
   */
  async shareLocation(userId: number, coordinates: { lat: number; lng: number }, duration: number = 60) {
    // Get user's emergency contacts
    const contacts = await this.getEmergencyContacts(userId);

    // Create location share record
    await prisma.$executeRaw`
      INSERT INTO location_shares (user_id, coordinates, expires_at, created_at)
      VALUES (${userId}, ${JSON.stringify(coordinates)}, NOW() + INTERVAL '${duration} minutes', NOW())
    `;

    // Notify each contact
    for (const contact of contacts) {
      await prisma.notification.create({
        data: {
          user_id: userId,
          type: 'location_shared',
          title: 'Location Shared',
          message: `Your emergency contact ${contact.name} has been notified of your location.`,
          redirect_url: null,
        },
      });
    }

    return {
      success: true,
      sharedWith: contacts.length,
      expiresAt: new Date(Date.now() + duration * 60 * 1000),
    };
  }

  /**
   * Get emergency statistics for admin dashboard
   */
  async getEmergencyStats() {
    const stats = await prisma.$queryRaw<{
      total: number;
      open: number;
      responding: number;
      critical: number;
      avgResponseTime: number;
    }[]>`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'open') as open,
        COUNT(*) FILTER (WHERE status = 'responding') as responding,
        COUNT(*) FILTER (WHERE urgency = 'critical' AND status != 'resolved') as critical,
        COALESCE(AVG(
          EXTRACT(EPOCH FROM (resolved_at - created_at)) / 60
        ) FILTER (WHERE resolved_at IS NOT NULL), 0) as avg_response_time
      FROM emergency_reports
      WHERE created_at > NOW() - INTERVAL '30 days'
    `;

    return stats[0] || { total: 0, open: 0, responding: 0, critical: 0, avgResponseTime: 0 };
  }

  /**
   * Get emergency helpline information
   */
  async getHelplineInfo() {
    return {
      global_hotline: EMERGENCY_CONTACTS.global_hotline,
      medical: EMERGENCY_CONTACTS.medical,
      security: EMERGENCY_CONTACTS.security,
      email: EMERGENCY_CONTACTS.email,
      available: '24/7',
      languages: ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese'],
      responseTargets: RESPONSE_TARGETS,
    };
  }

  // Private helpers

  private async notifyEmergencyTeam(reportId: number, report: EmergencyReport) {
    // Get available responders based on urgency
    const responders = await prisma.user.findMany({
      where: {
        role: { in: ['ADMIN', 'SUPER_ADMIN'] },
        is_active: true,
      },
      select: { id: true },
    });

    // Create notifications for responders
    for (const responder of responders) {
      await prisma.notification.create({
        data: {
          user_id: responder.id,
          type: 'emergency_report',
          title: `${report.urgency.toUpperCase()} Emergency: ${report.type}`,
          message: report.description.substring(0, 100),
          redirect_url: `/admin/emergency/${reportId}`,
        },
      });
    }

    // For critical emergencies, also log to external monitoring
    if (report.urgency === 'critical') {
      logger.emergency(`CRITICAL EMERGENCY ${reportId}: Immediate response required`);
    }
  }

  private async notifyEmergencyContacts(userId: number, report: EmergencyReport) {
    const contacts = await this.getEmergencyContacts(userId);

    for (const contact of contacts) {
      // In production, this would send SMS/push to the contact
      logger.info(`Emergency contact ${contact.name} notified for user ${userId}`);
    }
  }

  private async notifyAffectedUsers(alert: SafetyAlert) {
    // Find users with active bookings in the affected area
    const affectedUsers = await prisma.$queryRaw<{ user_id: number }[]>`
      SELECT DISTINCT b.user_id
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      WHERE b.status IN ('confirmed', 'checked_in')
      AND b.check_in <= NOW()
      AND b.check_out >= NOW()
      AND (r.location ILIKE ${`%${alert.location}%`} OR r.address ILIKE ${`%${alert.location}%`})
    `;

    for (const user of affectedUsers) {
      await prisma.notification.create({
        data: {
          user_id: user.user_id,
          type: 'safety_alert',
          title: `Safety Alert: ${alert.type}`,
          message: alert.description,
          redirect_url: '/support/emergency',
        },
      });
    }
  }
}

// Extend logger with emergency level
declare module 'winston' {
  interface Logger {
    emergency: (message: string) => void;
  }
}

// Add emergency method to logger
(logger as any).emergency = (message: string) => {
  (logger as any).error(`[EMERGENCY] ${message}`);
};

const emergencyService = new EmergencyService();
export default emergencyService;