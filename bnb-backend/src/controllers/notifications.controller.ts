import { Response } from 'express';
import notificationsService from '../services/notifications.service.js';
import logger from '../utils/logger.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

/**
 * Get user notifications
 */
export async function getNotifications(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await notificationsService.getUserNotifications(
      userId,
      limit,
      offset
    );

    res.status(200).json({
      success: true,
      notifications: result.notifications,
      total: result.total,
      limit,
      offset,
    });
  } catch (error: any) {
    logger.error('Error in getNotifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
}

/**
 * Get unread notification count
 */
export async function getUnreadCount(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const count = await notificationsService.getUnreadCount(userId);

    res.status(200).json({
      success: true,
      unread_count: count,
    });
  } catch (error: any) {
    logger.error('Error in getUnreadCount:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
}

/**
 * Mark notification as read
 */
export async function markAsRead(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const { notificationId } = req.params;

    if (!notificationId) {
      res.status(400).json({ error: 'notificationId is required' });
      return;
    }

    await notificationsService.markAsRead(parseInt(notificationId));

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error: any) {
    logger.error('Error in markAsRead:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
}

/**
 * Mark all notifications as read
 */
export async function markAllAsRead(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    await notificationsService.markAllAsRead(userId);

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error: any) {
    logger.error('Error in markAllAsRead:', error);
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
}

/**
 * Delete a notification
 */
export async function deleteNotification(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const { notificationId } = req.params;

    if (!notificationId) {
      res.status(400).json({ error: 'notificationId is required' });
      return;
    }

    await notificationsService.deleteNotification(parseInt(notificationId));

    res.status(200).json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error: any) {
    logger.error('Error in deleteNotification:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
}
