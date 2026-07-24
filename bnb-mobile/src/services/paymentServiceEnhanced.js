/**
 * Enhanced Payment Service with Full Feature Parity
 * Includes M-Pesa, card payments, payment status tracking, refunds
 */

import { paymentsAPI } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';import { Colors } from '../constants/colors';


const PAYMENT_STATUS_KEY = 'payment_status_';

export const paymentServiceEnhanced = {
  // Initiate M-Pesa payment with enhanced features
  initiateMpesaPayment: async (paymentData, token) => {
    try {
      const response = await paymentsAPI.initiateMpesa(paymentData, token);
      
      // Store payment status for tracking
      await paymentServiceEnhanced.storePaymentStatus(response.data.paymentId, 'pending');
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Initiate card payment with 3D Secure support
  initiateCardPayment: async (paymentData, token) => {
    try {
      const response = await paymentsAPI.initiateCard(paymentData, token);
      
      // Store payment status for tracking
      await paymentServiceEnhanced.storePaymentStatus(response.data.paymentId, 'pending');
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Verify payment status with real-time updates
  verifyPayment: async (paymentId, token) => {
    try {
      const response = await paymentsAPI.verifyPayment(paymentId, token);
      const status = response.data.status;
      
      // Update stored status
      await paymentServiceEnhanced.updatePaymentStatus(paymentId, status);
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Process payment for booking with multiple payment methods
  processBookingPayment: async (bookingData, paymentMethod, token) => {
    try {
      const paymentData = {
        booking_id: bookingData.id,
        amount: bookingData.total,
        payment_method: paymentMethod,
        currency: bookingData.currency || 'KES',
        callback_url: 'https://your-app.com/payment/callback',
        customer_email: bookingData.customer_email,
        customer_phone: bookingData.customer_phone,
        description: `Payment for booking #${bookingData.id}`,
        metadata: {
          booking_id: bookingData.id,
          property_id: bookingData.property_id,
          guest_count: bookingData.guest_count,
          check_in: bookingData.check_in,
          check_out: bookingData.check_out
        }
      };

      if (paymentMethod === 'mpesa') {
        paymentData.phone_number = bookingData.phone_number;
        return await paymentServiceEnhanced.initiateMpesaPayment(paymentData, token);
      } else if (paymentMethod === 'card') {
        paymentData.card_token = bookingData.card_token;
        paymentData.save_card = bookingData.save_card || false;
        return await paymentServiceEnhanced.initiateCardPayment(paymentData, token);
      } else {
        throw new Error('Invalid payment method');
      }
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get payment history with filtering
  getPaymentHistory: async (userId, token, filters = {}) => {
    try {
      const response = await paymentsAPI.getPaymentHistory(userId, token, filters);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Request refund
  requestRefund: async (paymentId, reason, token) => {
    try {
      const response = await paymentsAPI.requestRefund(paymentId, reason, token);
      
      // Update payment status
      await paymentServiceEnhanced.updatePaymentStatus(paymentId, 'refund_requested');
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Store payment status locally
  storePaymentStatus: async (paymentId, status) => {
    try {
      const key = `${PAYMENT_STATUS_KEY}${paymentId}`;
      const data = {
        paymentId,
        status,
        timestamp: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      };
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to store payment status:', error);
    }
  },

  // Update payment status
  updatePaymentStatus: async (paymentId, status) => {
    try {
      const key = `${PAYMENT_STATUS_KEY}${paymentId}`;
      const existing = await AsyncStorage.getItem(key);
      
      const data = existing ? JSON.parse(existing) : {};
      data.status = status;
      data.lastUpdated = new Date().toISOString();
      
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to update payment status:', error);
    }
  },

  // Get stored payment status
  getPaymentStatus: async (paymentId) => {
    try {
      const key = `${PAYMENT_STATUS_KEY}${paymentId}`;
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn('Failed to get payment status:', error);
      return null;
    }
  },

  // Clear payment status
  clearPaymentStatus: async (paymentId) => {
    try {
      const key = `${PAYMENT_STATUS_KEY}${paymentId}`;
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.warn('Failed to clear payment status:', error);
    }
  },

  // Format payment amount with currency
  formatAmount: (amount, currency = 'KES') => {
    const formatters = {
      'KES': new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }),
      'USD': new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
      'EUR': new Intl.NumberFormat('en-EU', { style: 'currency', currency: 'EUR' }),
      'GBP': new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })
    };

    return formatters[currency] 
      ? formatters[currency].format(amount)
      : `${currency} ${amount.toFixed(2)}`;
  },

  // Enhanced payment validation
  validatePaymentData: (paymentData) => {
    const errors = [];

    if (!paymentData.amount || paymentData.amount <= 0) {
      errors.push('Valid amount is required');
    }

    if (!paymentData.payment_method) {
      errors.push('Payment method is required');
    }

    if (paymentData.payment_method === 'mpesa') {
      if (!paymentData.phone_number) {
        errors.push('Phone number is required for M-Pesa payments');
      } else if (!/^\+?[0-9]{10,15}$/.test(paymentData.phone_number)) {
        errors.push('Invalid phone number format');
      }
    }

    if (paymentData.payment_method === 'card') {
      if (!paymentData.card_token && (!paymentData.card_number || !paymentData.expiry || !paymentData.cvv)) {
        errors.push('Complete card details are required for card payments');
      }
    }

    if (!paymentData.customer_email && !paymentData.customer_phone) {
      errors.push('Customer email or phone number is required');
    }

    return errors;
  },

  // Get payment status description with enhanced details
  getPaymentStatusDescription: (status) => {
    const statusDescriptions = {
      pending: {
        text: 'Payment is being processed',
        color: Colors.warning,
        icon: 'clock'
      },
      processing: {
        text: 'Payment is being verified',
        color: Colors.info,
        icon: 'refresh'
      },
      completed: {
        text: 'Payment completed successfully',
        color: '#10B981',
        icon: 'check-circle'
      },
      failed: {
        text: 'Payment failed. Please try again',
        color: Colors.error,
        icon: 'x-circle'
      },
      cancelled: {
        text: 'Payment was cancelled',
        color: '#6B7280',
        icon: 'x-circle'
      },
      refunded: {
        text: 'Payment has been refunded',
        color: '#8B5CF6',
        icon: 'arrow-left'
      },
      refund_requested: {
        text: 'Refund request submitted',
        color: Colors.warning,
        icon: 'clock'
      },
      partial_refund: {
        text: 'Partial refund processed',
        color: '#8B5CF6',
        icon: 'arrow-left'
      }
    };

    return statusDescriptions[status] || {
      text: 'Unknown payment status',
      color: '#6B7280',
      icon: 'help-circle'
    };
  },

  // Calculate payment processing fees
  calculateProcessingFee: (amount, paymentMethod) => {
    const fees = {
      mpesa: {
        fixed: 0,
        percentage: 0.027, // 2.7%
        max: 200
      },
      card: {
        fixed: 50, // KES 50 fixed fee
        percentage: 0.029, // 2.9%
        max: 1000
      }
    };

    const feeConfig = fees[paymentMethod] || fees.card;
    const percentageFee = amount * feeConfig.percentage;
    const totalFee = feeConfig.fixed + percentageFee;
    
    return Math.min(totalFee, feeConfig.max);
  },

  // Get available payment methods
  getAvailablePaymentMethods: () => {
    return [
      {
        id: 'mpesa',
        name: 'M-Pesa',
        description: 'Pay with M-Pesa mobile money',
        icon: 'phone',
        enabled: true,
        currencies: ['KES']
      },
      {
        id: 'card',
        name: 'Credit/Debit Card',
        description: 'Pay with Visa, Mastercard, or other cards',
        icon: 'credit-card',
        enabled: true,
        currencies: ['KES', 'USD', 'EUR', 'GBP']
      },
      {
        id: 'paypal',
        name: 'PayPal',
        description: 'Pay with your PayPal account',
        icon: 'paypal',
        enabled: false, // Can be enabled when PayPal is integrated
        currencies: ['USD', 'EUR', 'GBP']
      }
    ];
  },

  // Check payment method availability for currency
  isPaymentMethodAvailable: (paymentMethod, currency) => {
    const methods = paymentServiceEnhanced.getAvailablePaymentMethods();
    const method = methods.find(m => m.id === paymentMethod);
    return method && method.enabled && method.currencies.includes(currency);
  }
};
