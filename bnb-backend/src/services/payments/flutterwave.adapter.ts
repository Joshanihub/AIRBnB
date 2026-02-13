import { BasePaymentAdapter, PaymentData, PaymentResult, RefundData, RefundResult, PayoutData, PayoutResult, WebhookData, WebhookResult } from './base.adapter.js';
import axios from 'axios';

export class FlutterwaveAdapter extends BasePaymentAdapter {
  private secretKey: string;

  constructor() {
    super();
    this.secretKey = process.env.FLW_SECRET_KEY!;
  }

  async createPayment(data: PaymentData): Promise<PaymentResult> {
    try {
      const payload = {
        tx_ref: `bnb_${Date.now()}`,
        amount: data.amount,
        currency: data.currency,
        redirect_url: process.env.FLW_REDIRECT_URL,
        customer: {
          email: data.customerEmail,
          phone_number: data.customerPhone
        },
        customizations: {
          title: 'BNB Payment',
          description: data.description
        }
      };

      const response = await axios.post('https://api.flutterwave.com/v3/payments', payload, {
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        transactionId: response.data.data.tx_ref,
        providerPaymentId: response.data.data.id.toString(),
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
      const response = await axios.get(`https://api.flutterwave.com/v3/transactions/${transactionId}/verify`, {
        headers: { Authorization: `Bearer ${this.secretKey}` }
      });

      const isPaid = response.data.data.status === 'successful';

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
    // Flutterwave refunds
    return {
      success: false,
      status: 'failed',
      error: 'Not implemented'
    };
  }

  async createPayout(data: PayoutData): Promise<PayoutResult> {
    // Flutterwave transfers
    return {
      success: false,
      status: 'failed',
      error: 'Not implemented'
    };
  }

  async verifyWebhook(data: WebhookData): Promise<WebhookResult> {
    try {
      const secretHash = process.env.FLW_SECRET_HASH;
      const signature = data.headers?.['verif-hash'];

      if (!signature || signature !== secretHash) {
        return { verified: false, error: 'Invalid signature' };
      }

      const event = JSON.parse(data.rawBody);

      return {
        verified: true,
        eventType: event.event,
        transactionId: event.data?.tx_ref,
        status: event.data?.status === 'successful' ? 'paid' : 'pending',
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
