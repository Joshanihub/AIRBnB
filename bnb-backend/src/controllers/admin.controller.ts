import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import adminService from '../services/admin.service.js';
import logger from '../utils/logger.js';

/**
 * Middleware to verify admin access
 */
export async function verifyAdmin(req: AuthRequest, res: Response): Promise<boolean> {
  if (!req.user?.id || req.user.role !== 'SUPER_ADMIN') {
    res.status(403).json({ error: 'Admin access required' });
    return false;
  }
  return true;
}

/**
 * GET /api/v1/admin/stats
 * Get platform statistics
 */
export async function getPlatformStats(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const stats = await adminService.getPlatformStats();

    res.status(200).json(stats);
  } catch (error) {
    logger.error(`Error in getPlatformStats: ${error}`);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

/**
 * GET /api/v1/admin/users
 * Get all users
 */
export async function getAllUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { limit = '50', offset = '0' } = req.query;

    const users = await adminService.getAllUsers(
      Math.min(parseInt(limit as string) || 50, 200),
      parseInt(offset as string) || 0
    );

    res.status(200).json(users);
  } catch (error) {
    logger.error(`Error in getAllUsers: ${error}`);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
}

/**
 * GET /api/v1/admin/bookings
 * Get all bookings
 */
export async function getAllBookings(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { limit = '50', offset = '0', status } = req.query;

    const bookings = await adminService.getAllBookings(
      Math.min(parseInt(limit as string) || 50, 200),
      parseInt(offset as string) || 0,
      status as string
    );

    res.status(200).json(bookings);
  } catch (error) {
    logger.error(`Error in getAllBookings: ${error}`);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
}

/**
 * GET /api/v1/admin/payments
 * Get all payments
 */
export async function getAllPayments(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { limit = '50', offset = '0', status } = req.query;

    const payments = await adminService.getAllPayments(
      Math.min(parseInt(limit as string) || 50, 200),
      parseInt(offset as string) || 0,
      status as string
    );

    res.status(200).json(payments);
  } catch (error) {
    logger.error(`Error in getAllPayments: ${error}`);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
}

/**
 * GET /api/v1/admin/rooms
 * Get all rooms
 */
export async function getAllRooms(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { limit = '50', offset = '0', published } = req.query;
    const publishedFilter = published ? published === 'true' : undefined;

    const rooms = await adminService.getAllRooms(
      Math.min(parseInt(limit as string) || 50, 200),
      parseInt(offset as string) || 0,
      publishedFilter
    );

    res.status(200).json(rooms);
  } catch (error) {
    logger.error(`Error in getAllRooms: ${error}`);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
}

/**
 * POST /api/v1/admin/users/:userId/deactivate
 * Deactivate user
 */
export async function deactivateUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    await adminService.deactivateUser(parseInt(userId));

    logger.info(`User deactivated by admin ${req.user?.id}`);
    res.status(200).json({ message: 'User deactivated successfully' });
  } catch (error) {
    logger.error(`Error in deactivateUser: ${error}`);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
}

/**
 * POST /api/v1/admin/users/:userId/activate
 * Activate user
 */
export async function activateUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    await adminService.activateUser(parseInt(userId));

    logger.info(`User activated by admin ${req.user?.id}`);
    res.status(200).json({ message: 'User activated successfully' });
  } catch (error) {
    logger.error(`Error in activateUser: ${error}`);
    res.status(500).json({ error: 'Failed to activate user' });
  }
}

/**
 * POST /api/v1/admin/rooms/:roomId/ban
 * Ban room
 */
export async function banRoom(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { roomId } = req.params;
    const { reason } = req.body;

    if (!roomId || isNaN(parseInt(roomId))) {
      res.status(400).json({ error: 'Invalid room ID' });
      return;
    }

    await adminService.banRoom(parseInt(roomId), reason || 'No reason provided');

    logger.info(`Room banned by admin ${req.user?.id}`);
    res.status(200).json({ message: 'Room banned successfully' });
  } catch (error) {
    logger.error(`Error in banRoom: ${error}`);
    res.status(500).json({ error: 'Failed to ban room' });
  }
}

/**
 * POST /api/v1/admin/rooms/:roomId/unban
 * Unban room
 */
export async function unbanRoom(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { roomId } = req.params;

    if (!roomId || isNaN(parseInt(roomId))) {
      res.status(400).json({ error: 'Invalid room ID' });
      return;
    }

    await adminService.unbanRoom(parseInt(roomId));

    logger.info(`Room unbanned by admin ${req.user?.id}`);
    res.status(200).json({ message: 'Room unbanned successfully' });
  } catch (error) {
    logger.error(`Error in unbanRoom: ${error}`);
    res.status(500).json({ error: 'Failed to unban room' });
  }
}

/**
 * POST /api/v1/admin/reviews/:reviewId/hide
 * Hide review
 */
export async function hideReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { reviewId } = req.params;
    const { reason } = req.body;

    if (!reviewId || isNaN(parseInt(reviewId))) {
      res.status(400).json({ error: 'Invalid review ID' });
      return;
    }

    await adminService.hideReview(parseInt(reviewId), reason || 'No reason provided');

    logger.info(`Review hidden by admin ${req.user?.id}`);
    res.status(200).json({ message: 'Review hidden successfully' });
  } catch (error) {
    logger.error(`Error in hideReview: ${error}`);
    res.status(500).json({ error: 'Failed to hide review' });
  }
}

/**
 * POST /api/v1/admin/reviews/:reviewId/unhide
 * Unhide review
 */
export async function unhideReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const { reviewId } = req.params;

    if (!reviewId || isNaN(parseInt(reviewId))) {
      res.status(400).json({ error: 'Invalid review ID' });
      return;
    }

    await adminService.unhideReview(parseInt(reviewId));

    logger.info(`Review unhidden by admin ${req.user?.id}`);
    res.status(200).json({ message: 'Review unhidden successfully' });
  } catch (error) {
    logger.error(`Error in unhideReview: ${error}`);
    res.status(500).json({ error: 'Failed to unhide review' });
  }
}

/**
 * GET /api/v1/admin/analytics/payments
 * Get payment analytics
 */
export async function getPaymentAnalytics(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const analytics = await adminService.getPaymentAnalytics();

    res.status(200).json(analytics);
  } catch (error) {
    logger.error(`Error in getPaymentAnalytics: ${error}`);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

/**
 * GET /api/v1/admin/analytics/bookings
 * Get booking analytics
 */
export async function getBookingAnalytics(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!(await verifyAdmin(req, res))) return;

    const analytics = await adminService.getBookingAnalytics();

    res.status(200).json(analytics);
  } catch (error) {
    logger.error(`Error in getBookingAnalytics: ${error}`);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}
