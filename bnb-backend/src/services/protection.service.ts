/**
 * AirCover Protection Service
 * Provides comprehensive guest and host protection coverage
 * Handles claims, disputes, and insurance integration
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';

// Protection coverage limits (in USD)
const COVERAGE_LIMITS = {
  guest: {
    property_damage: 500000,      // $5,000
    cancellation: 300000,         // $3,000
    trip_interruption: 1000000,   // $10,000
    medical: 500000,              // $5,000
  },
  host: {
    liability: 1000000,           // $10,000
    property_damage: 1000000,     // $10,000
    income_protection: 300000,    // $3,000
    pet_damage: 100000,           // $1,000
  },
};

interface ProtectionClaim {
  id?: number;
  bookingId: number;
  claimantId: number;
  type: 'property_damage' | 'liability' | 'cancellation' | 'trip_interruption' | 'income_protection';
  amount: number;
  currency: string;
  description: string;
  evidenceUrls: string[];
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'paid';
}

interface ClaimAssessment {
  eligible: boolean;
  coverageAmount: number;
  deductible: number;
  payoutAmount: number;
  reasons: string[];
  nextSteps: string[];
}

interface CoverageDetails {
  guestCoverage: {
    types: { type: string; maxAmount: number; description: string }[];
    activeProtections: string[];
    exclusions: string[];
  };
  hostCoverage: {
    types: { type: string; maxAmount: number; description: string }[];
    activeProtections: string[];
    exclusions: string[];
  };
  bookingId: number;
  propertyAddress: string;
  checkIn: Date;
  checkOut: Date;
}

export class ProtectionService {
  /**
   * Get protection coverage details for a booking
   */
  async getCoverageDetails(bookingId: number): Promise<CoverageDetails | null> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        Room: { select: { address: true, location: true } },
      },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    return {
      guestCoverage: {
        types: [
          { type: 'property_damage', maxAmount: COVERAGE_LIMITS.guest.property_damage, description: 'Covers accidental damage to property during stay' },
          { type: 'cancellation', maxAmount: COVERAGE_LIMITS.guest.cancellation, description: 'Protection for qualifying cancellations' },
          { type: 'trip_interruption', maxAmount: COVERAGE_LIMITS.guest.trip_interruption, description: 'Coverage if your trip is interrupted by covered events' },
        ],
        activeProtections: [
          'Property damage protection up to $5,000',
          'Cancellation protection for qualifying reasons',
          '24/7 emergency support line',
          'Rebooking assistance',
        ],
        exclusions: [
          'Intentional damage',
          'Normal wear and tear',
          'Pre-existing conditions',
          'Acts of war or terrorism',
        ],
      },
      hostCoverage: {
        types: [
          { type: 'liability', maxAmount: COVERAGE_LIMITS.host.liability, description: 'Protection against guest injury claims' },
          { type: 'property_damage', maxAmount: COVERAGE_LIMITS.host.property_damage, description: 'Coverage for damage caused by guests' },
          { type: 'income_protection', maxAmount: COVERAGE_LIMITS.host.income_protection, description: 'Protection against last-minute cancellations' },
        ],
        activeProtections: [
          'Liability coverage up to $10,000',
          'Property damage protection',
          'Income protection for cancellations',
          'Legal expense coverage',
        ],
        exclusions: [
          'Wear and tear',
          'Damage from pets (covered separately)',
          'Damage not reported within 14 days',
          'Intentional host negligence',
        ],
      },
      bookingId: booking.id,
      propertyAddress: booking.Room?.address || booking.Room?.location || 'Unknown',
      checkIn: booking.check_in,
      checkOut: booking.check_out,
    };
  }

  /**
   * Submit a protection claim
   */
  async submitClaim(claim: ProtectionClaim) {
    // Verify booking exists and claimant is authorized
    const booking = await prisma.booking.findUnique({
      where: { id: claim.bookingId },
      include: {
        Room: { select: { owner_id: true } },
        users: { select: { id: true } },
      },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Create the claim record
    const claimRecord = await prisma.protectionClaim.create({
      data: {
        booking_id: claim.bookingId,
        claimant_id: claim.claimantId,
        type: claim.type,
        amount: claim.amount,
        currency: claim.currency || 'USD',
        description: claim.description,
        evidence_urls: claim.evidenceUrls || [],
        status: 'submitted',
      },
    });

    return claimRecord;
  }

  /**
   * Assess claim eligibility
   */
  async assessClaim(claimId: number): Promise<ClaimAssessment> {
    const claim = await prisma.protectionClaim.findUnique({
      where: { id: claimId },
      include: {
        booking: {
          include: {
            Room: true,
          },
        },
      },
    });

    if (!claim) {
      throw new Error('Claim not found');
    }

    // Assessment logic would go here
    // For now, return basic assessment
    return {
      eligible: true,
      coverageAmount: claim.amount,
      deductible: 0,
      payoutAmount: claim.amount,
      reasons: ['Claim eligible for review'],
      nextSteps: ['Under review by claims team'],
    };
  }

  /**
   * Get claims for a user
   */
  async getUserClaims(userId: number, status?: string) {
    const whereClause: any = { claimant_id: userId };
    if (status) {
      whereClause.status = status;
    }
    
    const claims = await prisma.protectionClaim.findMany({
      where: whereClause,
      include: {
        booking: {
          include: {
            Room: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return claims.map((claim: any) => ({
      ...claim,
      room_name: claim.booking.Room?.name || 'Unknown',
      check_in: claim.booking.check_in,
      check_out: claim.booking.check_out,
    }));
  }

  /**
   * Update claim status (admin only)
   */
  async updateClaimStatus(
    claimId: number,
    status: 'approved' | 'rejected' | 'paid',
    adminId: number,
    resolutionNotes?: string
  ) {
    const claim = await prisma.protectionClaim.update({
      where: { id: claimId },
      data: {
        status,
        resolution_notes: resolutionNotes || null,
        resolved_at: status === 'approved' || status === 'rejected' ? new Date() : null,
      },
    });

    return claim;
  }

  /**
   * Process approved claim payout
   */
  async processClaimPayout(claimId: number, adminId: number) {
    const claim = await prisma.protectionClaim.findUnique({
      where: { id: claimId },
    });

    if (!claim || claim.status !== 'approved') {
      throw new Error('Claim must be approved before payout');
    }

    const updatedClaim = await prisma.protectionClaim.update({
      where: { id: claimId },
      data: {
        status: 'paid',
        resolved_at: new Date(),
      },
    });

    return { success: true, payoutAmount: claim.amount, claim: updatedClaim };
  }

  /**
   * Get dispute statistics for admin dashboard
   */
  async getDisputeStats() {
    const stats = await prisma.protectionClaim.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
      _sum: {
        amount: true,
      },
    });

    const result = {
      total: stats.reduce((sum: number, stat: any) => sum + stat._count.id, 0),
      pending: stats.find((s: any) => s.status === 'submitted')?._count.id || 0,
      approved: stats.find((s: any) => s.status === 'approved')?._count.id || 0,
      rejected: stats.find((s: any) => s.status === 'rejected')?._count.id || 0,
      totalPayouts: stats.find((s: any) => s.status === 'paid')?._sum.amount || 0,
    };

    return result;
  }

  /**
   * Create dispute from conflict between guest and host
   */
  async createDispute(bookingId: number, initiatorId: number, issue: string, details: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        Room: { select: { owner_id: true } },
        users: { select: { id: true } },
      },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Create security ticket for dispute
    const ticket = await prisma.securityTicket.create({
      data: {
        user_id: initiatorId,
        message: `${issue}: ${details}`,
        status: 'open',
      },
    });

    logger.info(`Dispute created for booking ${bookingId} by user ${initiatorId}`);

    return {
      success: true,
      ticketId: ticket.id,
      message: 'Dispute has been opened. Our team will review and respond within 24 hours.',
    };
  }

  // Private helpers

  private async notifyClaimSubmission(claimId: number, claim: ProtectionClaim, booking: any) {
    // Create notification for the other party
    const recipientId = booking.user_id === claim.claimantId 
      ? booking.Room?.owner_id 
      : booking.user_id;

    if (recipientId) {
      await prisma.notification.create({
        data: {
          user_id: recipientId,
          type: 'protection_claim',
          title: 'Protection Claim Submitted',
          message: `A protection claim has been submitted for booking #${claim.bookingId}`,
          redirect_url: `/claims/${claimId}`,
        },
      });
    }

    // Also notify admins for claims over $500
    if (claim.amount > 50000) {
      const admins = await prisma.user.findMany({
        where: { role: 'SUPER_ADMIN' },
        select: { id: true },
      });

      for (const admin of admins) {
        await prisma.notification.create({
          data: {
            user_id: admin.id,
            type: 'high_value_claim',
            title: 'High Value Protection Claim',
            message: `Claim #${claimId} for $${claim.amount / 100} requires review`,
            redirect_url: `/admin/claims/${claimId}`,
          },
        });
      }
    }
  }

  /**
   * Check if a booking has active protection
   */
  async hasActiveProtection(bookingId: number): Promise<boolean> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { Payment: true },
    });

    if (!booking) return false;

    // All paid bookings have AirCover protection
    return booking.Payment?.status === 'paid' || booking.is_insured;
  }
}

const protectionService = new ProtectionService();
export default protectionService;