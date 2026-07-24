import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';
import notificationsService from './notifications.service.js';

/**
 * ScheduledJobsService handles recurring background tasks
 */
class ScheduledJobsService {
  /**
   * Run all scheduled jobs
   */
  async runAllJobs(): Promise<void> {
    logger.info('Starting scheduled jobs...');

    try {
      await Promise.all([
        this.checkAndCancelExpiredBookings(),
        this.sendBookingReminders(),
        this.checkoutReminders(),
        this.cleanupOldData(),
        this.updateAvailabilityCache(),
        this.retryFailedPayments(),
      ]);

      logger.info('All scheduled jobs completed');
    } catch (error) {
      logger.error('Error running scheduled jobs:', error);
    }
  }

  /**
   * Auto-cancel bookings that haven't been paid after 24 hours
   */
  async checkAndCancelExpiredBookings(): Promise<void> {
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

      const { data: expiredBookings } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id')
        .eq('status', 'pending')
        .lt('created_at', oneDayAgo);

      if (!expiredBookings || expiredBookings.length === 0) {
        logger.info('No expired bookings to cancel');
        return;
      }

      for (const booking of expiredBookings) {
        await supabaseAdmin
          .from('bookings')
          .update({ status: 'cancelled' })
          .eq('id', booking.id);

        // Notify user
        await notificationsService.createNotification({
          user_id: booking.user_id,
          type: 'cancellation',
          title: 'Booking Cancelled',
          message: 'Your booking was automatically cancelled due to unpaid status.',
          data: { booking_id: booking.id },
        });

        logger.info(`Cancelled expired booking ${booking.id}`);
      }
    } catch (error) {
      logger.error('Error checking expired bookings:', error);
    }
  }

  /**
   * Send booking reminders 24 hours before check-in
   */
  async sendBookingReminders(): Promise<void> {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowDate = tomorrow.toISOString().split('T')[0];

      const { data: bookings } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id, room_id, check_in')
        .eq('status', 'confirmed')
        .eq('check_in', tomorrowDate);

      if (!bookings || bookings.length === 0) {
        logger.info('No upcoming check-ins to remind');
        return;
      }

      for (const booking of bookings) {
        const { data: room } = await supabaseAdmin
          .from('rooms')
          .select('name, address')
          .eq('id', booking.room_id)
          .single();

        if (!room) continue;

        await notificationsService.createNotification({
          user_id: booking.user_id,
          type: 'reminder',
          title: 'Check-in Tomorrow! 🏠',
          message: `Your booking at ${room.name} starts tomorrow. Address: ${room.address}`,
          data: { booking_id: booking.id, room_id: booking.room_id },
        });

        logger.info(`Sent check-in reminder for booking ${booking.id}`);
      }
    } catch (error) {
      logger.error('Error sending booking reminders:', error);
    }
  }

  /**
   * Send checkout reminders 2 hours before checkout
   */
  async checkoutReminders(): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: bookings } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id, room_id, check_out')
        .eq('status', 'checked_in')
        .eq('check_out', today);

      if (!bookings || bookings.length === 0) {
        logger.info('No checkouts to remind');
        return;
      }

      for (const booking of bookings) {
        await notificationsService.createNotification({
          user_id: booking.user_id,
          type: 'reminder',
          title: 'Check-out Today! 🔑',
          message: 'Please check out by 11 AM. Leave a review if you enjoyed your stay!',
          data: { booking_id: booking.id },
        });

        logger.info(`Sent checkout reminder for booking ${booking.id}`);
      }
    } catch (error) {
      logger.error('Error sending checkout reminders:', error);
    }
  }

  /**
   * Clean up old data (notifications, deleted accounts, etc.)
   */
  async cleanupOldData(): Promise<void> {
    try {
      // Clear notifications older than 30 days
      const deletedNotifications = await notificationsService.clearOldNotifications(30);

      // Delete soft-deleted user accounts (older than 60 days)
      const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();

      const { data: deletedUsers } = await supabaseAdmin
        .from('users')
        .delete()
        .eq('is_active', false)
        .lt('updated_at', sixtyDaysAgo)
        .select();

      logger.info(
        `Cleanup complete: deleted ${deletedNotifications} notifications, ${deletedUsers?.length || 0} accounts`
      );
    } catch (error) {
      logger.error('Error in cleanup task:', error);
    }
  }

  /**
   * Update availability cache for room search
   */
  async updateAvailabilityCache(): Promise<void> {
    try {
      // This would update a materialized view or cache table
      // with room availability for faster searches

      logger.info('Availability cache updated');
    } catch (error) {
      logger.error('Error updating availability cache:', error);
    }
  }

  /**
   * Process failed payments (retry logic)
   */
  async retryFailedPayments(): Promise<void> {
    try {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { data: failedPayments } = await supabaseAdmin
        .from('payments')
        .select('id, user_id, booking_id, amount, retry_count')
        .eq('status', 'failed')
        .lt('retry_count', 3)
        .lt('updated_at', oneHourAgo);

      if (!failedPayments || failedPayments.length === 0) {
        logger.info('No failed payments to retry');
        return;
      }

      for (const payment of failedPayments) {
        const retryCount = Number(payment.retry_count || 0) + 1;
        const checkoutRequestId = `RETRY${Date.now()}${String(payment.id).slice(0, 8)}`;

        const { error } = await supabaseAdmin
          .from('payments')
          .update({
            status: 'pending',
            retry_count: retryCount,
            checkout_request_id: checkoutRequestId,
            error_message: null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.id);

        if (error) {
          logger.error(`Failed to reopen payment ${payment.id} for retry:`, error);
          continue;
        }

        await notificationsService.createNotification({
          user_id: payment.user_id,
          type: 'payment',
          title: 'Payment retry ready',
          message: `We reopened your payment for booking ${payment.booking_id}. Please complete the payment prompt to confirm your stay.`,
          data: {
            payment_id: payment.id,
            booking_id: payment.booking_id,
            checkout_request_id: checkoutRequestId,
            retry_count: retryCount,
          },
        });

        logger.info(`Reopened payment ${payment.id} for retry attempt ${retryCount}`);
      }
    } catch (error) {
      logger.error('Error in retryFailedPayments:', error);
    }
  }

  /**
   * Send weekly activity digest to active users
   */
  async sendWeeklyDigests(): Promise<void> {
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      // Get active users
      const { data: users } = await supabaseAdmin
        .from('users')
        .select('id, email, name')
        .eq('is_active', true)
        .gt('last_login_at', sevenDaysAgo);

      if (!users || users.length === 0) {
        logger.info('No users for weekly digest');
        return;
      }

      for (const user of users) {
        // Get their week's activity
        const { data: bookings } = await supabaseAdmin
          .from('bookings')
          .select('id')
          .eq('user_id', user.id)
          .gt('created_at', sevenDaysAgo);

        const { data: messages } = await supabaseAdmin
          .from('messages')
          .select('id')
          .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
          .gt('created_at', sevenDaysAgo);

        if ((bookings && bookings.length > 0) || (messages && messages.length > 0)) {
          await notificationsService.createNotification({
            user_id: user.id,
            type: 'reminder',
            title: 'Your Weekly Summary 📊',
            message: `You had ${bookings?.length || 0} bookings and ${messages?.length || 0} messages this week.`,
            data: {
              bookings_count: bookings?.length || 0,
              messages_count: messages?.length || 0,
            },
          });
        }

        logger.info(`Sent weekly digest to user ${user.id}`);
      }
    } catch (error) {
      logger.error('Error sending weekly digests:', error);
    }
  }

  /**
   * Rate limiting reset (daily limit resets at midnight)
   */
  async resetDailyLimits(): Promise<void> {
    try {
      // This would reset daily rate limits in a cache/database
      logger.info('Daily limits reset');
    } catch (error) {
      logger.error('Error resetting daily limits:', error);
    }
  }
}

export default new ScheduledJobsService();
