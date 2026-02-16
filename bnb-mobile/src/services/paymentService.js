import { paymentsAPI } from './api';

export const paymentService = {
  // Initiate M-Pesa payment
  initiateMpesaPayment: async (paymentData, token) => {
    try {
      const response = await paymentsAPI.initiateMpesa(paymentData, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Initiate card payment
  initiateCardPayment: async (paymentData, token) => {
    try {
      const response = await paymentsAPI.initiateCard(paymentData, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Verify payment status
  verifyPayment: async (paymentId, token) => {
    try {
      const response = await paymentsAPI.verifyPayment(paymentId, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Process payment for booking
  processBookingPayment: async (bookingData, paymentMethod, token) => {
    try {
      const paymentData = {
        booking_id: bookingData.id,
        amount: bookingData.total,
        payment_method: paymentMethod,
        currency: bookingData.currency || 'KES', // Use booking currency or default to Kenyan Shillings
        callback_url: 'https://your-app.com/payment/callback'
      };

      if (paymentMethod === 'mpesa') {
        paymentData.phone_number = bookingData.phone_number;
        return await paymentService.initiateMpesaPayment(paymentData, token);
      } else if (paymentMethod === 'card') {
        paymentData.card_token = bookingData.card_token;
        return await paymentService.initiateCardPayment(paymentData, token);
      } else {
        throw new Error('Invalid payment method');
      }
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Format payment amount for display
  formatAmount: (amount, currency = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  },

  // Validate payment data
  validatePaymentData: (paymentData) => {
    const errors = [];

    if (!paymentData.amount || paymentData.amount <= 0) {
      errors.push('Valid amount is required');
    }

    if (!paymentData.payment_method) {
      errors.push('Payment method is required');
    }

    if (paymentData.payment_method === 'mpesa' && !paymentData.phone_number) {
      errors.push('Phone number is required for M-Pesa payments');
    }

    if (paymentData.payment_method === 'card' && !paymentData.card_token) {
      errors.push('Card details are required for card payments');
    }

    return errors;
  },

  // Get payment status description
  getPaymentStatusDescription: (status) => {
    const statusDescriptions = {
      pending: 'Payment is being processed',
      completed: 'Payment completed successfully',
      failed: 'Payment failed. Please try again',
      cancelled: 'Payment was cancelled',
      refunded: 'Payment has been refunded'
    };

    return statusDescriptions[status] || 'Unknown payment status';
  }
};
