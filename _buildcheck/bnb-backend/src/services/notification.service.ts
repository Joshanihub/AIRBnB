/**
 * Notification Service
 * Handles in-app notifications and external delivery (email/SMS/push)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export class NotificationService {
  /**
   * Create a new notification
   */
  async create(input: CreateNotificationInput) {
    const notification = await prisma.notification.create({
      data: {
        user_id: parseInt(input.userId),
        type: input.type,
        title: input.title,
        message: input.message,
        redirect_url: input.actionUrl
      }
    });

    // TODO: Trigger real-time notification via WebSocket/SSE
    // TODO: Send push notification to mobile devices
    // TODO: Send email notification if user preferences allow

    return notification;
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(
    userId: string,
    options: {
      unreadOnly?: boolean;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const { unreadOnly = false, page = 1, limit = 50 } = options;
    const skip = (page - 1) * limit;

    const where = {
      user_id: parseInt(userId),
      ...(unreadOnly && { is_read: false })
    };

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: {
          user_id: parseInt(userId),
          is_read: false
        }
      })
    ]);

    return {
      notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Mark notifications as read
   */
  async markAsRead(notificationIds: string[], userId: string) {
    return await prisma.notification.updateMany({
      where: {
        id: { in: notificationIds.map(id => parseInt(id)) },
        user_id: parseInt(userId)
      },
      data: {
        is_read: true
      }
    });
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string) {
    return await prisma.notification.updateMany({
      where: {
        user_id: parseInt(userId),
        is_read: false
      },
      data: {
        is_read: true
      }
    });
  }

  /**
   * Delete notification
   */
  async delete(notificationId: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id: parseInt(notificationId) }
    });

    if (!notification || notification.user_id !== parseInt(userId)) {
      throw new Error('Notification not found or unauthorized');
    }

    return await prisma.notification.delete({
      where: { id: parseInt(notificationId) }
    });
  }
}
