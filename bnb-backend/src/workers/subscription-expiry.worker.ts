import cron from 'node-cron';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

/**
 * Background worker to handle subscription lifecycle events:
 * 1. Mark expired subscriptions as 'expired'
 * 2. Send renewal reminders (3 days before)
 */
export const startSubscriptionWorker = () => {
  // Run every day at midnight
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running subscription expiry worker...');

    try {
      const now = new Date();

      // 1. Expire subscriptions that have passed their end date
      const expiredResult = await prisma.subscription.updateMany({
        where: {
          status: 'active',
          current_period_end: {
            lt: now
          }
        },
        data: {
          status: 'expired'
        }
      });

      if (expiredResult.count > 0) {
        logger.info(`Expired ${expiredResult.count} subscriptions.`);
      }

      // 2. Identify subscriptions expiring in exactly 3 days for notifications
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(now.getDate() + 3);

      const expiringSoon = await prisma.subscription.findMany({
        where: {
          status: 'active',
          current_period_end: {
            gte: new Date(threeDaysFromNow.setHours(0,0,0,0)),
            lte: new Date(threeDaysFromNow.setHours(23,59,59,999))
          }
        },
        include: {
          users: true
        }
      });

      for (const sub of expiringSoon) {
        // Here you would integrate with your notification service (Email/SMS)
        logger.info(`Notification: Subscription for user ${sub.user_id} expires in 3 days.`);
      }

    } catch (error: any) {
      logger.error(`Subscription worker error: ${error.message}`);
    }
  });
};
