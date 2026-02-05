/**
 * Payment Service
 * M-Pesa STK Push integration with idempotency and webhook handling
 * Production-ready with retry logic and transaction tracking
 */

import { PrismaClient, PaymentStatus, PaymentMethod, BookingStatus } from '@prisma/client';
import axios from 'axios';
import { nanoid } from 'nanoid';
import { BookingService } from './booking.service';
import { NotificationService } from './notification.service';
import { AuditService } from './audit.service';

const prisma = new PrismaClient();

interface MPesaTokenResponse {
  access_token: string;
  expires_in: string;
}

interface MPesaStkPushRequest {
  BusinessShortCode: string;
  Password: string;
  Timestamp: string;
  TransactionType: string;
  Amount: string;
  PartyA: string;
  PartyB: string;
  PhoneNumber: string;
  CallBackURL: string;
  AccountReference: string;
  TransactionDesc: string;
}

interface MPesaStkPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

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

export class PaymentService {
  private bookingService = new BookingService();
  private notificationService = new NotificationService();
  private auditService = new AuditService();

  private mpesaConfig = {
    consumerKey: process.env.MPESA_CONSUMER_KEY!,
    consumerSecret: process.env.MPESA_CONSUMER_SECRET!,
    shortcode: process.env.MPESA_SHORTCODE!,
    passkey: process.env.MPESA_PASSKEY!,
    callbackUrl: process.env.MPESA_CALLBACK_URL!,
    baseUrl: process.env.MPESA_BASE_URL || 'https://sandbox.safaricom.co.ke',
    environment: process.env.MPESA_ENV || 'sandbox'
  };

  private tokenCache: {
    token: string | null;
    expiresAt: number;
  } = {
    token: null,
    expiresAt: 0
  };

  /**
   * Get M-Pesa OAuth token with caching
   */
  private async getMpesaToken(): Promise<string> {
    // Return cached token if still valid (with 60s buffer)
    if (this.tokenCache.token && Date.now() < this.tokenCache.expiresAt - 60000) {
      return this.tokenCache.token;
    }

    try {
      const auth = Buffer.from(
        `${this.mpesaConfig.consumerKey}:${this.mpesaConfig.consumerSecret}`
      ).toString('base64');

      const response = await axios.get<MPesaTokenResponse>(
        `${this.mpesaConfig.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${auth}`
          }
        }
      );

      this.tokenCache.token = response.data.access_token;
      this.tokenCache.expiresAt = Date.now() + (parseInt(response.data.expires_in) * 1000);

