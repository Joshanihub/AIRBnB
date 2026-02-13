import { BasePaymentAdapter, PaymentData, PaymentResult, RefundData, RefundResult, PayoutData, PayoutResult, WebhookData, WebhookResult } from './base.adapter.js';
import axios from 'axios';
import * as crypto from 'crypto';

export class StripeAdapter extends BasePaymentAdapter {
  private enabled: boolean;
  private secretKey: string | null;
  private webhookSecret: string | null;

  constructor() {
    super();
    this.secretKey = process.env.STRIPE_SECRET_KEY || null;
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || null;
    this.enabled = !!this.secretKey;
  }

  private getHeaders(contentType = 'application/x-www-form-urlencoded') {
    return {
      Authorization: `Bearer ${this.secretKey}`,
      'Content-Type': contentType
    };
  }

  private normalizeAmount(amount: number): number {
    return Math.max(0, Math.round(amount * 100));
  }

  private parseStripeSignature(signature: string) {
    const parts = signature.split(',').reduce<Record<string, string>>((acc, segment) => {
      const [key, value] = segment.split('=');
      if (key && value) acc[key.trim()] = value.trim();
      return acc;
    }, {});

    return { timestamp: parts.t, v1: parts.v1 };
  }

  async createPayment(data: PaymentData): Promise<PaymentResult> {
    if (!this.enabled) {
      return { success: false, status: 'failed', error: 'Stripe is not configured' };
    }

    try {
      const payload = new URLSearchParams();
      payload.append('amount', this.normalizeAmount(data.amount).toString());
      payload.append('currency', data.currency.toLowerCase());
      payload.append('automatic_payment_methods[enabled]', 'true');
      if (data.description) payload.append('description', data.description);
      if (data.customerEmail) payload.append('receipt_email', data.customerEmail);

      const metadata = data.metadata || {};
      for (const [key, value] of Object.entries(metadata)) {
        payload.append(`metadata[${key}]`, String(value));
      }

      const response = await axios.post(
        'https://api.stripe.com/v1/payment_intents',
        payload.toString(),
        { headers: this.getHeaders() }
      );

      return {
        success: true,
        transactionId: response.data.id,
        providerPaymentId: response.data.id,
        status: response.data.status === 'succeeded' ? 'paid' : 'pending',
        rawResponse: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'failed',
        error: error?.response?.data?.error?.message || error.message
      };
    }
  }

  async confirmPayment(transactionId: string): Promise<PaymentResult> {
    if (!this.enabled) {
      return { success: false, status: 'failed', error: 'Stripe is not configured' };
    }

    try {
      const response = await axios.get(`https://api.stripe.com/v1/payment_intents/${transactionId}`, {
        headers: this.getHeaders('application/json')
      });

      const status = response.data.status === 'succeeded' ? 'paid' : 'pending';
      return {
        success: status === 'paid',
        transactionId,
        status,
        rawResponse: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        transactionId,
        status: 'failed',
        error: error?.response?.data?.error?.message || error.message
      };
    }
  }

  async refundPayment(data: RefundData): Promise<RefundResult> {
    if (!this.enabled) {
      return { success: false, status: 'failed', error: 'Stripe is not configured' };
    }

    try {
      const payload = new URLSearchParams();
      payload.append('payment_intent', data.transactionId);
      if (data.amount) payload.append('amount', this.normalizeAmount(data.amount).toString());
      if (data.reason) payload.append('metadata[reason]', data.reason);

      const response = await axios.post(
        'https://api.stripe.com/v1/refunds',
        payload.toString(),
        { headers: this.getHeaders() }
      );

      return {
        success: true,
        refundId: response.data.id,
        status: response.data.status === 'succeeded' ? 'completed' : 'pending',
        rawResponse: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'failed',
        error: error?.response?.data?.error?.message || error.message
      };
    }
  }

  async createPayout(data: PayoutData): Promise<PayoutResult> {
    if (!this.enabled) {
      return { success: false, status: 'failed', error: 'Stripe is not configured' };
    }

    try {
      const amount = this.normalizeAmount(data.amount);
      const currency = data.currency.toLowerCase();
      const metadata = data.metadata || {};

      // If recipient is a connected account, use Transfer.
      if (data.recipient.startsWith('acct_')) {
        const transferPayload = new URLSearchParams();
        transferPayload.append('amount', amount.toString());
        transferPayload.append('currency', currency);
        transferPayload.append('destination', data.recipient);
        if (data.description) transferPayload.append('description', data.description);
        for (const [key, value] of Object.entries(metadata)) {
          transferPayload.append(`metadata[${key}]`, String(value));
        }

        const transferResponse = await axios.post(
          'https://api.stripe.com/v1/transfers',
          transferPayload.toString(),
          { headers: this.getHeaders() }
        );

        return {
          success: true,
          payoutId: transferResponse.data.id,
          status: transferResponse.data.reversed ? 'failed' : 'pending',
          rawResponse: transferResponse.data
        };
      }

      // Otherwise create a payout from platform balance.
      const payoutPayload = new URLSearchParams();
      payoutPayload.append('amount', amount.toString());
      payoutPayload.append('currency', currency);
      if (data.description) payoutPayload.append('statement_descriptor', data.description.slice(0, 22));
      for (const [key, value] of Object.entries(metadata)) {
        payoutPayload.append(`metadata[${key}]`, String(value));
      }

      const payoutResponse = await axios.post(
        'https://api.stripe.com/v1/payouts',
        payoutPayload.toString(),
        { headers: this.getHeaders() }
      );

      return {
        success: true,
        payoutId: payoutResponse.data.id,
        status: payoutResponse.data.status === 'paid' ? 'paid' : 'pending',
        rawResponse: payoutResponse.data
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'failed',
        error: error?.response?.data?.error?.message || error.message
      };
    }
  }

  async verifyWebhook(data: WebhookData): Promise<WebhookResult> {
    if (!this.enabled) {
      return { verified: false, error: 'Stripe is not configured' };
    }

    try {
      const signature = data.signature || data.headers?.['stripe-signature'];
      if (!signature) {
        return { verified: false, error: 'Missing Stripe signature' };
      }
      if (!this.webhookSecret) {
        return { verified: false, error: 'Missing STRIPE_WEBHOOK_SECRET' };
      }

      const { timestamp, v1 } = this.parseStripeSignature(signature);
      if (!timestamp || !v1) {
        return { verified: false, error: 'Invalid Stripe signature format' };
      }

      const signedPayload = `${timestamp}.${data.rawBody}`;
      const expected = crypto.createHmac('sha256', this.webhookSecret).update(signedPayload, 'utf8').digest('hex');
      if (expected !== v1) {
        return { verified: false, error: 'Invalid Stripe signature' };
      }

      const event = JSON.parse(data.rawBody);
      return {
        verified: true,
        eventType: event.type || 'unknown',
        transactionId: event.data?.object?.id,
        status: event.type === 'payment_intent.succeeded' ? 'paid' : event.type === 'payment_intent.payment_failed' ? 'failed' : 'pending',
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
