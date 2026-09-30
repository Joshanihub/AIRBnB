/**
 * Super Admin Controller
 * Handles HTTP requests for super admin endpoints
 */

import { Request, Response } from 'express';
import {
  getPlatformOverview,
  getAllUsers,
  getAllHosts,
  getAllBookings,
  getAllPayments,
  getAuditLogs,
  getSystemHealth,
  getSystemSettings,
  getAllProperties,
  updateSystemSettings,
  approveHost,
  suspendHost,
  deactivateUser,
  reactivateUser,
  banUser,
  cancelBooking,
  refundBooking,
  updateUser,
  updateBookingStatus,
} from '../services/super-admin.service.js';
import { logSuperAdminAction } from '../middleware/super-admin.middleware.js';
import logger from '../utils/logger.js';

/**
 * GET /api/v1/super-admin/overview
 * Get platform statistics and overview
 */
export async function handleGetOverview(req: Request, res: Response) {
  try {
    const overview = await getPlatformOverview();
    return res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting overview:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch platform overview',
    });
  }
}

/**
 * GET /api/v1/super-admin/users
 * Get all users with pagination
 */
export async function handleGetUsers(req: Request, res: Response) {
  try {
    const page = req.query.page ? parseInt(String(req.query.page)) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit)) : 20;
    const search = req.query.search ? String(req.query.search) : undefined;
    const filter = req.query.filter ? String(req.query.filter) : 'all';

    const result = await getAllUsers({ page, limit, search, filter });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting users:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch users',
    });
  }
}

/**
 * GET /api/v1/super-admin/hosts
 * Get all hosts with approval status
 */
export async function handleGetHosts(req: Request, res: Response) {
  try {
    const page = req.query.page ? parseInt(String(req.query.page)) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit)) : 20;
    const search = req.query.search ? String(req.query.search) : undefined;
    const filter = req.query.filter ? String(req.query.filter) : 'all';

    const result = await getAllHosts({ page, limit, search, filter });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting hosts:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch hosts',
    });
  }
}

/**
 * GET /api/v1/super-admin/bookings
 * Get all bookings
 */
export async function handleGetBookings(req: Request, res: Response) {
  try {
    const page = req.query.page ? parseInt(String(req.query.page)) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit)) : 20;
    const filter = req.query.filter ? String(req.query.filter) : 'all';

    const result = await getAllBookings({ page, limit, filter });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting bookings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings',
    });
  }
}

/**
 * GET /api/v1/super-admin/payments
 * Get all payments
 */
export async function handleGetPayments(req: Request, res: Response) {
  try {
    const page = req.query.page ? parseInt(String(req.query.page)) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit)) : 20;
    const filter = req.query.filter ? String(req.query.filter) : 'all';

    const result = await getAllPayments({ page, limit, filter });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting payments:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch payments',
    });
  }
}

/**
 * GET /api/v1/super-admin/audit-logs
 * Get audit logs
 */
export async function handleGetAuditLogs(req: Request, res: Response) {
  try {
    const page = req.query.page ? parseInt(String(req.query.page)) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit)) : 50;
    const filter = req.query.filter ? String(req.query.filter) : 'all';

    const result = await getAuditLogs({ page, limit, filter });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting audit logs:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch audit logs',
    });
  }
}

/**
 * GET /api/v1/super-admin/health
 * Get system health status
 */
export async function handleGetHealth(req: Request, res: Response) {
  try {
    const health = await getSystemHealth();

    return res.status(200).json({
      success: true,
      data: health,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting health:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch system health',
    });
  }
}

/**
 * GET /api/v1/super-admin/system-settings
 * Get persisted platform system settings
 */
export async function handleGetSystemSettings(req: Request, res: Response) {
  try {
    const settings = await getSystemSettings();

    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting system settings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch system settings',
    });
  }
}

/**
 * PUT /api/v1/super-admin/system-settings
 * Persist platform system settings
 */
export async function handleUpdateSystemSettings(req: Request, res: Response) {
  try {
    const adminId = req.user?.id;
    if (!adminId) return res.status(400).json({ error: 'Invalid request' });

    const result = await updateSystemSettings(req.body, String(adminId));

    await logSuperAdminAction(String(adminId), 'SYSTEM_SETTINGS_UPDATED', 'platform_settings', 'platform', {
      keys: Object.keys(req.body),
      persisted: result.persisted,
    });

    return res.status(200).json({
      success: true,
      data: result.settings,
      persisted: result.persisted,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error updating system settings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update system settings',
    });
  }
}

/**
 * GET /api/v1/super-admin/properties
 * Get all properties/rooms
 */
