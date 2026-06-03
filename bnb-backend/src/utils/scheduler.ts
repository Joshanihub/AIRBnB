/**
 * Scheduler - Runs scheduled background jobs
 * Uses node-cron or similar for recurring tasks
 */

import logger from '../utils/logger.js';
import scheduledJobsService from '../services/scheduled-jobs.service.js';

// Note: In production, use node-cron or node-schedule
// For now, we'll provide the integration structure

export function initializeScheduler(): void {
  logger.info('Scheduler initialized');

  // Example cron jobs (requires npm install node-cron)
  // import cron from 'node-cron';

  // Run every hour
  // cron.schedule('0 * * * *', () => {
  //   scheduledJobsService.checkAndCancelExpiredBookings();
  // });

  // Run every day at 8 AM
  // cron.schedule('0 8 * * *', () => {
  //   scheduledJobsService.sendBookingReminders();
  //   scheduledJobsService.checkoutReminders();
  // });

  // Run every day at 2 AM for cleanup
  // cron.schedule('0 2 * * *', () => {
  //   scheduledJobsService.cleanupOldData();
  // });

  // Run weekly on Mondays at 9 AM
  // cron.schedule('0 9 * * 1', () => {
  //   scheduledJobsService.sendWeeklyDigests();
  // });

  // For now, log that manual execution is available
  logger.info('Scheduled jobs available:');
  logger.info('  - Check and cancel expired bookings');
  logger.info('  - Send booking reminders');
  logger.info('  - Send checkout reminders');
  logger.info('  - Clean up old data');
  logger.info('  - Update availability cache');
  logger.info('  - Retry failed payments');
  logger.info('  - Send weekly digests');
}

/**
 * Run all scheduled jobs immediately (for testing/manual triggering)
 */
export async function runScheduledJobsNow(): Promise<void> {
  try {
    logger.info('Running scheduled jobs now...');
    await scheduledJobsService.runAllJobs();
    logger.info('Scheduled jobs completed');
  } catch (error) {
    logger.error('Error running scheduled jobs:', error);
    throw error;
  }
}

/**
 * Trigger specific job (for testing)
 */
export async function triggerJob(jobName: string): Promise<void> {
  try {
    logger.info(`Triggering job: ${jobName}`);

    switch (jobName) {
      case 'expire-bookings':
        await scheduledJobsService.checkAndCancelExpiredBookings();
        break;
      case 'booking-reminders':
        await scheduledJobsService.sendBookingReminders();
        break;
      case 'checkout-reminders':
        await scheduledJobsService.checkoutReminders();
        break;
      case 'cleanup':
        await scheduledJobsService.cleanupOldData();
        break;
      case 'retry-payments':
        await scheduledJobsService.retryFailedPayments();
        break;
      case 'weekly-digest':
        await scheduledJobsService.sendWeeklyDigests();
        break;
      default:
        throw new Error(`Unknown job: ${jobName}`);
    }

    logger.info(`Job completed: ${jobName}`);
  } catch (error) {
    logger.error(`Error triggering job ${jobName}:`, error);
    throw error;
  }
}
