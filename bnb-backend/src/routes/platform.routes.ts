/**
 * Platform Routes - Consolidated routes for new platform services
 * Smart Pricing, Protection, Emergency, Anti-Discrimination, GDPR, Achievements
 */

import { Router, Request, Response } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/rbac.middleware.js';
import smartPricingService from '../services/smart-pricing.service.js';
import protectionService from '../services/protection.service.js';
import emergencyService from '../services/emergency.service.js';
import antiDiscriminationService from '../services/anti-discrimination.service.js';
import gdprService from '../services/gdpr.service.js';
import achievementsService from '../services/achievements.service.js';

const router = Router();

// ==================== SMART PRICING ROUTES ====================

/**
 * GET /api/v1/pricing/suggest/:roomId
 * Get pricing suggestion for a room
 */
router.get('/pricing/suggest/:roomId', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({ message: 'Check-in and check-out dates required' });
    }

    const suggestion = await smartPricingService.getPricingSuggestion(
      parseInt(roomId),
      new Date(checkIn as string),
      new Date(checkOut as string),
      (req as any).user?.id
    );

    res.json(suggestion);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/pricing/market
 * Get market data for a location
 */
router.get('/pricing/market', authenticate, async (req: Request, res: Response) => {
  try {
    const { location, checkIn, checkOut } = req.query;

    if (!location || !checkIn || !checkOut) {
      return res.status(400).json({ message: 'Location and dates required' });
    }

    const marketData = await smartPricingService.getMarketData(
      location as string,
      new Date(checkIn as string),
      new Date(checkOut as string)
    );

    res.json(marketData);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/pricing/override
 * Set price override for a room
 */
router.post('/pricing/override', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId, price, reason } = req.body;
    const userId = (req as any).user.id;

    const result = await smartPricingService.setPriceOverride(roomId, userId, price, reason);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/pricing/toggle-smart
 * Enable/disable smart pricing for a room
 */
router.post('/pricing/toggle-smart', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId, enabled } = req.body;
    const userId = (req as any).user.id;

    const result = await smartPricingService.toggleSmartPricing(roomId, userId, enabled);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== PROTECTION ROUTES ====================

/**
 * GET /api/v1/protection/coverage/:bookingId
 * Get protection coverage details for a booking
 */
router.get('/protection/coverage/:bookingId', authenticate, async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const coverage = await protectionService.getCoverageDetails(parseInt(bookingId));
    res.json(coverage);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/protection/claims
 * Submit a protection claim
 */
router.post('/protection/claims', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { bookingId, type, amount, currency, description, evidenceUrls } = req.body;

    const result = await protectionService.submitClaim({
      bookingId,
      claimantId: userId,
      type,
      amount,
      currency: currency || 'USD',
      description,
      evidenceUrls: evidenceUrls || [],
      status: 'submitted',
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/protection/claims
 * Get user's protection claims
 */
router.get('/protection/claims', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { status } = req.query;

    const claims = await protectionService.getUserClaims(userId, status as string);
    res.json(claims);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/protection/disputes
 * Create a dispute
 */
router.post('/protection/disputes', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { bookingId, issue, details } = req.body;

    const result = await protectionService.createDispute(bookingId, userId, issue, details);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== EMERGENCY ROUTES ====================

/**
 * POST /api/v1/emergency/report
 * Submit an emergency report
 */
router.post('/emergency/report', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { type, urgency, location, coordinates, description, bookingId } = req.body;

    const result = await emergencyService.submitEmergencyReport({
      userId,
      type,
      urgency,
      location,
      coordinates,
      description,
      bookingId,
      status: 'open',
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/emergency/contacts
 * Get user's emergency contacts
 */
router.get('/emergency/contacts', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const contacts = await emergencyService.getEmergencyContacts(userId);
    res.json(contacts);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/emergency/contacts
 * Add emergency contact
 */
router.post('/emergency/contacts', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { name, phone, relationship, isPrimary } = req.body;

    const contact = await emergencyService.addEmergencyContact({
      userId,
      name,
      phone,
      relationship,
      isPrimary: isPrimary || false,
    });

    res.json(contact);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * DELETE /api/v1/emergency/contacts/:contactId
 * Delete emergency contact
 */
router.delete('/emergency/contacts/:contactId', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { contactId } = req.params;

    await emergencyService.deleteEmergencyContact(parseInt(contactId), userId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/emergency/share-location
 * Share location with emergency contacts
 */
router.post('/emergency/share-location', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { lat, lng, duration } = req.body;

    const result = await emergencyService.shareLocation(userId, { lat, lng }, duration);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/emergency/helpline
 * Get emergency helpline information
 */
router.get('/emergency/helpline', async (req: Request, res: Response) => {
  try {
    const info = await emergencyService.getHelplineInfo();
    res.json(info);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/emergency/alerts
 * Get active safety alerts
 */
router.get('/emergency/alerts', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { location } = req.query;
    const alerts = await emergencyService.getActiveAlerts(location as string);
    res.json(alerts);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== ANTI-DISCRIMINATION ROUTES ====================

/**
 * GET /api/v1/anti-discrimination/policy
 * Get anti-discrimination policy content
 */
router.get('/anti-discrimination/policy', async (req: Request, res: Response) => {
  try {
    const policy = antiDiscriminationService.getPolicyContent();
    res.json(policy);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/anti-discrimination/analysis/:hostId
 * Get denial pattern analysis for a host (admin only)
 */
router.get('/anti-discrimination/analysis/:hostId', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { hostId } = req.params;
    const analysis = await antiDiscriminationService.analyzeHostDenialPatterns(parseInt(hostId));
    res.json(analysis);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/anti-discrimination/warning
 * Issue discrimination warning (admin only)
 */
router.post('/anti-discrimination/warning', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).user.id;
    const { hostId, reason } = req.body;

    const result = await antiDiscriminationService.issueWarning(hostId, reason, adminId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/anti-discrimination/report
 * Submit discrimination report
 */
router.post('/anti-discrimination/report', authenticate, async (req: Request, res: Response) => {
  try {
    const reporterId = (req as any).user.id;
    const { reportedUserId, bookingId, type, description, evidence } = req.body;

    const result = await antiDiscriminationService.submitDiscriminationReport({
      reporterId,
      reportedUserId,
      bookingId,
      type,
      description,
      evidence,
      status: 'pending',
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/anti-discrimination/recourse/:bookingId
 * Get guest recourse options after denial
 */
router.get('/anti-discrimination/recourse/:bookingId', authenticate, async (req: Request, res: Response) => {
  try {
    const guestId = (req as any).user.id;
    const { bookingId } = req.params;

    const recourse = await antiDiscriminationService.getGuestRecourse(parseInt(bookingId), guestId);
    res.json(recourse);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/anti-discrimination/instant-book-incentives/:hostId
 * Get instant book incentives for host
 */
router.get('/anti-discrimination/instant-book-incentives/:hostId', authenticate, async (req: Request, res: Response) => {
  try {
    const { hostId } = req.params;
    const incentives = await antiDiscriminationService.getInstantBookIncentives(parseInt(hostId));
    res.json(incentives);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== GDPR ROUTES ====================

/**
 * POST /api/v1/gdpr/consent
 * Record user consent
 */
router.post('/gdpr/consent', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { consentType, granted } = req.body;

    const result = await gdprService.recordConsent({
      userId,
      consentType,
      granted,
      grantedAt: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/gdpr/consent/revoke
 * Revoke user consent
 */
router.post('/gdpr/consent/revoke', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { consentType } = req.body;

    const result = await gdprService.revokeConsent(userId, consentType);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/gdpr/consents
 * Get user's consent history
 */
router.get('/gdpr/consents', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const consents = await gdprService.getConsentHistory(userId);
    res.json(consents);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/gdpr/export
 * Request data export
 */
router.post('/gdpr/export', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const result = await gdprService.requestDataExport(userId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/gdpr/export/status
 * Get export status
 */
router.get('/gdpr/export/status', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const status = await gdprService.getExportStatus(userId);
    res.json(status);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/gdpr/delete
 * Request account deletion
 */
router.post('/gdpr/delete', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { reason } = req.body;

    const result = await gdprService.requestAccountDeletion(userId, reason);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * POST /api/v1/gdpr/delete/confirm
 * Confirm account deletion
 */
router.post('/gdpr/delete/confirm', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { token } = req.body;

    const result = await gdprService.confirmDeletion(userId, token);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * POST /api/v1/gdpr/delete/cancel
 * Cancel deletion request
 */
router.post('/gdpr/delete/cancel', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const result = await gdprService.cancelDeletionRequest(userId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/gdpr/privacy-policy
 * Get privacy policy
 */
router.get('/gdpr/privacy-policy', async (req: Request, res: Response) => {
  try {
    const policy = gdprService.getPrivacyPolicy();
    res.json(policy);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/gdpr/terms
 * Get terms of service
 */
router.get('/gdpr/terms', async (req: Request, res: Response) => {
  try {
    const terms = gdprService.getTermsOfService();
    res.json(terms);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== ACHIEVEMENTS ROUTES ====================

/**
 * GET /api/v1/achievements
 * Get all achievements
 */
router.get('/achievements', async (req: Request, res: Response) => {
  try {
    const achievements = await achievementsService.getAllAchievements();
    res.json(achievements);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/achievements/me
 * Get user's achievements
 */
router.get('/achievements/me', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const achievements = await achievementsService.getUserAchievements(userId);
    res.json(achievements);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/achievements/progress
 * Get user's achievement progress
 */
router.get('/achievements/progress', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const progress = await achievementsService.getAchievementProgress(userId);
    res.json(progress);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/achievements/check
 * Check and award achievements
 */
router.post('/achievements/check', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const earned = await achievementsService.checkAndAwardAchievements(userId);
    res.json({ earned });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/achievements/leaderboard
 * Get host leaderboard
 */
router.get('/achievements/leaderboard', async (req: Request, res: Response) => {
  try {
    const { category, limit } = req.query;
    const leaderboard = await achievementsService.getLeaderboard(
      (category as 'bookings' | 'reviews' | 'rating') || 'bookings',
      parseInt(limit as string) || 10
    );
    res.json(leaderboard);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/achievements/host/:hostId
 * Get host profile with achievements
 */
router.get('/achievements/host/:hostId', async (req: Request, res: Response) => {
  try {
    const { hostId } = req.params;
    const profile = await achievementsService.getHostProfileWithAchievements(parseInt(hostId));
    res.json(profile);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/achievements/initialize
 * Initialize achievements (admin only)
 */
router.post('/achievements/initialize', authenticate, requireRole(['SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    await achievementsService.initializeAchievements();
    res.json({ success: true, message: 'Achievements initialized' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== ADMIN ROUTES ====================

/**
 * GET /api/v1/admin/emergencies
 * Get active emergencies (admin only)
 */
router.get('/admin/emergencies', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const emergencies = await emergencyService.getActiveEmergencies();
    res.json(emergencies);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/emergencies/:reportId/assign
 * Assign emergency to responder
 */
router.post('/admin/emergencies/:reportId/assign', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { reportId } = req.params;
    const responderId = (req as any).user.id;

    await emergencyService.assignEmergency(parseInt(reportId), responderId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/emergencies/:reportId/resolve
 * Resolve emergency
 */
router.post('/admin/emergencies/:reportId/resolve', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { reportId } = req.params;
    const { notes } = req.body;
    const resolverId = (req as any).user.id;

    await emergencyService.resolveEmergency(parseInt(reportId), notes, resolverId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/admin/emergency-stats
 * Get emergency statistics
 */
router.get('/admin/emergency-stats', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const stats = await emergencyService.getEmergencyStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/safety-alerts
 * Create safety alert
 */
router.post('/admin/safety-alerts', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const createdBy = (req as any).user.id;
    const { type, location, description, affectedRadius, expiresAt } = req.body;

    const alert = await emergencyService.createSafetyAlert({
      type,
      location,
      description,
      affectedRadius,
      expiresAt: new Date(expiresAt),
      createdBy,
    });

    res.json(alert);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/admin/discrimination-reports
 * Get discrimination reports
 */
router.get('/admin/discrimination-reports', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const reports = await antiDiscriminationService.getDiscriminationReports(status as string);
    res.json(reports);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/discrimination-reports/:reportId/resolve
 * Resolve discrimination report
 */
router.post('/admin/discrimination-reports/:reportId/resolve', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).user.id;
    const { reportId } = req.params;
    const { status, notes } = req.body;

    await antiDiscriminationService.resolveReport(parseInt(reportId), status, adminId, notes);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/v1/admin/protection-stats
 * Get protection claim statistics
 */
router.get('/admin/protection-stats', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const stats = await protectionService.getDisputeStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/protection-claims/:claimId/update
 * Update claim status
 */
router.post('/admin/protection-claims/:claimId/update', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).user.id;
    const { claimId } = req.params;
    const { status, resolutionNotes } = req.body;

    const result = await protectionService.updateClaimStatus(parseInt(claimId), status, adminId, resolutionNotes);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/protection-claims/:claimId/payout
 * Process claim payout
 */
router.post('/admin/protection-claims/:claimId/payout', authenticate, requireRole(['SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).user.id;
    const { claimId } = req.params;

    const result = await protectionService.processClaimPayout(parseInt(claimId), adminId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/v1/admin/pricing/apply-automatic
 * Apply automatic pricing to all eligible rooms
 */
router.post('/admin/pricing/apply-automatic', authenticate, requireRole(['SUPER_ADMIN']), async (req: Request, res: Response) => {
  try {
    const results = await smartPricingService.applyAutomaticPricing();
    res.json({ applied: results.length, results });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;