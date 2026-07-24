import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';
import { sendEmail } from './email.service.js';
import { sendSms } from './sms.service.js';

interface NotificationInput {
  user_id: string;
  type: 'booking' | 'payment' | 'message' | 'review' | 'cancellation' | 'reminder';
  title: string;
  message: string;
  data?: Record<string, any>;
}

interface Notification {
  id: number;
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
      const { data: notification, error } = await supabaseAdmin
        .from('notifications')
        .insert({
          user_id: input.user_id,
          type: input.type,
          title: input.title,
          message: input.message,
          data: input.data || null,
          read: false,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        logger.error('Failed to create notification', error);
        throw new Error('Failed to create notification');
      }

      // Send email notification in background
      this.sendEmailNotification(input);
      this.sendSmsNotification(input);

      logger.info(`Notification created for user ${input.user_id}`);
      return notification;
    } catch (error) {
      logger.error('Error in createNotification:', error);
      throw error;
    }
  }

  /**
   * Get notifications for a user
   */
  async getUserNotifications(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ notifications: Notification[]; total: number }> {
    try {
      const { count } = await supabaseAdmin
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);

      const { data: notifications, error } = await supabaseAdmin
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error('Failed to fetch notifications', error);
        throw new Error('Failed to fetch notifications');
      }

      return {
        notifications: notifications || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error('Error in getUserNotifications:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabaseAdmin
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) {
        logger.error('Failed to fetch unread count', error);
        throw new Error('Failed to fetch unread count');
      }

      return count || 0;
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
      const { error } = await supabaseAdmin
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) {
        logger.error('Failed to mark notification as read', error);
        throw new Error('Failed to mark notification as read');
      }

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
      const { error } = await supabaseAdmin
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) {
        logger.error('Failed to mark all as read', error);
        throw new Error('Failed to mark notifications as read');
      }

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
      const { error } = await supabaseAdmin
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) {
        logger.error('Failed to delete notification', error);
        throw new Error('Failed to delete notification');
      }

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
      // Get user email
      const { data: user } = await supabaseAdmin
        .from('users')
        .select('email, notification_preferences')
        .eq('id', input.user_id)
        .single();

      if (!user) {
        logger.warn(`User ${input.user_id} not found for email notification`);
        return;
      }

      // Check if user wants emails for this notification type
      const prefs = user.notification_preferences || {};
      if (prefs[`email_${input.type}`] === false) {
        logger.info(`User ${input.user_id} opted out of ${input.type} emails`);
        return;
      }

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
      const { data: user } = await supabaseAdmin
        .from('users')
        .select('phone, phone_number, notification_preferences')
        .eq('id', input.user_id)
        .single();

      if (!user) {
        logger.warn(`User ${input.user_id} not found for SMS notification`);
        return;
      }

      const phone = user.phone || user.phone_number;
      if (!phone) return;

      const prefs = user.notification_preferences || {};
      if (prefs[`sms_${input.type}`] === false) {
        logger.info(`User ${input.user_id} opted out of ${input.type} SMS`);
        return;
      }

      await sendSms({
        to: phone,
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
      const { data: booking } = await supabaseAdmin
        .from('bookings')
        .select('user_id, room_id, check_in, check_out, total_amount')
        .eq('id', bookingId)
        .single();

      if (!booking) return;

      const { data: room } = await supabaseAdmin
        .from('rooms')
        .select('name, host_id')
        .eq('id', booking.room_id)
        .single();

      if (!room) return;

      // Notify guest
      await this.createNotification({
        user_id: booking.user_id,
        type: 'booking',
        title: 'Booking Confirmed! 🎉',
        message: `Your booking for ${room.name} from ${booking.check_in} to ${booking.check_out} is confirmed.`,
        data: { booking_id: bookingId, room_id: booking.room_id },
      });

      // Notify host
      await this.createNotification({
        user_id: room.host_id,
        type: 'booking',
        title: 'New Booking! 📅',
        message: `You have a new booking for ${room.name} from ${booking.check_in} to ${booking.check_out}.`,
        data: { booking_id: bookingId, room_id: booking.room_id },
      });
    } catch (error) {
      logger.error('Error in notifyBookingConfirmed:', error);
    }
  }

  /**
   * Send payment received notifications
   */
  async notifyPaymentReceived(paymentId: string): Promise<void> {
    try {
      const { data: payment } = await supabaseAdmin
        .from('payments')
        .select('user_id, booking_id, amount')
        .eq('id', paymentId)
        .single();

      if (!payment) return;

      await this.createNotification({
        user_id: payment.user_id,
        type: 'payment',
        title: 'Payment Successful ✅',
        message: `Payment of KES ${payment.amount} has been processed successfully.`,
        data: { payment_id: paymentId, booking_id: payment.booking_id },
      });
    } catch (error) {
      logger.error('Error in notifyPaymentReceived:', error);
    }
  }

  /**
   * Send new message notifications
   */
  async notifyNewMessage(messageId: string): Promise<void> {
    try {
      const { data: message } = await supabaseAdmin
        .from('messages')
        .select('sender_id, recipient_id, content')
        .eq('id', messageId)
        .single();

      if (!message) return;

      const { data: sender } = await supabaseAdmin
        .from('users')
        .select('name')
        .eq('id', message.sender_id)
        .single();

      if (!sender) return;

      await this.createNotification({
        user_id: message.recipient_id,
        type: 'message',
        title: `New message from ${sender.name}`,
        message: message.content.substring(0, 100),
        data: { message_id: messageId, sender_id: message.sender_id },
      });
    } catch (error) {
      logger.error('Error in notifyNewMessage:', error);
    }
  }

  /**
   * Send review received notifications
   */
  async notifyReviewReceived(reviewId: string): Promise<void> {
    try {
      const { data: review } = await supabaseAdmin
        .from('reviews')
        .select('reviewer_id, room_id, rating, comment')
        .eq('id', reviewId)
        .single();

      if (!review) return;

      const { data: room } = await supabaseAdmin
        .from('rooms')
        .select('host_id')
        .eq('id', review.room_id)
        .single();

      if (!room) return;

      const stars = '⭐'.repeat(review.rating);

      await this.createNotification({
        user_id: room.host_id,
        type: 'review',
        title: `New Review ${stars}`,
        message: review.comment.substring(0, 100),
        data: { review_id: reviewId, room_id: review.room_id },
      });
    } catch (error) {
      logger.error('Error in notifyReviewReceived:', error);
    }
  }

  /**
   * Clear old notifications (cleanup task)
   */
  async clearOldNotifications(daysOld: number = 30): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const { data, error } = await supabaseAdmin
        .from('notifications')
        .delete()
        .lt('created_at', cutoffDate.toISOString())
        .select();

      if (error) {
        logger.error('Failed to clear old notifications', error);
        throw new Error('Failed to clear old notifications');
      }

      const deleted = data?.length || 0;
      logger.info(`Cleared ${deleted} old notifications`);
      return deleted;
    } catch (error) {
      logger.error('Error in clearOldNotifications:', error);
      throw error;
    }
  }
}

export default new NotificationsService();