export async function handleGetProperties(req: Request, res: Response) {
  try {
    const page = req.query.page ? parseInt(String(req.query.page)) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit)) : 20;
    const search = req.query.search ? String(req.query.search) : undefined;
    const filter = req.query.filter ? String(req.query.filter) : 'all';

    const result = await getAllProperties({ page, limit, search, filter });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error getting properties:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch properties',
    });
  }
}

/**
 * POST /api/v1/super-admin/hosts/:hostId/approve
 * Approve a host
 */
export async function handleApproveHost(req: Request, res: Response) {
  try {
    const { hostId } = req.params;
    const adminId = req.user?.id;

    if (!hostId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const result = await approveHost(hostId, String(adminId));

    return res.status(200).json({
      success: true,
      message: 'Host approved successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error approving host:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to approve host',
    });
  }
}

/**
 * POST /api/v1/super-admin/hosts/:hostId/suspend
 * Suspend/reject a host
 */
export async function handleSuspendHost(req: Request, res: Response) {
  try {
    const { hostId } = req.params;
    const { reason } = req.body;
    const adminId = req.user?.id;

    if (!hostId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const result = await suspendHost(hostId, reason || 'No reason provided', String(adminId));

    return res.status(200).json({
      success: true,
      message: 'Host suspended successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error suspending host:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to suspend host',
    });
  }
}

/**
 * POST /api/v1/super-admin/users/:userId/deactivate
 * Deactivate a user account
 */
export async function handleDeactivateUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    const adminId = req.user?.id;

    if (!userId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const result = await deactivateUser(userId, reason || 'No reason provided', String(adminId));

    return res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error deactivating user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to deactivate user',
    });
  }
}

/**
 * POST /api/v1/super-admin/users/:userId/reactivate
 * Reactivate a user account
 */
export async function handleReactivateUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const adminId = req.user?.id;

    if (!userId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const result = await reactivateUser(userId, String(adminId));

    return res.status(200).json({
      success: true,
      message: 'User reactivated successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error reactivating user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to reactivate user',
    });
  }
}

/**
 * POST /api/v1/super-admin/users/:userId/ban
 * Ban a user (permanent)
 */
export async function handleBanUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    const adminId = req.user?.id;

    if (!userId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const result = await banUser(userId, reason || 'No reason provided', String(adminId));

    return res.status(200).json({
      success: true,
      message: 'User banned successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error banning user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to ban user',
    });
  }
}

/**
 * POST /api/v1/super-admin/bookings/:bookingId/cancel
 * Cancel a booking
 */
export async function handleCancelBooking(req: Request, res: Response) {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    const adminId = req.user?.id;

    if (!bookingId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const result = await cancelBooking(bookingId, reason || 'Cancelled by admin', String(adminId));

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error cancelling booking:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to cancel booking',
    });
  }
}

/**
 * POST /api/v1/super-admin/bookings/:bookingId/refund
 * Process a refund for a booking
 */
export async function handleRefundBooking(req: Request, res: Response) {
  try {
    const { bookingId } = req.params;
    const { amount, reason } = req.body;
    const adminId = req.user?.id;

    if (!bookingId || !amount || !adminId) {
      return res.status(400).json({
        error: 'Invalid request: bookingId, amount, and reason required',
      });
    }

    const result = await refundBooking(bookingId, amount, reason || 'Admin initiated refund', String(adminId));

    return res.status(200).json({
      success: true,
      message: `Refund of $${amount} processed successfully`,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error issuing refund:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process refund',
    });
  }
}

/**
 * PATCH /api/v1/super-admin/users/:userId
 * Update user information
 */
export async function handleUpdateUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const updates = req.body;
    const adminId = req.user?.id;

    if (!userId || !adminId) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    // Whitelist allowed updates
    const allowedUpdates = ['name', 'email', 'phone', 'role'];
    const filteredUpdates = Object.keys(updates)
      .filter((key) => allowedUpdates.includes(key))
      .reduce((obj: any, key) => {
        obj[key] = updates[key];
        return obj;
      }, {});

    if (Object.keys(filteredUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const result = await updateUser(userId, filteredUpdates, String(adminId));

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error updating user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update user',
    });
  }
}

/**
 * PATCH /api/v1/super-admin/bookings/:bookingId/status
 * Update booking status
 */
export async function handleUpdateBookingStatus(req: Request, res: Response) {
  try {
    const { bookingId } = req.params;
    const { status, reason } = req.body;
    const adminId = req.user?.id;

    if (!bookingId || !status || !adminId) {
      return res.status(400).json({
        error: 'Invalid request: bookingId and status required',
      });
    }

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'refunded'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed: ${validStatuses.join(', ')}`,
      });
    }

    const result = await updateBookingStatus(bookingId, status, reason || 'Updated by admin', String(adminId));

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: result,
    });
  } catch (error) {
    logger.error('[SUPER_ADMIN_CONTROLLER] Error updating booking status:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update booking status',
    });
  }
}
