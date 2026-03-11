import cron from 'node-cron';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { SubscriptionPaymentService } from '../services/subscription-payment.service.js';

/**
 * Background worker to handle subscription lifecycle events:
 * 1. Convert trialing subscriptions to active (with payment) or expired
 * 2. Mark expired subscriptions as 'expired'
 * 3. Send renewal reminders (3 days before)
 * 4. Handle recurring billing for active subscriptions
 */
export const startSubscriptionWorker = () => {
  // Run every day at midnight
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running subscription expiry worker...');

    try {
      const now = new Date();

      // 1. Handle trial conversions
      const trialsEndingToday = await prisma.subscription.findMany({
        where: {
          status: 'trialing',
          trial_end: {
            lte: now
          }
        },
        include: {
          Plan: true,
          users: true
        }
      });

      for (const trial of trialsEndingToday) {
        try {
          if (trial.Plan.price > 0) {
            // Convert to pending_payment status for paid plans
            await prisma.subscription.update({
              where: { id: trial.id },
              data: {
                status: 'pending_payment',
                trial_end: null // Clear trial end
              }
            });
            logger.info(`Converted trial ${trial.id} to pending_payment for user ${trial.user_id}`);

            // Here you would trigger payment collection via M-Pesa
            // For now, we'll log it
            logger.info(`Payment required for subscription ${trial.id} - amount: ${trial.Plan.price}`);
          } else {
            // Free plan trial ends, convert to active
            await prisma.subscription.update({
              where: { id: trial.id },
              data: {
                status: 'active',
                trial_end: null
              }
            });
            logger.info(`Converted free trial ${trial.id} to active for user ${trial.user_id}`);
          }
        } catch (error: any) {
          logger.error(`Error converting trial ${trial.id}: ${error.message}`);
        }
      }

      // 2. Expire subscriptions that have passed their end date and grace period
      const expiredResult = await prisma.subscription.updateMany({
        where: {
          status: { in: ['active', 'pending_payment'] },
          current_period_end: {
            lt: now
          },
          OR: [
            { grace_period_end: null },
            { grace_period_end: { lt: now } }
          ]
        },
        data: {
          status: 'expired'
        }
      });

      if (expiredResult.count > 0) {
        logger.info(`Expired ${expiredResult.count} subscriptions.`);
      }

      // 2b. Apply pending downgrades at period end
      const pendingDowngrades = await prisma.subscription.findMany({
        where: {
          status: 'active',
          pending_plan_id: { not: null },
          current_period_end: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
          }
        },
        include: { Plan: true }
      });

      for (const sub of pendingDowngrades) {
        try {
          const newPlan = await prisma.plan.findUnique({ where: { id: sub.pending_plan_id! } });
          if (newPlan) {
            const newPeriodEnd = new Date(sub.current_period_end);
            if (newPlan.interval === 'monthly') {
              newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
            } else {
              newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
            }

            await prisma.subscription.update({
              where: { id: sub.id },
              data: {
                plan_id: newPlan.id,
                pending_plan_id: null,
                current_period_start: sub.current_period_end,
                current_period_end: newPeriodEnd,
                status: newPlan.price > 0 ? 'pending_payment' : 'active'
              }
            });
            logger.info(`Applied pending downgrade for subscription ${sub.id}: ${sub.Plan.name} -> ${newPlan.name}`);
          }
        } catch (error: any) {
          logger.error(`Error applying pending downgrade for subscription ${sub.id}: ${error.message}`);
        }
      }

      // 3. Handle recurring billing for active subscriptions ending today
      const subscriptionsEndingToday = await prisma.subscription.findMany({
        where: {
          status: 'active',
          current_period_end: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
          },
          cancel_at_period_end: false
        },
        include: {
          Plan: true,
          users: true
        }
      });

      const subscriptionPaymentService = new SubscriptionPaymentService();

      for (const sub of subscriptionsEndingToday) {
        try {
          if (sub.Plan.price > 0) {
            // Attempt to charge for recurring billing via M-Pesa STK Push
            logger.info(`Attempting recurring charge for subscription ${sub.id} - amount: ${sub.Plan.price}`);
            // Mark pending payment. Period extension is applied only after successful callback.
            await prisma.subscription.update({
              where: { id: sub.id },
              data: {
                status: 'pending_payment'
              }
            });

            // Initiate M-Pesa STK Push payment
            try {
              await subscriptionPaymentService.initiateSubscriptionPayment(sub.id);
              logger.info(`M-Pesa STK Push initiated for subscription ${sub.id} renewal`);
            } catch (paymentError: any) {
              logger.error(`Failed to initiate M-Pesa payment for subscription ${sub.id}: ${paymentError.message}`);
              // Subscription remains in pending_payment status for manual retry
            }
          } else {
            // Free plan - just extend the period
            const newPeriodEnd = new Date(sub.current_period_end!);
            if (sub.Plan.interval === 'monthly') {
              newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
            } else {
              newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
            }

            await prisma.subscription.update({
              where: { id: sub.id },
              data: {
                current_period_end: newPeriodEnd
              }
            });

            logger.info(`Extended free subscription ${sub.id} to ${newPeriodEnd.toISOString()}`);
          }
        } catch (error: any) {
          logger.error(`Error processing recurring billing for subscription ${sub.id}: ${error.message}`);
        }
      }

      // 4. Identify subscriptions expiring in exactly 3 days for notifications
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(now.getDate() + 3);

      const expiringSoon = await prisma.subscription.findMany({
        where: {
          status: { in: ['active', 'trialing'] },
          current_period_end: {
            gte: new Date(threeDaysFromNow.setHours(0,0,0,0)),
            lte: new Date(threeDaysFromNow.setHours(23,59,59,999))
          }
        },
        include: {
          users: true,
          Plan: true
        }
      });

      for (const sub of expiringSoon) {
        // Here you would integrate with your notification service (Email/SMS)
        const daysLeft = sub.status === 'trialing' ?
          Math.ceil((sub.trial_end!.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) :
          Math.ceil((sub.current_period_end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        logger.info(`Notification: ${sub.status === 'trialing' ? 'Trial' : 'Subscription'} for user ${sub.user_id} expires in ${daysLeft} days.`);
      }

    } catch (error: any) {
      logger.error(`Subscription worker error: ${error.message}`);
    }
  });
};
