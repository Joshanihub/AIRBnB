/**
 * GDPR Compliance Service
 * Handles data export, consent management, and right to be forgotten
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

interface ConsentRecord {
  id?: number;
  userId: number;
  consentType: 'terms' | 'privacy' | 'marketing' | 'cookies' | 'data_processing';
  granted: boolean;
  grantedAt: Date;
  revokedAt?: Date;
  ipAddress?: string;
  userAgent?: string;
}

interface DataExportRequest {
  id?: number;
  userId: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl?: string;
  expiresAt?: Date;
  requestedAt: Date;
}

interface DeletionRequest {
  id?: number;
  userId: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  reason?: string;
  requestedAt: Date;
  completedAt?: Date;
}

export class GDPRService {
  /**
   * Record user consent
   */
  async recordConsent(consent: ConsentRecord): Promise<{ success: boolean; consentId: number }> {
    await prisma.$executeRaw`
      INSERT INTO consent_records (
        user_id, consent_type, granted, granted_at, ip_address, user_agent
      ) VALUES (
        ${consent.userId}, ${consent.consentType}, ${consent.granted}, 
        ${consent.grantedAt}, ${consent.ipAddress || null}, ${consent.userAgent || null}
      )
    `;

    const newConsent = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM consent_records
      WHERE user_id = ${consent.userId}
      ORDER BY granted_at DESC LIMIT 1
    `;

    // Update user's marketing preferences if applicable
    if (consent.consentType === 'marketing') {
      // Store marketing preference
      await prisma.user.update({
        where: { id: consent.userId },
        data: { 
          // Could add a marketing_opt_in field to user model
        },
      });
    }

    logger.info(`Consent recorded for user ${consent.userId}: ${consent.consentType} = ${consent.granted}`);

    return { success: true, consentId: newConsent[0]?.id || 0 };
  }

  /**
   * Revoke user consent
   */
  async revokeConsent(userId: number, consentType: ConsentRecord['consentType']) {
    await prisma.$executeRaw`
      UPDATE consent_records
      SET revoked_at = NOW()
      WHERE user_id = ${userId}
      AND consent_type = ${consentType}
      AND revoked_at IS NULL
    `;

    logger.info(`Consent revoked for user ${userId}: ${consentType}`);

    return { success: true };
  }

  /**
   * Get user's consent history
   */
  async getConsentHistory(userId: number): Promise<ConsentRecord[]> {
    const records = await prisma.$queryRaw<ConsentRecord[]>`
      SELECT * FROM consent_records
      WHERE user_id = ${userId}
      ORDER BY granted_at DESC
    `;

    return records;
  }

  /**
   * Get current consent status for a user
   */
  async getCurrentConsents(userId: number) {
    const consentTypes: ConsentRecord['consentType'][] = ['terms', 'privacy', 'marketing', 'cookies', 'data_processing'];
    
    const consents: Record<string, { granted: boolean; grantedAt: Date | null }> = {};
    
    for (const type of consentTypes) {
      const latest = await prisma.$queryRaw<ConsentRecord[]>`
        SELECT * FROM consent_records
        WHERE user_id = ${userId}
        AND consent_type = ${type}
        ORDER BY granted_at DESC LIMIT 1
      `;

      const record = latest[0];
      consents[type] = {
        granted: record ? record.granted && !record.revokedAt : false,
        grantedAt: record?.grantedAt || null,
      };
    }

    return consents;
  }

  /**
   * Request data export
   */
  async requestDataExport(userId: number): Promise<{ success: boolean; requestId: number }> {
    // Check for existing pending request
    const existing = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM data_export_requests
      WHERE user_id = ${userId}
      AND status IN ('pending', 'processing')
    `;

    if (existing.length > 0) {
      return { success: true, requestId: existing[0].id };
    }

    await prisma.$executeRaw`
      INSERT INTO data_export_requests (user_id, status, requested_at)
      VALUES (${userId}, 'pending', NOW())
    `;

    const newRequest = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM data_export_requests
      WHERE user_id = ${userId}
      ORDER BY requested_at DESC LIMIT 1
    `;

    logger.info(`Data export requested for user ${userId}`);

    // Process export asynchronously (in production, this would be a background job)
    this.processDataExport(userId);

    return { success: true, requestId: newRequest[0]?.id || 0 };
  }

  /**
   * Process data export
   */
  private async processDataExport(userId: number) {
    const exportDir = join(process.cwd(), 'exports');
    if (!existsSync(exportDir)) {
      mkdirSync(exportDir, { recursive: true });
    }

    try {
      // Get all user data
      const userData = await this.collectUserData(userId);

      // Create JSON file
      const filename = `user_data_${userId}_${Date.now()}.json`;
      const filepath = join(exportDir, filename);

      writeFileSync(filepath, JSON.stringify(userData, null, 2));

      // Update request status
      await prisma.$executeRaw`
        UPDATE data_export_requests
        SET status = 'completed', 
            download_url = ${`/exports/${filename}`},
            expires_at = NOW() + INTERVAL '7 days'
        WHERE user_id = ${userId}
        AND status IN ('pending', 'processing')
      `;

      // Notify user
      await prisma.notification.create({
        data: {
          user_id: userId,
          type: 'data_export_ready',
          title: 'Your Data Export is Ready',
          message: 'Your personal data export is ready for download. The link will expire in 7 days.',
          redirect_url: '/profile/data-export',
        },
      });

      logger.info(`Data export completed for user ${userId}`);
    } catch (error: any) {
      await prisma.$executeRaw`
        UPDATE data_export_requests
        SET status = 'failed'
        WHERE user_id = ${userId}
        AND status = 'processing'
      `;

      logger.error(`Data export failed for user ${userId}: ${error.message}`);
    }
  }

  /**
   * Collect all user data from database
   */
  private async collectUserData(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        Booking: {
          include: {
            Room: { select: { id: true, name: true, address: true } },
            Payment: true,
            Review: true,
          },
        },
        Room: {
          include: {
            RoomImage: true,
            Booking: { select: { id: true, check_in: true, check_out: true, status: true } },
          },
        },
        Review: {
          include: { Room: { select: { id: true, name: true } } },
        },
        Message_Message_sender_idTousers: true,
        Message_Message_receiver_idTousers: true,
        Notification: { take: 100 },
        SavedRoom: {
          include: { Room: { select: { id: true, name: true } } },
        },
        Subscription: true,
        Payment: true,
        Payout: true,
        AuditLog: { take: 100 },
      },
    });

    // Get consent records
    const consentRecords = await this.getConsentHistory(userId);

    // Get security tickets
    const securityTickets = await prisma.securityTicket.findMany({
      where: { user_id: userId },
    });

    return {
      exportDate: new Date().toISOString(),
      user: {
        id: user?.id,
        name: user?.name,
        email: user?.email,
        phone: user?.phone,
        role: user?.role,
        createdAt: user?.createdAt,
        profile_picture_url: user?.profile_picture_url,
        preferred_language: user?.preferred_language,
        preferred_currency: user?.preferred_currency,
        trust_score: user?.trust_score,
        is_verified: user?.is_verified,
        is_superhost: user?.is_superhost,
      },
      bookings: user?.Booking || [],
      listings: user?.Room || [],
      reviews: user?.Review || [],
      messages: user?.Message_Message_sender_idTousers || [],
      notifications: user?.Notification || [],
      savedRooms: user?.SavedRoom || [],
      subscriptions: user?.Subscription || [],
      payments: user?.Payment || [],
      payouts: user?.Payout || [],
      consentRecords,
      securityTickets,
      auditLog: user?.AuditLog || [],
    };
  }

  /**
   * Get export status
   */
  async getExportStatus(userId: number): Promise<DataExportRequest | null> {
    const request = await prisma.$queryRaw<DataExportRequest[]>`
      SELECT * FROM data_export_requests
      WHERE user_id = ${userId}
      ORDER BY requested_at DESC LIMIT 1
    `;

    return request[0] || null;
  }

  /**
   * Request account deletion (Right to be Forgotten)
   */
  async requestAccountDeletion(userId: number, reason?: string): Promise<{ success: boolean; requestId: number }> {
    // Check for active bookings
    const activeBookings = await prisma.booking.count({
      where: {
        user_id: userId,
        status: { in: ['confirmed', 'checked_in'] },
      },
    });

    if (activeBookings > 0) {
      throw new Error('Cannot delete account while you have active bookings. Please complete or cancel your bookings first.');
    }

    // Check for active host listings with bookings
    const activeListings = await prisma.room.count({
      where: {
        owner_id: userId,
        Booking: {
          some: {
            status: { in: ['confirmed', 'checked_in', 'pending'] },
          },
        },
      },
    });

    if (activeListings > 0) {
      throw new Error('Cannot delete account while you have listings with active or pending bookings.');
    }

    // Create deletion token
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    await prisma.accountDeletion.create({
      data: {
        user_id: userId,
        token,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });

    await prisma.$executeRaw`
      INSERT INTO deletion_requests (user_id, status, reason, requested_at)
      VALUES (${userId}, 'pending', ${reason || null}, NOW())
    `;

    const newRequest = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM deletion_requests
      WHERE user_id = ${userId}
      ORDER BY requested_at DESC LIMIT 1
    `;

    logger.info(`Account deletion requested for user ${userId}`);

    // In production, send confirmation email with token

    return { success: true, requestId: newRequest[0]?.id || 0 };
  }

  /**
   * Confirm and process account deletion
   */
  async confirmDeletion(userId: number, token: string): Promise<{ success: boolean }> {
    const deletion = await prisma.accountDeletion.findFirst({
      where: {
        user_id: userId,
        token,
        expires_at: { gt: new Date() },
      },
    });

    if (!deletion) {
      throw new Error('Invalid or expired deletion token');
    }

    await this.processDeletion(userId);

    return { success: true };
  }

  /**
   * Process account deletion
   */
  private async processDeletion(userId: number) {
    // Update deletion request status
    await prisma.$executeRaw`
      UPDATE deletion_requests
      SET status = 'processing'
      WHERE user_id = ${userId} AND status = 'pending'
    `;

    try {
      // 1. Anonymize user data (retain for legal/audit purposes)
      await prisma.user.update({
        where: { id: userId },
        data: {
          name: 'Deleted User',
          email: `deleted_${userId}@deleted.com`,
          phone: null,
          passwordHash: null,
          profile_picture_url: null,
          is_active: false,
          google_id: null,
          biometric_token: null,
          security_question: null,
          security_answer_hash: null,
        },
      });

      // 2. Delete personal messages (keep conversation structure)
      await prisma.message.deleteMany({
        where: {
          OR: [
            { sender_id: userId },
            { receiver_id: userId },
          ],
        },
      });

      // 3. Delete notifications
      await prisma.notification.deleteMany({
        where: { user_id: userId },
      });

      // 4. Delete saved rooms
      await prisma.savedRoom.deleteMany({
        where: { user_id: userId },
      });

      // 5. Delete refresh tokens
      await prisma.refreshToken.deleteMany({
        where: { user_id: userId },
      });

      // 6. Delete consent records (keep audit trail)
      // Actually, we keep consent records for compliance

      // 7. Soft delete reviews (anonymize)
      await prisma.review.updateMany({
        where: { user_id: userId },
        data: {
          comment: '[Review deleted by user]',
        },
      });

      // 8. Mark deletion as complete
      await prisma.$executeRaw`
        UPDATE deletion_requests
        SET status = 'completed', completed_at = NOW()
        WHERE user_id = ${userId}
      `;

      // 9. Delete the deletion token
      await prisma.accountDeletion.deleteMany({
        where: { user_id: userId },
      });

      logger.info(`Account deletion completed for user ${userId}`);
    } catch (error: any) {
      await prisma.$executeRaw`
        UPDATE deletion_requests
        SET status = 'failed'
        WHERE user_id = ${userId}
      `;

      logger.error(`Account deletion failed for user ${userId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cancel deletion request
   */
  async cancelDeletionRequest(userId: number) {
    await prisma.$executeRaw`
      UPDATE deletion_requests
      SET status = 'cancelled'
      WHERE user_id = ${userId} AND status = 'pending'
    `;

    await prisma.accountDeletion.deleteMany({
      where: { user_id: userId },
    });

    return { success: true };
  }

  /**
   * Get deletion status
   */
  async getDeletionStatus(userId: number): Promise<DeletionRequest | null> {
    const request = await prisma.$queryRaw<DeletionRequest[]>`
      SELECT * FROM deletion_requests
      WHERE user_id = ${userId}
      ORDER BY requested_at DESC LIMIT 1
    `;

    return request[0] || null;
  }

  /**
   * Get privacy policy content
   */
  getPrivacyPolicy() {
    return {
      lastUpdated: '2024-01-01',
      version: '1.0',
      sections: [
        {
          title: 'Data We Collect',
          content: [
            'Account information (name, email, phone)',
            'Profile information (photo, preferences)',
            'Payment information (processed securely by our payment providers)',
            'Location data (for property searches)',
            'Device and usage information',
            'Communication data (messages, reviews)',
          ],
        },
        {
          title: 'How We Use Your Data',
          content: [
            'To provide our services (bookings, messaging)',
            'To improve our platform',
            'To communicate with you',
            'To ensure safety and prevent fraud',
            'To comply with legal obligations',
          ],
        },
        {
          title: 'Your Rights',
          content: [
            'Right to access your data',
            'Right to rectify inaccurate data',
            'Right to erase your data',
            'Right to data portability',
            'Right to object to processing',
            'Right to withdraw consent',
          ],
        },
        {
          title: 'Data Retention',
          content: [
            'Account data: Retained while account is active',
            'Booking data: Retained for 7 years (legal requirement)',
            'Payment data: Retained for 7 years (legal requirement)',
            'Marketing data: Deleted on opt-out',
          ],
        },
        {
          title: 'Data Sharing',
          content: [
            'Hosts/Guests: Necessary for bookings',
            'Payment processors: For transactions',
            'Service providers: Platform operations',
            'Legal authorities: When required by law',
          ],
        },
      ],
      contact: {
        email: 'privacy@platform.com',
        address: 'Privacy Officer, Platform Inc.',
      },
    };
  }

  /**
   * Get terms of service content
   */
  getTermsOfService() {
    return {
      lastUpdated: '2024-01-01',
      version: '1.0',
      sections: [
        {
          title: 'Acceptance of Terms',
          content: 'By using our platform, you agree to these terms of service.',
        },
        {
          title: 'User Responsibilities',
          content: [
            'Provide accurate information',
            'Maintain account security',
            'Comply with all applicable laws',
            'Respect other users',
          ],
        },
        {
          title: 'Host Responsibilities',
          content: [
            'Provide accurate listing information',
            'Maintain safe and clean properties',
            'Honor confirmed bookings',
            'Comply with non-discrimination policy',
          ],
        },
        {
          title: 'Guest Responsibilities',
          content: [
            'Follow house rules',
            'Respect the property and neighbors',
            'Report any issues promptly',
            'Leave honest reviews',
          ],
        },
        {
          title: 'Cancellation Policy',
          content: 'Cancellations are subject to our cancellation policy. Fees may apply.',
        },
        {
          title: 'Limitation of Liability',
          content: 'We are not liable for any indirect, incidental, or consequential damages.',
        },
      ],
      contact: {
        email: 'legal@platform.com',
      },
    };
  }
}

const gdprService = new GDPRService();
export default gdprService;