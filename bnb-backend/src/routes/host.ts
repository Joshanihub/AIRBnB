import { Router, Request, Response } from 'express';
import { HostService } from '../services/HostService';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { Role } from '../types/supabase';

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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/v1/host/co-hosts/invite
 * Invite a new co-host by email
 */
router.post('/co-hosts/invite', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const { email, permissions } = req.body;

    if (!email || !permissions) {
      return res.status(400).json({ error: 'Email and permissions are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const invitation = await HostService.inviteCoHost(hostId, email, permissions);
    res.status(201).json(invitation);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/v1/host/co-hosts/:coHostId/permissions
 * Update co-host permissions
 */
router.post('/co-hosts/:coHostId/permissions', requireRole([Role.HOST, Role.ADMIN, Role.SUPER_ADMIN]), async (req: Request, res: Response) => {
  try {
    const hostId = req.user!.id;
    const { coHostId } = req.params;
    const permissions = req.body;

    await HostService.updateCoHostPermissions(hostId, coHostId, permissions);
    res.json({ message: 'Permissions updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