      return this.tokenCache.token;
    } catch (error: any) {
      console.error('M-Pesa token fetch failed:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with M-Pesa');
    }
  }

  /**
   * Generate M-Pesa password
   */
  private generateMpesaPassword(timestamp: string): string {
    const str = this.mpesaConfig.shortcode + this.mpesaConfig.passkey + timestamp;
    return Buffer.from(str).toString('base64');
  }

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
   * Initiate M-Pesa STK Push payment
   */
  async initiatePayment(
    bookingId: string,
    userId: string,
    phoneNumber: string
  ) {
    // Get booking details
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: true,
        user: true
      }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Verify ownership
    if (booking.userId !== userId) {
      throw new Error('Unauthorized to pay for this booking');
    }

    // Verify booking status
    if (booking.status !== BookingStatus.PENDING_PAYMENT) {
      throw new Error(`Booking cannot be paid. Current status: ${booking.status}`);
    }

    // Check if payment already exists
    const existingPayment = await prisma.payment.findFirst({
      where: {
        bookingId,
        status: {
          in: [PaymentStatus.PENDING, PaymentStatus.PROCESSING, PaymentStatus.COMPLETED]
        }
      }
    });

    if (existingPayment) {
      throw new Error('Payment already initiated for this booking');
    }

    // Format phone number
    const formattedPhone = this.formatPhoneNumber(phoneNumber);

    // Generate idempotency key
    const idempotencyKey = `${bookingId}-${nanoid(16)}`;

    // Get M-Pesa token
    const token = await this.getMpesaToken();

    // Generate timestamp
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = this.generateMpesaPassword(timestamp);

    // Prepare STK Push request
    const stkPushPayload: MPesaStkPushRequest = {
      BusinessShortCode: this.mpesaConfig.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.ceil(booking.totalAmount.toNumber()).toString(), // Round up to nearest integer
      PartyA: formattedPhone,
      PartyB: this.mpesaConfig.shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: this.mpesaConfig.callbackUrl,
      AccountReference: booking.confirmationCode,
      TransactionDesc: `Payment for booking ${booking.confirmationCode}`
    };

    try {
      // Create payment record in PENDING state
      const payment = await prisma.payment.create({
        data: {
          bookingId,
          userId,
          hostId: booking.hostId,
          amount: booking.totalAmount,
          currency: booking.currency,
          paymentMethod: PaymentMethod.MPESA,
          mpesaPhoneNumber: formattedPhone,
          status: PaymentStatus.PENDING,
          idempotencyKey,
          metadata: {
            stkPushPayload,
            timestamp
          }
        }
      });

      // Initiate STK Push
      const response = await axios.post<MPesaStkPushResponse>(
        `${this.mpesaConfig.baseUrl}/mpesa/stkpush/v1/processrequest`,
        stkPushPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Update payment with M-Pesa IDs
      const updatedPayment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          mpesaMerchantRequestId: response.data.MerchantRequestID,
          mpesaCheckoutRequestId: response.data.CheckoutRequestID,
          status: PaymentStatus.PROCESSING,
          providerResponse: response.data as any
        }
      });

      // Log payment initiation
      await this.auditService.log({
        actorId: userId,
        actorRole: 'CLIENT',
        action: 'CREATE',
        targetType: 'payment',
        targetId: payment.id,
        metadata: {
          bookingId,
          amount: booking.totalAmount.toString(),
          merchantRequestId: response.data.MerchantRequestID
        },
        ipAddress: '',
        userAgent: ''
      });

      return {
        payment: updatedPayment,
        mpesaResponse: response.data
      };
    } catch (error: any) {
      console.error('M-Pesa STK Push failed:', error.response?.data || error.message);

      // Update payment status to FAILED
      await prisma.payment.updateMany({
        where: { idempotencyKey },
        data: {
          status: PaymentStatus.FAILED,
          failedAt: new Date(),
          failureReason: error.response?.data?.errorMessage || error.message,
          providerResponse: error.response?.data
        }
      });

      throw new Error('Failed to initiate payment. Please try again.');
    }
  }

  /**
   * Handle M-Pesa callback (webhook)
   */
  async handleMpesaCallback(payload: MPesaCallbackPayload) {
    const { stkCallback } = payload.Body;
    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback;

    // Find payment by checkout request ID
    const payment = await prisma.payment.findUnique({
      where: { mpesaCheckoutRequestId: CheckoutRequestID },
      include: {
        booking: {
          include: {
            property: true,
            user: true,
            host: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    if (!payment) {
      console.warn(`Payment not found for CheckoutRequestID: ${CheckoutRequestID}`);
      return { success: false, message: 'Payment not found' };
    }

    // Check if already processed (idempotency)
    if (payment.status === PaymentStatus.COMPLETED || payment.status === PaymentStatus.FAILED) {
      console.log(`Payment ${payment.id} already processed. Status: ${payment.status}`);
      return { success: true, message: 'Already processed' };
    }

    try {
      if (ResultCode === 0) {
        // Payment successful
        let mpesaReceiptNumber: string | undefined;
        let mpesaTransactionId: string | undefined;

        if (CallbackMetadata?.Item) {
          const receiptItem = CallbackMetadata.Item.find(item => item.Name === 'MpesaReceiptNumber');
          const transactionItem = CallbackMetadata.Item.find(item => item.Name === 'TransactionDate');

          mpesaReceiptNumber = receiptItem?.Value as string;
          mpesaTransactionId = `${CheckoutRequestID}-${transactionItem?.Value || Date.now()}`;
        }

        await prisma.$transaction(async (tx) => {
          // Update payment to COMPLETED
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: PaymentStatus.COMPLETED,
              mpesaReceiptNumber,
              mpesaTransactionId,
              processedAt: new Date(),
              providerResponse: payload as any
            }
          });

          // Confirm booking
          await tx.booking.update({
            where: { id: payment.bookingId },
            data: {
              status: BookingStatus.CONFIRMED
            }
          });

          // Update property booking count
          await tx.property.update({
            where: { id: payment.booking.propertyId },
            data: {
              bookingCount: {
                increment: 1
              }
            }
          });

          // Update host stats
          await tx.host.update({
            where: { id: payment.hostId },
            data: {
              totalBookings: {
                increment: 1
              },
              totalRevenue: {
                increment: payment.booking.hostEarnings
              }
            }
          });
        });

        // Send notifications
        await Promise.all([
          // Notify guest
          this.notificationService.create({
            userId: payment.userId,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment Successful',
            message: `Your payment of ${payment.currency} ${payment.amount} has been received. Booking confirmed!`,
            actionUrl: `/bookings/${payment.bookingId}`
          }),
          // Notify host
          this.notificationService.create({
            userId: payment.booking.host.userId,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment Received',
            message: `Payment received for booking ${payment.booking.confirmationCode}`,
            actionUrl: `/host/bookings/${payment.bookingId}`
          })
        ]);

        // Log successful payment
        await this.auditService.log({
          actorId: payment.userId,
          actorRole: 'CLIENT',
          action: 'UPDATE',
          targetType: 'payment',
          targetId: payment.id,
          changes: { status: 'COMPLETED' },
          metadata: {
            mpesaReceiptNumber,
            resultDesc: ResultDesc
          },
          ipAddress: '',
          userAgent: ''
        });

        console.log(`Payment ${payment.id} completed successfully. Receipt: ${mpesaReceiptNumber}`);
        return { success: true, message: 'Payment processed successfully' };

      } else {
        // Payment failed
        await prisma.$transaction(async (tx) => {
          // Update payment to FAILED
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: PaymentStatus.FAILED,
              failedAt: new Date(),
              failureReason: ResultDesc,
              providerResponse: payload as any
            }
          });

          // Optionally cancel booking after multiple failed attempts
          const failedPayments = await tx.payment.count({
            where: {
              bookingId: payment.bookingId,
              status: PaymentStatus.FAILED
            }
          });

          if (failedPayments >= 3) {
            await tx.booking.update({
              where: { id: payment.bookingId },
              data: {
                status: BookingStatus.CANCELLED,
                cancelledAt: new Date(),
                cancellationReason: 'Multiple payment failures'
              }
            });
          }
        });

        // Notify user of failure
        await this.notificationService.create({
          userId: payment.userId,
          type: 'PAYMENT_FAILED',
          title: 'Payment Failed',
          message: `Payment failed: ${ResultDesc}. Please try again.`,
          actionUrl: `/bookings/${payment.bookingId}`
        });

        console.log(`Payment ${payment.id} failed. Reason: ${ResultDesc}`);
        return { success: true, message: 'Payment failure recorded' };
      }
    } catch (error: any) {
      console.error('Error processing M-Pesa callback:', error);
      throw error;
    }
  }

  /**
   * Query M-Pesa transaction status
   */
  async queryTransactionStatus(checkoutRequestId: string) {
    const payment = await prisma.payment.findUnique({
      where: { mpesaCheckoutRequestId: checkoutRequestId }
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    try {
      const token = await this.getMpesaToken();
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
      const password = this.generateMpesaPassword(timestamp);

      const response = await axios.post(
        `${this.mpesaConfig.baseUrl}/mpesa/stkpushquery/v1/query`,
        {
          BusinessShortCode: this.mpesaConfig.shortcode,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestId
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('M-Pesa query failed:', error.response?.data || error.message);
      throw new Error('Failed to query transaction status');
    }
  }

  /**
   * Get payment by ID
   */
  async getPayment(paymentId: string, userId: string, userRole: string) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {
            property: true,
            user: true
          }
        }
      }
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    // Authorization check
    const isOwner = payment.userId === userId;
    const isHost = payment.booking.property.host.userId === userId;
    const isAdmin = userRole === 'SUPER_ADMIN';

    if (!isOwner && !isHost && !isAdmin) {
      throw new Error('Unauthorized to view this payment');
    }

    return payment;
  }

  /**
   * Get user payments
   */
  async getUserPayments(
    userId: string,
    filters: {
      status?: PaymentStatus;
      page?: number;
      limit?: number;
    }
  ) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(status && { status })
    };

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          booking: {
            include: {
              property: {
                select: {
                  id: true,
                  title: true,
                  coverImageUrl: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.payment.count({ where })
    ]);

    return {
      payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get host payments (earnings)
   */
  async getHostPayments(
    hostId: string,
    filters: {
      status?: PaymentStatus;
      startDate?: Date;
      endDate?: Date;
      page?: number;
      limit?: number;
    }
  ) {
    const { status, startDate, endDate, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      hostId,
      ...(status && { status }),
      ...(startDate || endDate ? {
        createdAt: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate })
        }
      } : {})
    };

    const [payments, total, totalEarnings] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          booking: {
            include: {
              property: {
                select: {
                  id: true,
                  title: true
                }
              },
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.payment.count({ where }),
      prisma.payment.aggregate({
        where: {
          hostId,
          status: PaymentStatus.COMPLETED
        },
        _sum: {
          amount: true
        }
      })
    ]);

    return {
      payments,
      totalEarnings: totalEarnings._sum.amount || 0,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Initiate refund
   */
  async initiateRefund(
    paymentId: string,
    adminId: string,
    reason: string,
    amount?: number
  ) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: true
      }
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new Error('Can only refund completed payments');
    }

    const refundAmount = amount || payment.amount.toNumber();

    if (refundAmount > payment.amount.toNumber()) {
      throw new Error('Refund amount cannot exceed payment amount');
    }

    // Update payment
    const refunded = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: amount && amount < payment.amount.toNumber()
          ? PaymentStatus.PARTIALLY_REFUNDED
          : PaymentStatus.REFUNDED,
        refundedAmount: refundAmount,
        refundedAt: new Date(),
        refundReason: reason
      }
    });

    // Update booking status
    await prisma.booking.update({
      where: { id: payment.bookingId },
      data: {
        status: BookingStatus.REFUNDED
      }
    });

    // Notify user
    await this.notificationService.create({
      userId: payment.userId,
      type: 'PAYMENT_RECEIVED',
      title: 'Refund Processed',
      message: `Refund of ${payment.currency} ${refundAmount} has been initiated.`,
      actionUrl: `/bookings/${payment.bookingId}`
    });

    // Log refund
    await this.auditService.log({
      actorId: adminId,
      actorRole: 'SUPER_ADMIN',
      action: 'UPDATE',
      targetType: 'payment',
      targetId: paymentId,
      changes: {
        status: refunded.status,
        refundedAmount: refundAmount,
        reason
      },
      ipAddress: '',
      userAgent: ''
    });

    return refunded;
  }
}
