import supabaseAdmin from '../config/supabase.js';
import logger from '../utils/logger.js';

export interface InitiateMpesaPaymentInput {
  booking_id: number;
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
  async getPayment(paymentId: number): Promise<any> {
    try {
      const { data: payment, error } = await supabaseAdmin
        .from('payments')
        .select(
          `
          *,
          bookings(id, user_id, room_id, check_in, check_out, total_amount),
          users:bookings(users(id, name, email, phone))
        `
        )
        .eq('id', paymentId)
        .single();

      if (error || !payment) {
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
      const { data: payment, error } = await supabaseAdmin
        .from('payments')
        .select(`
          *,
          bookings(id, user_id, room_id, check_in, check_out, total_amount)
        `)
        .eq('checkout_request_id', checkoutRequestId)
        .single();

      if (error || !payment) {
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
  async getPaymentsByBooking(bookingId: number): Promise<any[]> {
    try {
      const { data: payments, error } = await supabaseAdmin
        .from('payments')
        .select(`
          *,
          bookings(id, user_id, total_amount)
        `)
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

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
  async initiateMpesaPayment(input: InitiateMpesaPaymentInput, userId: number): Promise<any> {
    try {
      // Validate phone number
      if (!this.validatePhoneNumber(input.phone)) {
        throw new Error(
          'Invalid phone number format. Use +254XXXXXXXXX, 254XXXXXXXXX, or 07XXXXXXXXX for Kenya'
        );
      }

      // Get booking details
      const { data: booking, error: bookingError } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id, room_id, total_amount, status')
        .eq('id', input.booking_id)
        .single();

      if (bookingError || !booking) {
        throw new Error(`Booking ${input.booking_id} not found`);
      }

      // Verify user owns this booking
      if (booking.user_id !== userId) {
        throw new Error('Unauthorized: You do not own this booking');
      }

      // Check if booking is still pending
      if (booking.status !== 'pending') {
        throw new Error(`Cannot pay for booking with status: ${booking.status}`);
      }

      // Check for existing paid payment
      const { data: existingPayments } = await supabaseAdmin
        .from('payments')
        .select('id, status')
        .eq('booking_id', input.booking_id)
        .in('status', ['paid', 'processing']);

      if (existingPayments && existingPayments.length > 0) {
        throw new Error('This booking already has a payment in progress or completed');
      }

      // Create checkout request ID
      const checkoutRequestId = this.generateCheckoutRequestId();
      const amount = input.amount || booking.total_amount;

      // Validate amount
      if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
      }

      // Create payment record
      const { data: payment, error: paymentError } = await supabaseAdmin
        .from('payments')
        .insert({
          booking_id: input.booking_id,
          mpesa_transaction_id: null,
          checkout_request_id: checkoutRequestId,
          amount,
          status: 'pending',
        })
        .select('*')
        .single();

      if (paymentError) {
        throw paymentError;
      }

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
      const { data: payment, error: getError } = await supabaseAdmin
        .from('payments')
        .select('*')
        .eq('checkout_request_id', checkout_request_id)
        .single();

      if (getError || !payment) {
        throw new Error(`Payment not found for checkout ID: ${checkout_request_id}`);
      }

      // Update payment status
      const updateData: any = {
        status,
        mpesa_transaction_id: mpesa_transaction_id || null,
      };

      if (status === 'paid') {
        updateData.paid_at = new Date().toISOString();

        // Update booking status to confirmed
        const { error: bookingError } = await supabaseAdmin
          .from('bookings')
          .update({ status: 'confirmed' })
          .eq('id', payment.booking_id);

        if (bookingError) {
          logger.error(`Failed to confirm booking: ${bookingError.message}`);
        }
      } else if (status === 'failed' || status === 'cancelled') {
        updateData.error_message = error_message || null;
      }

      const { data: updatedPayment, error: updateError } = await supabaseAdmin
        .from('payments')
        .update(updateData)
        .eq('id', payment.id)
        .select('*')
        .single();

      if (updateError) {
        throw updateError;
      }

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
  async isBookingPaid(bookingId: number): Promise<boolean> {
    try {
      const { data: payment, error } = await supabaseAdmin
        .from('payments')
        .select('id, status')
        .eq('booking_id', bookingId)
        .eq('status', 'paid')
        .single();

      return !error && !!payment;
    } catch (err) {
      logger.error(`Check booking payment failed: ${err}`);
      return false;
    }
  }

  /**
   * Generate invoice data
   */
  async generateInvoice(paymentId: number): Promise<any> {
    try {
      const { data: payment, error: paymentError } = await supabaseAdmin
        .from('payments')
        .select(
          `
          *,
          bookings(id, user_id, room_id, check_in, check_out, total_amount),
          users:bookings(users(id, name, email, phone))
        `
        )
        .eq('id', paymentId)
        .single();

      if (paymentError || !payment) {
        throw new Error(`Payment not found`);
      }

      return {
        invoice_number: `INV-${String(paymentId).padStart(8, '0')}`,
        invoice_date: new Date().toISOString().split('T')[0],
        payment_id: payment.id,
        booking_id: payment.booking_id,
        amount: payment.amount,
        status: payment.status,
        payment_method: 'M-Pesa',
        checkout_request_id: payment.checkout_request_id,
        mpesa_transaction_id: payment.mpesa_transaction_id,
        paid_at: payment.paid_at,
        booking_details: payment.bookings,
      };
    } catch (err) {
      logger.error(`Generate invoice failed: ${err}`);
      throw err;
    }
  }

  /**
   * Simulate M-Pesa payment (for testing/demo)
   */
  async simulateMpesaPayment(checkoutRequestId: string, success: boolean = true): Promise<any> {
    try {
      const callbackData: MpesaCallbackData = {
        checkout_request_id: checkoutRequestId,
        status: success ? 'paid' : 'failed',
        mpesa_transaction_id: success ? `MPESAxxx${Date.now()}` : undefined,
        error_message: success ? undefined : 'User cancelled the transaction',
      };

      return this.handleMpesaCallback(callbackData);
    } catch (err) {
      logger.error(`Simulate M-Pesa payment failed: ${err}`);
      throw err;
    }
  }
}

export default new PaymentsService();
