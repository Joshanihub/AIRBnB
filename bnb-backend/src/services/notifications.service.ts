import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';
import { sendEmail } from './email.service.js';
import { sendSms } from './sms.service.js';
import { NotificationStatus } from '../generated/prisma/index.js';

interface NotificationInput {
  user_id: string;
  type: 'booking' | 'payment' | 'message' | 'review' | 'cancellation' | 'reminder';
  title: string;
  message: string;
  data?: Record<string, any>;
}

interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, any> | null;
  read: boolean;
  created_at: string;
}

/**
 * NotificationsService handles all notification operations
 * Supports in-app, email, and SMS notifications
 */
class NotificationsService {
  /**
   * Create and send a notification
   */
  async createNotification(input: NotificationInput): Promise<Notification> {
    try {
      const notification = await prisma.notifications.create({
        data: {
          id: crypto.randomUUID(),
          user_id: input.user_id,
          type: input.type,
          title: input.title,
          message: input.message,
          data: (input.data as any) || null,
          status: NotificationStatus.UNREAD,
          created_at: new Date(),
        },
      });

      // Send email and SMS notifications in background (don't await)
      this.sendEmailNotification(input).catch(err =>
        logger.error('Background email notification failed:', err)
      );
      this.sendSmsNotification(input).catch(err =>
        logger.error('Background SMS notification failed:', err)
      );

      logger.info(`Notification created for user ${input.user_id}`);

      return {
        id: notification.id,
        user_id: notification.user_id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data as Record<string, any> | null,
        read: notification.status === NotificationStatus.READ,
        created_at: notification.created_at.toISOString(),
      };
    } catch (error) {
      logger.error('Error in createNotification:', error);
      throw error;
    }
  }

  /**
   * Get notifications for a user
   */
  async getUserNotifications(
    user_id: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ notifications: Notification[]; total: number }> {
    try {
      const [total, notifications] = await Promise.all([
        prisma.notifications.count({ where: { user_id } }),
        prisma.notifications.findMany({
          where: { user_id },
          orderBy: { created_at: 'desc' },
          take: limit,
          skip: offset,
        }),
      ]);

      return {
        notifications: notifications.map(n => ({
          id: n.id,
          user_id: n.user_id,
          type: n.type,
          title: n.title,
          message: n.message,
          data: n.data as Record<string, any> | null,
          read: n.status === NotificationStatus.READ,
          created_at: n.created_at.toISOString(),
        })),
        total,
      };
    } catch (error) {
      logger.error('Error in getUserNotifications:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(user_id: string): Promise<number> {
    try {
      const count = await prisma.notifications.count({
        where: {
          user_id,
          status: NotificationStatus.UNREAD,
        },
      });

      return count;
    } catch (error) {
      logger.error('Error in getUnreadCount:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      await prisma.notifications.update({
        where: { id: notificationId },
        data: { status: NotificationStatus.READ },
      });

      logger.info(`Notification ${notificationId} marked as read`);
    } catch (error) {
      logger.error('Error in markAsRead:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<void> {
    try {
      await prisma.notifications.updateMany({
        where: {
          user_id: userId,
          status: NotificationStatus.UNREAD,
        },
        data: { status: NotificationStatus.READ },
      });

      logger.info(`All notifications marked as read for user ${userId}`);
    } catch (error) {
      logger.error('Error in markAllAsRead:', error);
      throw error;
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await prisma.notifications.delete({
        where: { id: notificationId },
      });

      logger.info(`Notification ${notificationId} deleted`);
    } catch (error) {
      logger.error('Error in deleteNotification:', error);
      throw error;
    }
  }

  /**
   * Send email notification (background task)
   */
  private async sendEmailNotification(input: NotificationInput): Promise<void> {
    try {
      const user = await prisma.users.findUnique({
        where: { id: input.user_id },
        select: { email: true },
      });

      if (!user) {
        logger.warn(`User ${input.user_id} not found for email notification`);
        return;
      }

      // TODO: Check notification preferences when added to schema

      await sendEmail({
        to: user.email,
        subject: input.title,
        text: input.message,
        html: `<p>${input.message}</p>`,
      });
    } catch (error) {
      logger.error('Error sending email notification:', error);
      // Don't throw - email failure shouldn't break in-app notification
    }
  }

  /**
   * Send SMS notification (background task)
   */
  private async sendSmsNotification(input: NotificationInput): Promise<void> {
    try {
      const user = await prisma.users.findUnique({
        where: { id: input.user_id },
        select: { phone: true },
      });

      if (!user || !user.phone) {
        logger.debug(`User ${input.user_id} has no phone number for SMS`);
        return;
      }

      // TODO: Check notification preferences when added to schema

      await sendSms({
        to: user.phone,
        message: input.message,
      });
    } catch (error) {
      logger.error('Error sending SMS notification:', error);
    }
  }

  /**
   * Send booking confirmation notifications
   */
  async notifyBookingConfirmed(bookingId: string): Promise<void> {
    try {
      const booking = await prisma.bookings.findUnique({
        where: { id: bookingId },
        include: {
          rooms: {
            select: { title: true, host_id: true },
          },
        },
      });

      if (!booking) return;

      // Notify guest
      await this.createNotification({
        user_id: booking.guest_id,
        type: 'booking',
        title: 'Booking Confirmed! 🎉',
        message: `Your booking for ${booking.rooms.title} from ${booking.check_in.toLocaleDateString()} to ${booking.check_out.toLocaleDateString()} is confirmed.`,
        data: { booking_id: bookingId, room_id: booking.room_id },
      });

      // Notify host
      await this.createNotification({
        user_id: booking.rooms.host_id,
        type: 'booking',
        title: 'New Booking! 📅',
        message: `You have a new booking for ${booking.rooms.title} from ${booking.check_in.toLocaleDateString()} to ${booking.check_out.toLocaleDateString()}.`,
        data: { booking_id: bookingId, room_id: booking.room_id },
      });
    } catch (error) {
      logger.error('Error notifying booking confirmation:', error);
    }
  }

  /**
   * Send payment confirmation notification
   */
  async notifyPaymentReceived(paymentId: string): Promise<void> {
    try {
      const payment = await prisma.payments.findUnique({
        where: { id: paymentId },
        include: {
          bookings: {
            select: {
              guest_id: true,
              rooms: { select: { title: true } },
            },
          },
        },
      });

      if (!payment || !payment.bookings) return;

      await this.createNotification({
        user_id: payment.bookings.guest_id,
        type: 'payment',
        title: 'Payment Confirmed ✅',
        message: `Your payment of ${payment.currency} ${payment.amount} for ${payment.bookings.rooms.title} has been received.`,
        data: { payment_id: paymentId, booking_id: payment.booking_id },
      });
    } catch (error) {
      logger.error('Error notifying payment received:', error);
    }
  }

  /**
   * Send new review notification
   */
  async notifyNewReview(reviewId: string): Promise<void> {
    try {
      const review = await prisma.reviews.findUnique({
        where: { id: reviewId },
        include: {
          rooms: {
            select: { title: true, host_id: true },
          },
        },
      });

      if (!review) return;

      await this.createNotification({
        user_id: review.rooms.host_id,
        type: 'review',
        title: 'New Review ⭐',
        message: `You received a ${review.rating}-star review for ${review.rooms.title}.`,
        data: { review_id: reviewId, room_id: review.room_id },
      });
    } catch (error) {
      logger.error('Error notifying new review:', error);
    }
  }
}

export default new NotificationsService();
