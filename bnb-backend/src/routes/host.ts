import { z } from 'zod';
import { Router, Request, Response } from 'express';
import { HostService } from '../services/HostService.js';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { Role } from '../types/roles.js';
import { validateRequest, anyUuidParams, updateCoHostPermissionsSchema } from '../middleware/validate.js';

const coHostInviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  permissions: z.record(z.boolean()),
});

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/host/earnings
 * Get earnings summary for the authenticated host
 */
router.get('/earnings', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const earnings = await HostService.getEarningsSummary(hostId);
    res.json(earnings);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/payouts
 * Get payout history for the authenticated host
 */
router.get('/payouts', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const limit = parseInt(req.query.limit as string) || 20;
    const payouts = await HostService.getPayouts(hostId, limit);
    res.json(payouts);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/co-hosts
 * Get list of co-hosts for the authenticated host
 */
router.get('/co-hosts', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const coHosts = await HostService.getCoHosts(hostId);
    res.json(coHosts);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/co-hosts/invitations
 * Get pending co-host invitations
 */
router.get('/co-hosts/invitations', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const invitations = await HostService.getCoHostInvitations(hostId);
    res.json(invitations);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * POST /api/v1/host/co-hosts/invite
 * Invite a new co-host by email
 */
router.post(
  '/co-hosts/invite',
  requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]),
  validateRequest({ body: coHostInviteSchema }),
  async (req: Request, res: Response) => {
    try {
      const hostId = req.user!.id;
      const { email, permissions } = req.body;
      const invitation = await HostService.inviteCoHost(hostId, email, permissions);
      res.status(201).json(invitation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * POST /api/v1/host/co-hosts/:coHostId/permissions
 * Update co-host permissions
 */
router.post('/co-hosts/:coHostId/permissions', requireRole([Role.HOST]), validateRequest({ body: updateCoHostPermissionsSchema }), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const { coHostId } = req.params;
    const permissions = req.body;

    await HostService.updateCoHostPermissions(hostId, coHostId, permissions);
    res.json({ message: 'Permissions updated successfully' });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * DELETE /api/v1/host/co-hosts/:coHostId
 * Remove a co-host
 */
router.delete('/co-hosts/:coHostId', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const { coHostId } = req.params;

    await HostService.removeCoHost(hostId, coHostId);
    res.json({ message: 'Co-host removed successfully' });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * POST /api/v1/host/co-hosts/invitations/:invitationId/accept
 * Accept a co-host invitation (for the invited user)
 */
router.post('/co-hosts/invitations/:invitationId/accept', authenticate, async (req: Request, res: Response) => {
  try {
    const coHostId = req.user!.id;
    const { invitationId } = req.params;

    await HostService.acceptCoHostInvitation(coHostId, invitationId);
    res.json({ message: 'Invitation accepted successfully' });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/resources
 * Get host resources (guides, videos, articles)
 */
router.get('/resources', async (req: Request, res: Response) => {
  try {
    const category = req.query.category as string | undefined;
    const resources = await HostService.getHostResources(category);
    res.json(resources);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/properties
 * Get all properties for the authenticated host
 */
router.get('/properties', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const properties = await HostService.getHostProperties(hostId);
    res.json(properties);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/properties/:id/smart-pricing
 * Get AI smart pricing suggestion for a property
 */
router.get('/properties/:id/smart-pricing', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const propertyId = req.params.id;
    const suggestion = await HostService.getSmartPricingSuggestion(hostId, propertyId);
    res.json({ success: true, data: suggestion });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

/**
 * GET /api/v1/host/properties/:id/optimization-tips
 * Get AI-powered optimization tips for a host's listing
 */
router.get('/properties/:id/optimization-tips', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const propertyId = req.params.id;
    const tips = await HostService.getOptimizationTips(hostId, propertyId);
    res.json({ success: true, data: tips });
  } catch (error: unknown) {
    const err = error as Error;
    const status = err.message.includes('Unauthorized') ? 403 : err.message.includes('not found') ? 404 : 500;
    res.status(status).json({ success: false, error: err.message || 'Internal Server Error', code: 'HOST_ERROR' });
  }
});

export default router;
