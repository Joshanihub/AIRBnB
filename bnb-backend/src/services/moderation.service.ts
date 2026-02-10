import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export class ModerationService {
  private readonly INAPPROPRIATE_CATEGORIES = [
    'violence',
    'adult_content',
    'hate_speech',
    'illegal_activities',
    'spam',
    'copyright_violation'
  ];

  /**
   * Analyze image content for inappropriate material
   * Mock implementation - in production would use AI services like AWS Rekognition
   */
  async analyzeImage(imageBuffer: Buffer): Promise<{
    confidence: number;
    categories: string[];
    hasInappropriateContent: boolean;
    approved: boolean;
    requiresManualReview: boolean;
  }> {
    // Mock AI analysis - replace with actual AI service integration
    const mockAnalysis = {
      confidence: 0.95,
      categories: [] as string[],
      hasInappropriateContent: Math.random() > 0.8, // 20% chance of flagging
      approved: true,
      requiresManualReview: false
    };

    if (mockAnalysis.hasInappropriateContent) {
      mockAnalysis.categories.push(this.INAPPROPRIATE_CATEGORIES[Math.floor(Math.random() * this.INAPPROPRIATE_CATEGORIES.length)]);
      mockAnalysis.approved = false;
      mockAnalysis.requiresManualReview = true;
    }

    return mockAnalysis;
  }

  /**
   * Process uploaded image through moderation pipeline
   */
  async processUploadedImage(mediaId: number, uploadedBy: number): Promise<void> {
    try {
      // Get the media record
      const media = await prisma.media.findUnique({
        where: { id: mediaId }
      });

      if (!media) {
        throw new Error('Media not found');
      }

      // Simulate image analysis (in production would download and analyze actual image)
      const moderationResult = await this.analyzeImage(Buffer.from('mock-image-data'));

      // Update media with moderation results
      const status = moderationResult.requiresManualReview ? 'flagged' : 
                   moderationResult.approved ? 'approved' : 'rejected';

      await prisma.media.update({
        where: { id: mediaId },
        data: {
          moderation_status: status,
          moderation_note: moderationResult.hasInappropriateContent 
            ? `Detected: ${moderationResult.categories.join(', ')}`
            : 'Content approved automatically',
          moderated_at: new Date()
        }
      });

      logger.info(`Processed image moderation for media ${mediaId}: ${status}`);
    } catch (error) {
      logger.error('Failed to process uploaded image:', error);
      throw error;
    }
  }

  /**
   * Get pending moderation items
   */
  async getPendingModeration(): Promise<any[]> {
    try {
      const pendingItems = await prisma.media.findMany({
        where: {
          moderation_status: 'pending'
        },
        include: {
          moderatedByAdminUser: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      return pendingItems;
    } catch (error) {
      logger.error('Failed to get pending moderation items:', error);
      throw error;
    }
  }

  /**
   * Get flagged items requiring manual review
   */
  async getFlaggedItems(): Promise<any[]> {
    try {
      const flaggedItems = await prisma.media.findMany({
        where: {
          moderation_status: 'flagged'
        },
        include: {
          moderatedByAdminUser: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      return flaggedItems;
    } catch (error) {
      logger.error('Failed to get flagged items:', error);
      throw error;
    }
  }

  /**
   * Approve media item
   */
  async approveMedia(mediaId: number, adminId: number, note?: string): Promise<void> {
    try {
      await prisma.media.update({
        where: { id: mediaId },
        data: {
          moderation_status: 'approved',
          moderation_note: note || 'Approved by admin',
          moderated_by_admin: adminId,
          moderated_at: new Date()
        }
      });

      logger.info(`Media ${mediaId} approved by admin ${adminId}`);
    } catch (error) {
      logger.error('Failed to approve media:', error);
      throw error;
    }
  }

  /**
   * Reject media item
   */
  async rejectMedia(mediaId: number, adminId: number, reason: string): Promise<void> {
    try {
      await prisma.media.update({
        where: { id: mediaId },
        data: {
          moderation_status: 'rejected',
          moderation_note: reason,
          moderated_by_admin: adminId,
          moderated_at: new Date()
        }
      });

      logger.info(`Media ${mediaId} rejected by admin ${adminId}: ${reason}`);
    } catch (error) {
      logger.error('Failed to reject media:', error);
      throw error;
    }
  }

  /**
   * Get moderation statistics
   */
  async getModerationStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    flagged: number;
  }> {
    try {
      const [total, pending, approved, rejected, flagged] = await Promise.all([
        prisma.media.count(),
        prisma.media.count({ where: { moderation_status: 'pending' } }),
        prisma.media.count({ where: { moderation_status: 'approved' } }),
        prisma.media.count({ where: { moderation_status: 'rejected' } }),
        prisma.media.count({ where: { moderation_status: 'flagged' } })
      ]);

      return {
        total,
        pending,
        approved,
        rejected,
        flagged
      };
    } catch (error) {
      logger.error('Failed to get moderation stats:', error);
      throw error;
    }
  }

  /**
   * Bulk process multiple media items
   */
  async bulkModerate(mediaIds: number[], action: 'approve' | 'reject', adminId: number, note?: string): Promise<void> {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      const moderationNote = note || `Bulk ${action}d by admin`;

      await prisma.media.updateMany({
        where: {
          id: { in: mediaIds }
        },
        data: {
          moderation_status: status,
          moderation_note: moderationNote,
          moderated_by_admin: adminId,
          moderated_at: new Date()
        }
      });

      logger.info(`Bulk ${action}d ${mediaIds.length} media items by admin ${adminId}`);
    } catch (error) {
      logger.error('Failed to bulk moderate:', error);
      throw error;
    }
  }
}
