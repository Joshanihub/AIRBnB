import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

export interface InitiateMpesaPaymentInput {
  booking_id: string;
  phone: string;
  amount?: number;
}

export interface MpesaCallbackData {
  checkout_request_id: string;
  status: 'paid' | 'failed' | 'cancelled';
  mpesa_transaction_id?: string;
  error_message?: string;
}

class PaymentsService {
  /**
   * Get payment by ID
   */
  async getPayment(paymentId: string): Promise<any> {
    try {
      const payment = await prisma.payments.findUnique({
        where: { id: paymentId },
        include: {
          bookings: {
            select: {
              id: true,
              guest_id: true,
              room_id: true,
              check_in: true,
              check_out: true,
              total_price: true,
            },
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      if (!payment) {
        throw new Error(`Payment ${paymentId} not found`);
      }

      return payment;
    } catch (err) {
      logger.error(`Get payment failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get payment by checkout request ID
   */
  async getPaymentByCheckoutRequestId(checkoutRequestId: string): Promise<any> {
    try {
      const payment = await prisma.payments.findFirst({
        where: { provider_ref: checkoutRequestId },
        include: {
          bookings: {
            select: {
              id: true,
              guest_id: true,
              room_id: true,
              check_in: true,
              check_out: true,
              total_price: true,
            },
          },
        },
      });

      if (!payment) {
        throw new Error(`Payment with checkout ID ${checkoutRequestId} not found`);
      }

      return payment;
    } catch (err) {
      logger.error(`Get payment by checkout ID failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get payments for a booking
   */
  async getPaymentsByBooking(bookingId: string): Promise<any[]> {
    try {
      const payments = await prisma.payments.findMany({
        where: { booking_id: bookingId },
        include: {
          bookings: {
            select: {
              id: true,
              guest_id: true,
              total_price: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      });

      return payments || [];
    } catch (err) {
      logger.error(`Get payments by booking failed: ${err}`);
      throw err;
    }
  }

  /**
   * Generate unique checkout request ID
   */
  private generateCheckoutRequestId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `CHK${timestamp}${random}`;
  }

  /**
   * Validate M-Pesa phone number (Kenya format)
   */
  private validatePhoneNumber(phone: string): boolean {
    // Remove spaces and special characters
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');

    // Accept: +254XXXXXXXXX, 254XXXXXXXXX, 07XXXXXXXXX
    const validPatterns = [
      /^\+254\d{9}$/, // +254XXXXXXXXX
      /^254\d{9}$/, // 254XXXXXXXXX
      /^07\d{8}$/, // 07XXXXXXXXX (Kenya format)
    ];

    return validPatterns.some((pattern) => pattern.test(cleaned));
  }

  /**
   * Initiate M-Pesa payment
   */
  async initiateMpesaPayment(input: InitiateMpesaPaymentInput, user_id: string): Promise<any> {
    try {
      // Validate phone number
      if (!this.validatePhoneNumber(input.phone)) {
        throw new Error(
          'Invalid phone number format. Use +254XXXXXXXXX, 254XXXXXXXXX, or 07XXXXXXXXX for Kenya'
        );
      }

      // Get booking details
      const booking = await prisma.bookings.findUnique({
        where: { id: input.booking_id },
        select: {
          id: true,
          guest_id: true,
          room_id: true,
          total_price: true,
          status: true,
        },
      });

      if (!booking) {
        throw new Error(`Booking ${input.booking_id} not found`);
      }

      // Verify user owns this booking
      if (booking.guest_id !== user_id) {
        throw new Error('Unauthorized: You do not own this booking');
      }

      // Check if booking is still pending
      if (booking.status !== 'PENDING') {
        throw new Error(`Cannot pay for booking with status: ${booking.status}`);
      }

      // Check for existing paid payment
      const existingPayments = await prisma.payments.findMany({
        where: {
          booking_id: input.booking_id,
          status: { in: ['COMPLETED', 'SUCCESS'] },
        },
        select: { id: true, status: true },
      });

      if (existingPayments && existingPayments.length > 0) {
        throw new Error('This booking already has a payment in progress or completed');
      }

      // Create checkout request ID
      const checkoutRequestId = this.generateCheckoutRequestId();
      const amount = input.amount || Number(booking.total_price);

      // Validate amount
      if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
      }

      // Create payment record
      const payment = await prisma.payments.create({
        data: {
          id: crypto.randomUUID(),
          booking_id: input.booking_id,
          user_id,
          amount,
          currency: 'KES',
          method: 'MPESA',
          status: 'PENDING',
          provider_ref: checkoutRequestId,
          created_at: new Date(),
          updated_at: new Date(),
        },
      });

      logger.info(`M-Pesa payment initiated: ID=${payment.id}, Booking=${input.booking_id}, Amount=${amount}`);

      // In production, you would call the actual M-Pesa API here
      // For now, return a response indicating the payment was created
      return {
        ...payment,
        checkout_request_id: checkoutRequestId,
        message: 'Payment initiated. In production, M-Pesa would send STK push to the customer.',
        test_mode: true,
      };
    } catch (err) {
      logger.error(`Initiate M-Pesa payment failed: ${err}`);
      throw err;
    }
  }

  /**
   * Handle M-Pesa callback
   */
  async handleMpesaCallback(callbackData: MpesaCallbackData): Promise<any> {
    try {
      const { checkout_request_id, status, mpesa_transaction_id, error_message } = callbackData;

      // Get the payment record
      const payment = await prisma.payments.findFirst({
        where: { provider_ref: checkout_request_id },
      });

      if (!payment) {
        throw new Error(`Payment not found for checkout ID: ${checkout_request_id}`);
      }

      // Map status to PaymentStatus enum
      let paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'SUCCESS' = 'PENDING';
      if (status === 'paid') {
        paymentStatus = 'COMPLETED';
      } else if (status === 'failed' || status === 'cancelled') {
        paymentStatus = 'FAILED';
      }

      // Update payment status
      const updateData: any = {
        status: paymentStatus,
      };

      if (mpesa_transaction_id) {
        updateData.providerRef = mpesa_transaction_id;
      }

      // If paid, update booking status to confirmed
      if (status === 'paid') {
        await prisma.bookings.update({
          where: { id: payment.booking_id },
          data: { status: 'CONFIRMED', payment_status: 'COMPLETED', updated_at: new Date() },
        });
      }

      const updatedPayment = await prisma.payments.update({
        where: { id: payment.id },
        data: updateData,
      });

      logger.info(
        `M-Pesa callback processed: PaymentID=${payment.id}, Status=${status}, TransactionID=${mpesa_transaction_id}`
      );

      return updatedPayment;
    } catch (err) {
      logger.error(`Handle M-Pesa callback failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get payment status
   */
  async getPaymentStatus(checkoutRequestId: string): Promise<any> {
    try {
      const payment = await this.getPaymentByCheckoutRequestId(checkoutRequestId);
      return {
        id: payment.id,
        status: payment.status,
        amount: payment.amount,
        checkout_request_id: checkoutRequestId,
        mpesa_transaction_id: payment.mpesa_transaction_id,
        paid_at: payment.paid_at,
        created_at: payment.created_at,
      };
    } catch (err) {
      logger.error(`Get payment status failed: ${err}`);
      throw err;
    }
  }

  /**
   * Check if booking has been paid
   */
  async isBookingPaid(bookingId: string): Promise<boolean> {
    try {
      const payment = await prisma.payments.findFirst({
        where: {
          booking_id: bookingId,
          status: { in: ['COMPLETED', 'SUCCESS'] },
        },
        select: { id: true, status: true },
      });

      return !!payment;
    } catch (err) {
      logger.error(`Check booking payment failed: ${err}`);
      return false;
    }
  }

  /**
   * Generate invoice data
   */
  async generateInvoice(paymentId: string): Promise<any> {
    try {
      const payment = await prisma.payments.findUnique({
        where: { id: paymentId },
        include: {
          bookings: {
            select: {
              id: true,
              guest_id: true,
              room_id: true,
              check_in: true,
              check_out: true,
              total_price: true,
            },
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      if (!payment) {
        throw new Error(`Payment not found`);
      }

      return {
        invoice_number: `INV-${String(paymentId).padStart(8, '0')}`,
        invoice_date: new Date().toISOString().split('T')[0],
        payment_id: payment.id,
        booking_id: payment.booking_id,
        amount: payment.amount,
        status: payment.status,
        payment_method: payment.method,
        checkout_request_id: payment.provider_ref,
        mpesa_transaction_id: payment.provider_ref,
        paid_at: payment.updated_at,
        booking_details: payment.bookings,
        user_details: payment.users,
      };
    } catch (err) {
      logger.error(`Generate invoice failed: ${err}`);
      throw err;
    }
  }


}

export default new PaymentsService();
