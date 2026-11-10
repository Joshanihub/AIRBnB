/**
 * Scheduler - Runs scheduled background jobs
 * Uses node-cron for recurring tasks
 */

import cron from 'node-cron';
import logger from '../utils/logger.js';
import scheduledJobsService from '../services/scheduled-jobs.service.js';

let schedulerInitialized = false;

export function initializeScheduler(): void {
  if (schedulerInitialized) {
    logger.warn('Scheduler already initialized, skipping');
    return;
  }

  logger.info('Initializing scheduler...');

  // Run session cleanup every 2 hours
  cron.schedule('0 */2 * * *', async () => {
    try {
      logger.info('Running scheduled session cleanup...');
      await scheduledJobsService.cleanupExpiredSessions();
    } catch (error) {
      logger.error('Scheduled session cleanup failed:', error);
    }
  });

  // Run booking expiration check every hour
  cron.schedule('0 * * * *', async () => {
    try {
      logger.info('Running scheduled booking expiration check...');
      await scheduledJobsService.checkAndCancelExpiredBookings();
    } catch (error) {
      logger.error('Scheduled booking expiration check failed:', error);
    }
  });

  // Run cleanup of old data every day at 2 AM
  cron.schedule('0 2 * * *', async () => {
    try {
      logger.info('Running scheduled old data cleanup...');
      await scheduledJobsService.cleanupOldData();
    } catch (error) {
      logger.error('Scheduled old data cleanup failed:', error);
    }
  });

  // Run booking reminders every day at 8 AM
  cron.schedule('0 8 * * *', async () => {
    try {
      logger.info('Running scheduled booking reminders...');
      await scheduledJobsService.sendBookingReminders();
    } catch (error) {
      logger.error('Scheduled booking reminders failed:', error);
    }
  });

  // Run checkout reminders every day at 9 AM
  cron.schedule('0 9 * * *', async () => {
    try {
      logger.info('Running scheduled checkout reminders...');
      await scheduledJobsService.checkoutReminders();
    } catch (error) {
      logger.error('Scheduled checkout reminders failed:', error);
    }
  });

  // Run weekly digest on Mondays at 9 AM
  cron.schedule('0 9 * * 1', async () => {
    try {
      logger.info('Running scheduled weekly digests...');
      await scheduledJobsService.sendWeeklyDigests();
    } catch (error) {
      logger.error('Scheduled weekly digests failed:', error);
    }
  });

  schedulerInitialized = true;
  logger.info('Scheduler initialized successfully with 6 cron jobs');
  logger.info('  - Session cleanup: every 2 hours');
  logger.info('  - Booking expiration: every hour');
  logger.info('  - Data cleanup: daily at 2 AM');
  logger.info('  - Booking reminders: daily at 8 AM');
  logger.info('  - Checkout reminders: daily at 9 AM');
  logger.info('  - Weekly digests: Mondays at 9 AM');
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
