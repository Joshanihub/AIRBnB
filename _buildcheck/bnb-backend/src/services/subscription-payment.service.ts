/**
 * Subscription Payment Service
 * Handles M-Pesa STK Push for recurring subscription billing
 */

import { PrismaClient, PaymentStatus } from '@prisma/client';
import axios from 'axios';
import { nanoid } from 'nanoid';
import { NotificationService } from './notification.service.js';
import { AuditService } from './audit.service.js';
import MpesaService from './mpesa.service.js';

const prisma = new PrismaClient();

interface MPesaCallbackPayload {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{
          Name: string;
          Value: string | number;
        }>;
      };
    };
  };
}

export class SubscriptionPaymentService {
  private notificationService = new NotificationService();
  private auditService = new AuditService();

  /**
   * Format phone number to M-Pesa format (254XXXXXXXXX)
   */
  private formatPhoneNumber(phone: string): string {
    // Remove any non-digit characters
    let cleaned = phone.replace(/\D/g, '');

    // Handle different formats
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1);
    } else if (cleaned.startsWith('+254')) {
      cleaned = cleaned.substring(1);
    } else if (cleaned.startsWith('254')) {
      // Already in correct format
    } else if (cleaned.length === 9) {
      cleaned = '254' + cleaned;
    }

    // Validate length
    if (cleaned.length !== 12 || !cleaned.startsWith('254')) {
      throw new Error('Invalid phone number format. Expected: 254XXXXXXXXX');
    }

    return cleaned;
  }

  /**
   * Initiate M-Pesa STK Push for subscription renewal
   */
  async initiateSubscriptionPayment(subscriptionId: number) {
    // Get subscription details
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        Plan: true,
        users: true
      }
    });

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    if (subscription.status !== 'pending_payment') {
      throw new Error(`Subscription is not in pending payment state. Current status: ${subscription.status}`);
    }

    // Check if payment already exists for this subscription period
    const existingPayment = await prisma.subscriptionPayment.findFirst({
      where: {
        subscription_id: subscriptionId,
        status: {
          in: [PaymentStatus.pending, PaymentStatus.paid]
        },
        created_at: {
          gte: subscription.current_period_start
        }
      }
    });

    if (existingPayment) {
      return {
        payment: existingPayment,
        mpesaResponse: {
          CheckoutRequestID: existingPayment.checkout_request_id,
          ResultDesc: 'Payment already initiated for this subscription period'
        }
      };
    }

    // Get user's phone number
    const user = subscription.users;
    if (!user.phone) {
      throw new Error('User phone number not found. Cannot process M-Pesa payment.');
    }

    const formattedPhone = this.formatPhoneNumber(user.phone);

    // Create subscription payment record
    const subscriptionPayment = await prisma.subscriptionPayment.create({
      data: {
        subscription_id: subscriptionId,
        amount: subscription.Plan.price,
        currency: subscription.Plan.currency,
        status: 'pending'
      }
    });

    // Initiate STK Push
    try {
      const stkResponse = await MpesaService.stkPush(
        formattedPhone,
        subscription.Plan.price,
        `Subscription-${subscriptionId}-${Date.now()}`
      );

      // Update payment with checkout request ID
      await prisma.subscriptionPayment.update({
        where: { id: subscriptionPayment.id },
        data: {
          checkout_request_id: stkResponse.CheckoutRequestID,
          status: PaymentStatus.pending
        }
      });

      // Log payment initiation
      await this.auditService.log({
        actorId: user.id.toString(),
        actorRole: user.role,
        action: 'CREATE',
        targetType: 'subscription_payment',
        targetId: subscriptionPayment.id.toString(),
        metadata: {
          subscriptionId: subscriptionId.toString(),
          amount: subscription.Plan.price.toString(),
          merchantRequestId: stkResponse.MerchantRequestID
        },
        ipAddress: '',
        userAgent: ''
      });

      return {
        payment: subscriptionPayment,
        mpesaResponse: stkResponse
      };
    } catch (error: any) {
      console.error('M-Pesa STK Push failed for subscription:', error);

      // Mark payment as failed
      await prisma.subscriptionPayment.update({
        where: { id: subscriptionPayment.id },
        data: {
          status: PaymentStatus.failed
        }
      });

      throw new Error('Failed to initiate subscription payment. Please try again.');
    }
  }

  /**
   * Handle M-Pesa callback for subscription payments
   */
  async handleSubscriptionPaymentCallback(payload: MPesaCallbackPayload) {
    const { stkCallback } = payload.Body;
    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback;

    // Find subscription payment by checkout request ID
    const subscriptionPayment = await prisma.subscriptionPayment.findUnique({
      where: { checkout_request_id: CheckoutRequestID },
      include: {
        subscription: {
          include: {
            Plan: true,
            users: true
          }
        }
      }
    });

    if (!subscriptionPayment) {
      console.warn(`Subscription payment not found for CheckoutRequestID: ${CheckoutRequestID}`);
      return { success: false, message: 'Subscription payment not found' };
    }

    // Check if already processed (idempotency)
    if (subscriptionPayment.status === PaymentStatus.paid || subscriptionPayment.status === PaymentStatus.failed) {
      console.log(`Subscription payment ${subscriptionPayment.id} already processed. Status: ${subscriptionPayment.status}`);
      return { success: true, message: 'Already processed' };
    }

    try {
      if (ResultCode === 0) {
        // Payment successful
        let mpesaReceiptNumber: string | undefined;

        if (CallbackMetadata?.Item) {
          const receiptItem = CallbackMetadata.Item.find(item => item.Name === 'MpesaReceiptNumber');

          mpesaReceiptNumber = receiptItem?.Value as string;
        }

        await prisma.$transaction(async (tx) => {
          const paymentUpdate = await tx.subscriptionPayment.updateMany({
            where: { id: subscriptionPayment.id, status: PaymentStatus.pending },
            data: {
              status: PaymentStatus.paid,
              mpesa_transaction_id: mpesaReceiptNumber || CheckoutRequestID,
              paid_at: new Date()
            }
          });

          if (paymentUpdate.count === 0) {
            return;
          }

          // Update subscription payment to PAID
          // Update subscription status and extend period exactly once after confirmed payment
          const subscription = subscriptionPayment.subscription;
          const previousPeriodEnd = new Date(subscription.current_period_end);
          const newPeriodEnd = new Date(previousPeriodEnd);
          if (subscription.Plan.interval === 'yearly') {
            newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
          } else {
            newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
          }

          await tx.subscription.update({
            where: { id: subscription.id },
            data: {
              status: 'active',
              current_period_start: previousPeriodEnd,
              current_period_end: newPeriodEnd,
              grace_period_end: null,
              updated_at: new Date()
            }
          });
        });

        // Notify user of successful renewal
        await this.notificationService.create({
          userId: subscriptionPayment.subscription.user_id.toString(),
          type: 'SUBSCRIPTION_RENEWED',
          title: 'Subscription Renewed',
          message: `Your ${subscriptionPayment.subscription.Plan.name} subscription has been renewed successfully.`,
          actionUrl: '/profile/subscription'
        });

        console.log(`Subscription payment ${subscriptionPayment.id} completed successfully. Receipt: ${mpesaReceiptNumber}`);
        return { success: true, message: 'Subscription payment processed successfully' };

      } else {
        // Payment failed
        const gracePeriodEnd = new Date();
        gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 7); // 7 days grace period

        await prisma.$transaction(async (tx) => {
          // Update subscription payment to FAILED
          await tx.subscriptionPayment.updateMany({
            where: { id: subscriptionPayment.id, status: PaymentStatus.pending },
            data: {
              status: PaymentStatus.failed
            }
          });

          // Set grace period for the subscription
          await tx.subscription.update({
            where: { id: subscriptionPayment.subscription.id },
            data: {
              grace_period_end: gracePeriodEnd
            }
          });
        });

        // Notify user of payment failure and grace period
        await this.notificationService.create({
          userId: subscriptionPayment.subscription.user_id.toString(),
          type: 'PAYMENT_FAILED',
          title: 'Subscription Renewal Failed',
          message: `Your subscription renewal payment failed. You have access until ${gracePeriodEnd.toDateString()}. Please update your payment method.`,
          actionUrl: '/profile/subscription'
        });

        console.log(`Subscription payment ${subscriptionPayment.id} failed. Grace period until ${gracePeriodEnd.toISOString()}. Reason: ${ResultDesc}`);
        return { success: true, message: 'Subscription payment failure recorded with grace period' };
      }
    } catch (error: any) {
      console.error('Error processing subscription payment callback:', error);
      throw error;
    }
  }

  /**
   * Retry failed subscription payment
   */
  async retrySubscriptionPayment(subscriptionId: number) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        SubscriptionPayment: {
          where: { status: 'failed' },
          orderBy: { created_at: 'desc' },
          take: 1
        }
      }
    });

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    if (subscription.status !== 'pending_payment') {
      throw new Error('Subscription is not in a retryable state');
    }

    // Check if there's a recent failed payment (within last 24 hours)
    const recentFailedPayment = subscription.SubscriptionPayment[0];
    if (!recentFailedPayment) {
      throw new Error('No failed payment found to retry');
    }

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    if (recentFailedPayment.created_at < oneDayAgo) {
      throw new Error('Failed payment is too old to retry. Please initiate a new payment.');
    }

    // Initiate new payment
    return this.initiateSubscriptionPayment(subscriptionId);
  }

  /**
   * Get subscription payment history
   */
  async getSubscriptionPayments(subscriptionId: number, userId: number) {
    // Verify ownership
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId }
    });

    if (!subscription || subscription.user_id !== userId) {
      throw new Error('Unauthorized to view subscription payments');
    }

    return prisma.subscriptionPayment.findMany({
      where: { subscription_id: subscriptionId },
      orderBy: { created_at: 'desc' }
    });
  }
}
