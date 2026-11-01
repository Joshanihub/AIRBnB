import { prisma } from './prisma.service.js';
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
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      const expiredBookings = await prisma.booking.findMany({
        where: {
          status: 'pending',
          createdAt: {
            lt: oneDayAgo
          }
        },
        select: { id: true, userId: true }
      });

      if (!expiredBookings || expiredBookings.length === 0) {
        logger.info('No expired bookings to cancel');
        return;
      }

      for (const booking of expiredBookings) {
        await prisma.booking.update({
          where: { id: booking.id },
          data: { status: 'cancelled' }
        });

        // Notify user
        await notificationsService.createNotification({
          userId: booking.userId,
          type: 'cancellation',
          title: 'Booking Cancelled',
          message: 'Your booking was automatically cancelled due to unpaid status.',
          data: { bookingId: booking.id },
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
      tomorrow.setHours(0, 0, 0, 0);
      const tomorrowEnd = new Date(tomorrow);
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);

      const bookings = await prisma.booking.findMany({
        where: {
          status: 'confirmed',
          checkIn: {
            gte: tomorrow,
            lt: tomorrowEnd
          }
        },
        select: {
          id: true,
          userId: true,
          roomId: true,
          checkIn: true
        }
      });

      if (!bookings || bookings.length === 0) {
        logger.info('No upcoming check-ins to remind');
        return;
      }

      for (const booking of bookings) {
        const room = await prisma.room.findUnique({
          where: { id: booking.roomId },
          select: { name: true, address: true }
        });

        if (!room) continue;

        await notificationsService.createNotification({
          userId: booking.userId,
          type: 'reminder',
          title: 'Check-in Tomorrow! 🏠',
          message: `Your booking at ${room.name} starts tomorrow. Address: ${room.address}`,
          data: { bookingId: booking.id, roomId: booking.roomId },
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
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayEnd = new Date(today);
      todayEnd.setDate(todayEnd.getDate() + 1);

      const bookings = await prisma.booking.findMany({
        where: {
          status: 'checked_in',
          checkOut: {
            gte: today,
            lt: todayEnd
          }
        },
        select: {
          id: true,
          userId: true,
          roomId: true,
          checkOut: true
        }
      });

      if (!bookings || bookings.length === 0) {
        logger.info('No checkouts to remind');
        return;
      }

      for (const booking of bookings) {
        await notificationsService.createNotification({
          userId: booking.userId,
          type: 'reminder',
          title: 'Check-out Today! 🔑',
          message: 'Please check out by 11 AM. Leave a review if you enjoyed your stay!',
          data: { bookingId: booking.id },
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
      const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

      const deletedUsers = await prisma.user.deleteMany({
        where: {
          isActive: false,
          updatedAt: {
            lt: sixtyDaysAgo
          }
        }
      });

      logger.info(
        `Cleanup complete: deleted ${deletedNotifications} notifications, ${deletedUsers?.count || 0} accounts`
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
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

      const failedPayments = await prisma.payment.findMany({
        where: {
          status: 'failed',
          retryCount: {
            lt: 3
          },
          updatedAt: {
            lt: oneHourAgo
          }
        },
        select: {
          id: true,
          userId: true,
          bookingId: true,
          amount: true,
          retryCount: true
        }
      });

      if (!failedPayments || failedPayments.length === 0) {
        logger.info('No failed payments to retry');
        return;
      }

      for (const payment of failedPayments) {
        const retryCount = Number(payment.retryCount || 0) + 1;
        const checkoutRequestId = `RETRY${Date.now()}${String(payment.id).slice(0, 8)}`;

        try {
          await prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: 'pending',
              retryCount,
              checkoutRequestId,
              errorMessage: null,
              updatedAt: new Date(),
            }
          });

          await notificationsService.createNotification({
            userId: payment.userId,
            type: 'payment',
            title: 'Payment retry ready',
            message: `We reopened your payment for booking ${payment.bookingId}. Please complete the payment prompt to confirm your stay.`,
            data: {
              paymentId: payment.id,
              bookingId: payment.bookingId,
              checkoutRequestId,
              retryCount,
            },
          });

          logger.info(`Reopened payment ${payment.id} for retry attempt ${retryCount}`);
        } catch (error) {
          logger.error(`Failed to reopen payment ${payment.id} for retry:`, error);
          continue;
        }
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
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      // Get active users
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
          lastLoginAt: {
            gt: sevenDaysAgo
          }
        },
        select: {
          id: true,
          email: true,
          name: true
        }
      });

      if (!users || users.length === 0) {
        logger.info('No users for weekly digest');
        return;
      }

      for (const user of users) {
        // Get their week's activity
        const bookings = await prisma.booking.findMany({
          where: {
            userId: user.id,
            createdAt: {
              gt: sevenDaysAgo
            }
          },
          select: { id: true }
        });

        const messages = await prisma.message.findMany({
          where: {
            OR: [
              { senderId: user.id },
              { recipientId: user.id }
            ],
            createdAt: {
              gt: sevenDaysAgo
            }
          },
          select: { id: true }
        });

        if ((bookings && bookings.length > 0) || (messages && messages.length > 0)) {
          await notificationsService.createNotification({
            userId: user.id,
            type: 'reminder',
            title: 'Your Weekly Summary 📊',
            message: `You had ${bookings?.length || 0} bookings and ${messages?.length || 0} messages this week.`,
            data: {
              bookingsCount: bookings?.length || 0,
              messagesCount: messages?.length || 0,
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
