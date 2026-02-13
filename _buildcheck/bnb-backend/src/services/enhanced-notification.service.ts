/**
 * Enhanced Notification Service
 * Integrates with WebSocket service for real-time notifications
 * Handles multiple delivery channels: WebSocket, email, SMS, push
 */

import { PrismaClient } from '@prisma/client';
import { getWebSocketService } from './websocket.service.js';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

// Define notification types as constants since enum doesn't exist
export const NotificationTypes = {
  BOOKING_CONFIRMED: 'BOOKING_CONFIRMED',
  BOOKING_CANCELLED: 'BOOKING_CANCELLED',
  PAYMENT_CONFIRMED: 'PAYMENT_CONFIRMED',
  NEW_BOOKING_REQUEST: 'NEW_BOOKING_REQUEST',
  NEW_REVIEW: 'NEW_REVIEW',
  SYSTEM_NOTIFICATION: 'SYSTEM_NOTIFICATION',
  WELCOME: 'WELCOME',
  SUBSCRIPTION_UPDATE: 'SUBSCRIPTION_UPDATE'
} as const;

type NotificationType = typeof NotificationTypes[keyof typeof NotificationTypes];

interface CreateNotificationInput {
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  priority?: 'low' | 'medium' | 'high';
  channels?: ('websocket' | 'email' | 'sms' | 'push')[];
}

interface NotificationTemplate {
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
}

export class EnhancedNotificationService {
  private websocketService = getWebSocketService();

