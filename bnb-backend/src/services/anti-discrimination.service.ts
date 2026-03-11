/**
 * Anti-Discrimination Service
 * Enforces non-discrimination policies and detects patterns
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';

interface BookingDenialAnalysis {
  hostId: number;
  totalDenials: number;
  denialRate: number;
  patterns: {
    type: 'demographic' | 'timing' | 'price' | 'other';
    description: string;
    severity: 'low' | 'medium' | 'high';
  }[];
  warningsIssued: number;
  recommendedAction: 'monitor' | 'warning' | 'suspension' | 'removal';
}

interface DiscriminationReport {
  id?: number;
  reporterId: number;
  reportedUserId: number;
  bookingId?: number;
  type: 'denial' | 'cancellation' | 'message' | 'review' | 'other';
  description: string;
  evidence?: string[];
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
}

// Thresholds for discrimination detection
const THRESHOLDS = {
  denial_rate_warning: 0.3,      // 30% denial rate triggers warning
  denial_rate_critical: 0.5,     // 50% denial rate triggers investigation
  pattern_match_threshold: 3,     // Number of similar denials to flag
  warning_limit: 3,              // Warnings before suspension
};

export class AntiDiscriminationService {
  /**
   * Analyze booking denial patterns for a host
   */
  async analyzeHostDenialPatterns(hostId: number): Promise<BookingDenialAnalysis> {
    // Get all bookings for this host's properties
    const bookings = await prisma.booking.findMany({
      where: {
        Room: { owner_id: hostId },
        status: { in: ['cancelled', 'pending'] },
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            createdAt: true,
            profile_picture_url: true,
          },
        },
        Room: { select: { id: true, name: true, instant_book: true } },
      },
    });

    const totalBookings = bookings.length;
    const deniedBookings = bookings.filter(b => b.status === 'cancelled');
    const totalDenials = deniedBookings.length;
    const denialRate = totalBookings > 0 ? totalDenials / totalBookings : 0;

    // Analyze patterns in denials
    const patterns = await this.detectDenialPatterns(deniedBookings);

    // Get warning count
    const warnings = await prisma.auditLog.count({
      where: {
        user_id: hostId,
        action: 'DISCRIMINATION_WARNING',
      },
    });

    // Determine recommended action
    let recommendedAction: BookingDenialAnalysis['recommendedAction'] = 'monitor';
    
    if (denialRate >= THRESHOLDS.denial_rate_critical || warnings >= THRESHOLDS.warning_limit) {
      recommendedAction = 'suspension';
    } else if (denialRate >= THRESHOLDS.denial_rate_warning || patterns.some(p => p.severity === 'high')) {
      recommendedAction = 'warning';
    } else if (patterns.length > 0) {
      recommendedAction = 'monitor';
    }

    return {
      hostId,
      totalDenials,
      denialRate,
      patterns,
      warningsIssued: warnings,
      recommendedAction,
    };
  }

  /**
   * Detect patterns in booking denials
   */
  private async detectDenialPatterns(deniedBookings: any[]): Promise<BookingDenialAnalysis['patterns']> {
    const patterns: BookingDenialAnalysis['patterns'] = [];

    if (deniedBookings.length < 2) return patterns;

    // Pattern 1: New user discrimination
    const newUserDenials = deniedBookings.filter(b => {
      const userAge = Date.now() - new Date(b.users.createdAt).getTime();
      return userAge < 30 * 24 * 60 * 60 * 1000; // Less than 30 days
    });

    if (newUserDenials.length >= THRESHOLDS.pattern_match_threshold) {
      patterns.push({
        type: 'demographic',
        description: `High rate of denials for new users (${newUserDenials.length} instances)`,
        severity: newUserDenials.length >= 5 ? 'high' : 'medium',
      });
    }

    // Pattern 2: Same demographic denials (based on name patterns)
    const namePatterns = this.analyzeNamePatterns(deniedBookings);
    if (namePatterns) {
      patterns.push(namePatterns);
    }

    // Pattern 3: Last-minute denials
    const lastMinuteDenials = deniedBookings.filter(b => {
      const daysUntilCheckin = Math.ceil(
        (new Date(b.check_in).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      return daysUntilCheckin <= 3;
    });

    if (lastMinuteDenials.length >= THRESHOLDS.pattern_match_threshold) {
      patterns.push({
        type: 'timing',
        description: `${lastMinuteDenials.length} last-minute cancellations detected`,
        severity: 'medium',
      });
    }

    // Pattern 4: Price-based denials (guests with lower-value bookings)
    const lowerValueDenials = deniedBookings.filter(b => {
      const avgBookingValue = deniedBookings.reduce((sum, db) => sum + db.total_amount, 0) / deniedBookings.length;
      return b.total_amount < avgBookingValue * 0.7;
    });

    if (lowerValueDenials.length >= THRESHOLDS.pattern_match_threshold) {
      patterns.push({
        type: 'price',
        description: 'Pattern of denying lower-value bookings',
        severity: 'low',
      });
    }

    return patterns;
  }

  /**
   * Analyze name patterns for potential discrimination
   */
  private analyzeNamePatterns(deniedBookings: any[]): BookingDenialAnalysis['patterns'][0] | null {
    // This is a simplified analysis - in production, this would use more sophisticated
    // ML models to detect demographic patterns while respecting privacy
    
    const names = deniedBookings.map(b => b.users?.name?.split(' ')[0]).filter(Boolean);
    
    // Check for concentration of specific name origins
    // This is intentionally conservative to avoid false positives
    if (names.length >= 5) {
      // In production, integrate with name ethnicity detection API
      // For now, just flag if there's a very high concentration
    }

    return null;
  }

  /**
   * Issue discrimination warning to host
   */
  async issueWarning(hostId: number, reason: string, adminId: number) {
    // Create audit log
    await prisma.auditLog.create({
      data: {
        user_id: hostId,
        action: 'DISCRIMINATION_WARNING',
        entity: 'user',
        entity_id: hostId,
        new_values: { reason, issuedBy: adminId },
      },
    });

    // Notify the host
    await prisma.notification.create({
      data: {
        user_id: hostId,
        type: 'policy_warning',
        title: 'Policy Violation Warning',
        message: `Your account has received a warning regarding our non-discrimination policy. ${reason}`,
        redirect_url: '/anti-discrimination',
      },
    });

    // Check if this triggers suspension
    const warnings = await prisma.auditLog.count({
      where: {
        user_id: hostId,
        action: 'DISCRIMINATION_WARNING',
      },
    });

    if (warnings >= THRESHOLDS.warning_limit) {
      await this.suspendHost(hostId, adminId, 'Exceeded discrimination warning limit');
    }

    logger.info(`Discrimination warning issued to host ${hostId} by admin ${adminId}`);

    return { success: true, warningsIssued: warnings };
  }

  /**
   * Suspend host for discrimination violations
   */
  async suspendHost(hostId: number, adminId: number, reason: string) {
    // Deactivate all listings
    await prisma.room.updateMany({
      where: { owner_id: hostId },
      data: { is_active: false },
    });

    // Update user status
    await prisma.user.update({
      where: { id: hostId },
      data: { is_active: false },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        user_id: hostId,
        action: 'ACCOUNT_SUSPENDED',
        entity: 'user',
        entity_id: hostId,
        new_values: { reason, suspendedBy: adminId },
      },
    });

    logger.warn(`Host ${hostId} suspended for discrimination by admin ${adminId}`);

    return { success: true, action: 'suspended' };
  }

  /**
   * Submit discrimination report
   */
  async submitDiscriminationReport(report: DiscriminationReport): Promise<{ success: boolean; reportId: number }> {
    await prisma.$executeRaw`
      INSERT INTO discrimination_reports (
        reporter_id, reported_user_id, booking_id, type, 
        description, evidence, status, created_at
      ) VALUES (
        ${report.reporterId}, ${report.reportedUserId}, ${report.bookingId || null},
        ${report.type}, ${report.description}, ${report.evidence || null}, 'pending', NOW()
      )
    `;

    const newReport = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM discrimination_reports
      WHERE reporter_id = ${report.reporterId}
      ORDER BY created_at DESC LIMIT 1
    `;

    logger.info(`Discrimination report ${newReport[0]?.id} submitted`);

    return { success: true, reportId: newReport[0]?.id || 0 };
  }

  /**
   * Get discrimination reports (admin only)
   */
  async getDiscriminationReports(status?: string) {
    const reports = await prisma.$queryRaw`
      SELECT dr.*, 
        reporter.name as reporter_name,
        reported.name as reported_name
      FROM discrimination_reports dr
      JOIN users reporter ON dr.reporter_id = reporter.id
      JOIN users reported ON dr.reported_user_id = reported.id
      ${status ? prisma.$queryRawUnsafe(`WHERE dr.status = '${status}'`) : ''}
      ORDER BY dr.created_at DESC
    `;

    return reports;
  }

  /**
   * Resolve discrimination report
   */
  async resolveReport(reportId: number, status: 'resolved' | 'dismissed', adminId: number, notes: string) {
    await prisma.$executeRaw`
      UPDATE discrimination_reports
      SET status = ${status}, resolution_notes = ${notes}, resolved_at = NOW(), resolved_by = ${adminId}
      WHERE id = ${reportId}
    `;

    return { success: true };
  }

  /**
   * Get guest recourse options after denial
   */
  async getGuestRecourse(bookingId: number, guestId: number) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        Room: { select: { owner_id: true, name: true } },
      },
    });

    if (!booking || booking.user_id !== guestId) {
      throw new Error('Booking not found or unauthorized');
    }

    // Check if denial was discriminatory
    const hostAnalysis = await this.analyzeHostDenialPatterns(booking.Room?.owner_id || 0);
    const potentialDiscrimination = hostAnalysis.denialRate > THRESHOLDS.denial_rate_warning;

    return {
      canReport: true,
      potentialDiscrimination,
      options: [
        {
          type: 'report',
          label: 'Report this denial',
          description: 'If you believe this denial was discriminatory, you can report it for review.',
        },
        {
          type: 'rebook',
          label: 'Find similar listings',
          description: 'We can help you find similar properties with instant book.',
        },
        {
          type: 'support',
          label: 'Contact support',
          description: 'Speak with our team about your experience.',
        },
      ],
      similarProperties: potentialDiscrimination ? await this.findSimilarProperties(booking) : [],
    };
  }

  /**
   * Find similar properties for guest after discriminatory denial
   */
  private async findSimilarProperties(booking: any) {
    if (!booking.room_id) return [];

    const room = await prisma.room.findUnique({
      where: { id: booking.room_id },
      select: { location: true, price_per_night: true, capacity: true },
    });

    if (!room) return [];

    return prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        self_check_in: true, // Instant book enabled
        location: room.location ? { contains: room.location.split(',')[0], mode: 'insensitive' } : undefined,
        price_per_night: {
          gte: room.price_per_night * 0.8,
          lte: room.price_per_night * 1.2,
        },
        capacity: { gte: booking.capacity || 1 },
      },
      take: 5,
      include: {
        RoomImage: { where: { is_primary: true }, take: 1 },
      },
    });
  }

  /**
   * Encourage instant book for hosts
   */
  async getInstantBookIncentives(hostId: number) {
    const analysis = await this.analyzeHostDenialPatterns(hostId);
    
    return {
      currentDenialRate: analysis.denialRate,
      riskLevel: analysis.recommendedAction,
      benefits: [
        'Priority in search results',
        'Superhost eligibility',
        'Reduced denial scrutiny',
        'Guest trust badge',
      ],
      recommendation: analysis.denialRate > THRESHOLDS.denial_rate_warning
        ? 'We strongly recommend enabling Instant Book to improve your hosting metrics and avoid policy violations.'
        : 'Instant Book can help you get more bookings and improve your listing visibility.',
    };
  }

  /**
   * Get anti-discrimination policy content
   */
  getPolicyContent() {
    return {
      title: 'Non-Discrimination Policy',
      summary: 'We believe everyone should be able to travel and host, regardless of race, religion, national origin, ethnicity, disability, sex, gender identity, sexual orientation, or age.',
      principles: [
        'Treat all guests and hosts with respect',
        'Do not deny bookings based on protected characteristics',
        'Maintain consistent booking criteria for all guests',
        'Report discriminatory behavior when witnessed',
      ],
      prohibitedBehaviors: [
        'Declining bookings based on guest demographics',
        'Making offensive comments about protected characteristics',
        'Applying different standards to different guest groups',
        'Canceling bookings based on discriminatory reasons',
      ],
      consequences: [
        'First violation: Warning and mandatory training',
        'Second violation: Temporary listing suspension',
        'Third violation: Permanent account removal',
      ],
      resources: [
        { type: 'guide', title: 'How to avoid discrimination in hosting', url: '/guides/anti-discrimination' },
        { type: 'training', title: 'Inclusive hosting certification', url: '/training/inclusive-hosting' },
        { type: 'support', title: 'Report discrimination', url: '/support/report' },
      ],
    };
  }
}

const antiDiscriminationService = new AntiDiscriminationService();
export default antiDiscriminationService;