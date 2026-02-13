import { BasePaymentAdapter, PaymentData, PaymentResult, RefundData, RefundResult, PayoutData, PayoutResult, WebhookData, WebhookResult } from './base.adapter.js';
import axios from 'axios';
import * as crypto from 'crypto';

export class PaystackAdapter extends BasePaymentAdapter {
  private secretKey: string;

  constructor() {
    super();
    this.secretKey = process.env.PAYSTACK_SECRET_KEY!;
  }

  async createPayment(data: PaymentData): Promise<PaymentResult> {
    try {
      const payload = {
        email: data.customerEmail,
        amount: data.amount * 100, // Convert to kobo
        currency: data.currency,
        callback_url: process.env.PAYSTACK_CALLBACK_URL,
        metadata: data.metadata
      };

      const response = await axios.post('https://api.paystack.co/transaction/initialize', payload, {
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        transactionId: response.data.data.reference,
        providerPaymentId: response.data.data.reference,
        status: 'pending',
        rawResponse: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'failed',
        error: error.message
      };
    }
  }

  async confirmPayment(transactionId: string): Promise<PaymentResult> {
    try {
      const response = await axios.get(`https://api.paystack.co/transaction/verify/${transactionId}`, {
        headers: { Authorization: `Bearer ${this.secretKey}` }
      });

      const isPaid = response.data.data.status === 'success';

      return {
        success: isPaid,
        transactionId,
        status: isPaid ? 'paid' : 'pending',
        rawResponse: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'failed',
        error: error.message
      };
    }
  }

  async refundPayment(data: RefundData): Promise<RefundResult> {
    // Paystack refunds
    return {
      success: false,
      status: 'failed',
      error: 'Not implemented'
    };
  }

  async createPayout(data: PayoutData): Promise<PayoutResult> {
    // Paystack transfers
    return {
      success: false,
      status: 'failed',
      error: 'Not implemented'
    };
  }

  async verifyWebhook(data: WebhookData): Promise<WebhookResult> {
    try {
      const hash = crypto.createHmac('sha512', this.secretKey).update(data.rawBody).digest('hex');
      const signature = data.headers?.['x-paystack-signature'];

      if (!signature || hash !== signature) {
        return { verified: false, error: 'Invalid signature' };
      }

      const event = JSON.parse(data.rawBody);

      return {
        verified: true,
        eventType: event.event,
        transactionId: event.data?.reference,
        status: event.data?.status === 'success' ? 'paid' : 'pending',
        rawData: event
      };
    } catch (error: any) {
      return {
        verified: false,
        error: error.message
      };
    }
  }
}