  /**
   * Create and deliver notification
   */
  async create(input: CreateNotificationInput) {
    try {
      const notification = await prisma.notification.create({
        data: {
          user_id: input.userId,
          type: input.type,
          title: input.title,
          message: input.message,
          redirect_url: input.actionUrl
        }
      });

      const channels = input.channels || ['websocket', 'email'];
      const priority = input.priority || 'medium';

      // Prepare notification payload
      const payload = {
        id: notification.id.toString(),
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        actionUrl: input.actionUrl,
        priority,
        createdAt: notification.created_at
      };

      // Deliver through selected channels
      await this.deliverThroughChannels(payload, channels);

      logger.info(`Notification created and delivered: ${notification.id} to user ${input.userId}`);
      return notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create notification from template
   */
  async createFromTemplate(
    userId: number,
    template: NotificationTemplate,
    channels?: ('websocket' | 'email' | 'sms' | 'push')[]
  ) {
    return this.create({
      userId,
      type: template.type,
      title: template.title,
      message: template.message,
      actionUrl: template.actionUrl,
      channels
    });
  }

  /**
   * Send booking confirmation
   */
  async sendBookingConfirmation(userId: number, bookingId: string, propertyTitle: string) {
    return this.createFromTemplate(
      userId,
      {
        type: NotificationTypes.BOOKING_CONFIRMED,
        title: 'Booking Confirmed!',
        message: `Your booking for "${propertyTitle}" has been confirmed.`,
        actionUrl: `/bookings/${bookingId}`
      },
      ['websocket', 'email']
    );
  }

  /**
   * Send booking cancellation
   */
  async sendBookingCancellation(userId: number, bookingId: string, reason?: string) {
    return this.createFromTemplate(
      userId,
      {
        type: NotificationTypes.BOOKING_CANCELLED,
        title: 'Booking Cancelled',
        message: `Your booking has been cancelled${reason ? `: ${reason}` : '.'}`,
        actionUrl: `/bookings/${bookingId}`
      },
      ['websocket', 'email']
    );
  }

  /**
   * Send payment confirmation
   */
  async sendPaymentConfirmation(userId: number, amount: number, bookingId: string) {
    return this.createFromTemplate(
      userId,
      {
        type: NotificationTypes.PAYMENT_CONFIRMED,
        title: 'Payment Successful',
        message: `Payment of $${amount} has been processed successfully.`,
        actionUrl: `/bookings/${bookingId}`
      },
      ['websocket', 'email']
    );
  }

  /**
   * Send host booking request
   */
  async sendHostBookingRequest(hostId: number, guestName: string, propertyTitle: string, bookingId: string) {
    return this.createFromTemplate(
      hostId,
      {
        type: NotificationTypes.NEW_BOOKING_REQUEST,
        title: 'New Booking Request',
        message: `${guestName} wants to book "${propertyTitle}"`,
        actionUrl: `/host/bookings/${bookingId}`
      },
      ['websocket', 'email']
    );
  }

  /**
   * Send review notification
   */
  async sendReviewNotification(userId: number, reviewType: 'received' | 'reply', propertyTitle: string, reviewId: string) {
    const isReceived = reviewType === 'received';
    
    return this.createFromTemplate(
      userId,
      {
        type: NotificationTypes.NEW_REVIEW,
        title: isReceived ? 'New Review Received' : 'Review Reply Received',
        message: isReceived 
          ? `Your property "${propertyTitle}" received a new review.`
          : `Someone replied to your review for "${propertyTitle}".`,
        actionUrl: `/reviews/${reviewId}`
      },
      ['websocket', 'email']
    );
  }

  /**
   * Send system notification
   */
  async sendSystemNotification(
    title: string,
    message: string,
    type: 'info' | 'warning' | 'error' | 'maintenance' = 'info',
    targetUsers?: number[]
  ) {
    if (targetUsers) {
      // Send to specific users
      const notifications = await Promise.all(
        targetUsers.map(userId =>
          this.createFromTemplate(
            userId,
            {
              type: NotificationTypes.SYSTEM_NOTIFICATION,
              title,
              message,
              actionUrl: '/notifications'
            },
            ['websocket']
          )
        )
      );

      logger.info(`System notification sent to ${targetUsers.length} users: ${title}`);
      return notifications;
    } else {
      // Broadcast to all connected users
      if (this.websocketService) {
        await this.websocketService.broadcastSystemNotification({
          title,
          message,
          type
        });
      }

      logger.info(`System notification broadcasted: ${title}`);
      return [];
    }
  }

  /**
   * Send welcome notification
   */
  async sendWelcomeNotification(userId: number, userName: string) {
    return this.createFromTemplate(
      userId,
      {
        type: NotificationTypes.WELCOME,
        title: 'Welcome to BNB Platform!',
        message: `Hi ${userName}! Welcome to our platform. Start exploring amazing places to stay.`,
        actionUrl: '/explore'
      },
      ['websocket', 'email']
    );
  }

  /**
   * Send subscription notification
   */
  async sendSubscriptionNotification(
    userId: number,
    action: 'upgraded' | 'downgraded' | 'cancelled' | 'expired',
    planName: string
  ) {
    const messages = {
      upgraded: `You have been upgraded to ${planName} plan!`,
      downgraded: `Your plan has been changed to ${planName}.`,
      cancelled: `Your ${planName} subscription has been cancelled.`,
      expired: `Your ${planName} subscription has expired.`
    };

    return this.createFromTemplate(
      userId,
      {
        type: NotificationTypes.SUBSCRIPTION_UPDATE,
        title: `Subscription ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        message: messages[action],
        actionUrl: '/subscription'
      },
      ['websocket', 'email']
    );
  }

  /**
   * Deliver notification through specified channels
   */
  private async deliverThroughChannels(
    payload: any,
    channels: ('websocket' | 'email' | 'sms' | 'push')[]
  ) {
    const deliveries: Promise<any>[] = [];

    for (const channel of channels) {
      switch (channel) {
        case 'websocket':
          if (this.websocketService) {
            deliveries.push(this.websocketService.sendNotificationToUser(payload.userId, payload));
          }
          break;

        case 'email':
          // TODO: Implement email delivery
          logger.info(`Email delivery not implemented yet for notification ${payload.id}`);
          deliveries.push(Promise.resolve());
          break;

        case 'sms':
          // TODO: Implement SMS delivery
          logger.info(`SMS delivery not implemented yet for notification ${payload.id}`);
          deliveries.push(Promise.resolve());
          break;

        case 'push':
          // TODO: Implement push notification delivery
          logger.info(`Push notification delivery not implemented yet for notification ${payload.id}`);
          deliveries.push(Promise.resolve());
          break;
      }
    }

    return Promise.all(deliveries);
  }

  /**
   * Get user notifications with pagination
   */
  async getUserNotifications(
    userId: number,
    options: {
      unreadOnly?: boolean;
      type?: NotificationType;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const { unreadOnly = false, type, page = 1, limit = 50 } = options;
    const skip = (page - 1) * limit;

    const where: any = {
      user_id: userId,
      ...(unreadOnly && { is_read: false }),
      ...(type && { type })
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
          user_id: userId,
          is_read: false
        }
      })
    ]);

    return {
      notifications: notifications.map(n => ({
        ...n,
        id: n.id.toString()
      })),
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
  async markAsRead(notificationIds: string[], userId: number) {
    return await prisma.notification.updateMany({
      where: {
        id: { in: notificationIds.map(id => parseInt(id)) },
        user_id: userId
      },
      data: {
        is_read: true
      }
    });
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: number) {
    return await prisma.notification.updateMany({
      where: {
        user_id: userId,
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
  async delete(notificationId: string, userId: number) {
    const notification = await prisma.notification.findUnique({
      where: { id: parseInt(notificationId) }
    });

    if (!notification || notification.user_id !== userId) {
      throw new Error('Notification not found or unauthorized');
    }

    return await prisma.notification.delete({
      where: { id: parseInt(notificationId) }
    });
  }

  /**
   * Get notification statistics
   */
  async getNotificationStats(userId: number) {
    const [total, unread, byType] = await Promise.all([
      prisma.notification.count({
        where: { user_id: userId }
      }),
      prisma.notification.count({
        where: {
          user_id: userId,
          is_read: false
        }
      }),
      prisma.notification.groupBy({
        by: ['type'],
        where: { user_id: userId },
        _count: {
          type: true
        }
      })
    ]);

    return {
      total,
      unread,
      byType: byType.reduce((acc, item) => {
        acc[item.type] = item._count.type;
        return acc;
      }, {} as Record<string, number>)
    };
  }
}

// Singleton instance
export const notificationService = new EnhancedNotificationService();
