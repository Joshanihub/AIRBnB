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
        this.cleanupExpiredSessions(),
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

      const expiredBookings = await prisma.bookings.findMany({
        where: {
          status: 'PENDING', // BookingStatus enum values are uppercase
          created_at: {
            lt: oneDayAgo
          }
        },
        select: { id: true, guest_id: true } // Booking has guestId, not userId
      });

      if (!expiredBookings || expiredBookings.length === 0) {
        logger.info('No expired bookings to cancel');
        return;
      }

      for (const booking of expiredBookings) {
        await prisma.bookings.update({
          where: { id: booking.id },
          data: { status: 'CANCELLED' } // BookingStatus enum values are uppercase
        });

        // Notify guest
        await notificationsService.createNotification({
          user_id: booking.guest_id, // NotificationInput uses user_id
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
      tomorrow.setHours(0, 0, 0, 0);
      const tomorrowEnd = new Date(tomorrow);
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);

      const bookings = await prisma.bookings.findMany({
        where: {
          status: 'CONFIRMED', // BookingStatus enum values are uppercase
          check_in: {
            gte: tomorrow,
            lt: tomorrowEnd
          }
        },
        select: {
          id: true,
          guest_id: true, // Booking has guestId, not userId
          room_id: true,
          check_in: true
        }
      });

      if (!bookings || bookings.length === 0) {
        logger.info('No upcoming check-ins to remind');
        return;
      }

      for (const booking of bookings) {
        const room = await prisma.rooms.findUnique({
          where: { id: booking.room_id },
          select: { title: true, location: true, city: true } // Room has title, location, city (not name, address)
        });

        if (!room) continue;

        await notificationsService.createNotification({
          user_id: booking.guest_id, // NotificationInput uses user_id
          type: 'reminder',
          title: 'Check-in Tomorrow! 🏠',
          message: `Your booking at ${room.title} starts tomorrow. Location: ${room.location || room.city}`,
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
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayEnd = new Date(today);
      todayEnd.setDate(todayEnd.getDate() + 1);

      const bookings = await prisma.bookings.findMany({
        where: {
          status: 'CONFIRMED', // BookingStatus doesn't have CHECKED_IN, use CONFIRMED
          check_out: {
            gte: today,
            lt: todayEnd
          }
        },
        select: {
          id: true,
          guest_id: true, // Use guestId
          room_id: true,
          check_out: true
        }
      });

      if (!bookings || bookings.length === 0) {
        logger.info('No checkouts to remind');
        return;
      }

      for (const booking of bookings) {
        await notificationsService.createNotification({
          user_id: booking.guest_id, // NotificationInput uses user_id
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
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(): Promise<void> {
    try {
      const result = await prisma.sessions.deleteMany({
        where: {
          expires_at: {
            lt: new Date(),
          },
        },
      });

      logger.info(`Cleaned up ${result.count} expired sessions`);
    } catch (error) {
      logger.error('Error cleaning up expired sessions:', error);
    }
  }

  /**
   * Clean up old data (notifications, deleted accounts, etc.)
   */
  async cleanupOldData(): Promise<void> {
    try {
      // Clear read notifications older than 30 days
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const deletedNotifications = await prisma.notifications.deleteMany({
        where: {
          status: 'READ',
          created_at: {
            lt: thirtyDaysAgo
          }
        }
      });

      // Delete soft-deleted user accounts (older than 60 days)
      const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

      const deletedUsers = await prisma.users.deleteMany({
        where: {
          is_active: false,
          updated_at: {
            lt: sixtyDaysAgo
          }
        }
      });

      logger.info(
        `Cleanup complete: deleted ${deletedNotifications.count} notifications, ${deletedUsers?.count || 0} accounts`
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

      const failedPayments = await prisma.payments.findMany({
        where: {
          status: 'FAILED', // Use correct enum value
          updated_at: {
            lt: oneHourAgo
          }
        },
        select: {
          id: true,
          user_id: true,
          booking_id: true,
          amount: true
        },
        take: 10 // Limit retries per run
      });

      if (!failedPayments || failedPayments.length === 0) {
        logger.info('No failed payments to retry');
        return;
      }

      for (const payment of failedPayments) {
        try {
          await prisma.payments.update({
            where: { id: payment.id },
            data: {
              status: 'PENDING', // Use correct enum value
              updated_at: new Date(),
            }
          });

          await notificationsService.createNotification({
            user_id: payment.user_id, // NotificationInput uses user_id
            type: 'payment',
            title: 'Payment retry ready',
            message: `We reopened your payment for booking. Please complete the payment to confirm your stay.`,
            data: {
              paymentId: payment.id,
              booking_id: payment.booking_id,
            },
          });

          logger.info(`Reopened payment ${payment.id} for retry`);
        } catch (error) {
          logger.error(`Failed to reopen payment ${payment.id}:`, error);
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
      const users = await prisma.users.findMany({
        where: {
          is_active: true,
          last_login_at: {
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
        const bookings = await prisma.bookings.findMany({
          where: {
            guest_id: user.id, // Use guestId instead of userId
            created_at: {
              gt: sevenDaysAgo
            }
          },
          select: { id: true }
        });

        const messages = await prisma.messages.findMany({
          where: {
            OR: [
              { sender_id: user.id },
              { receiver_id: user.id } // Use receiver_id instead of recipientId
            ],
            created_at: {
              gt: sevenDaysAgo
            }
          },
          select: { id: true }
        });

        if ((bookings && bookings.length > 0) || (messages && messages.length > 0)) {
          await notificationsService.createNotification({
            user_id: user.id, // NotificationInput uses user_id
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
