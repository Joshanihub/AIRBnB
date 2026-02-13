import { BasePaymentAdapter, PaymentData, PaymentResult, RefundData, RefundResult, PayoutData, PayoutResult, WebhookData, WebhookResult } from './base.adapter.js';
import axios from 'axios';

export class PayPalAdapter extends BasePaymentAdapter {
  private clientId: string;
  private clientSecret: string;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor() {
    super();
    this.clientId = process.env.PAYPAL_CLIENT_ID!;
    this.clientSecret = process.env.PAYPAL_CLIENT_SECRET!;
  }

  private getBaseUrl(): string {
    return process.env.EXTERNAL_PROVIDER_MODE === 'production'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';
  }

  private requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Missing required env var: ${name}`);
    return value;
  }

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && this.tokenExpiry > new Date()) {
      return this.accessToken;
    }

    const auth = Buffer.from(`${this.requireEnv('PAYPAL_CLIENT_ID')}:${this.requireEnv('PAYPAL_CLIENT_SECRET')}`).toString('base64');
    const response = await axios.post(`${this.getBaseUrl()}/v1/oauth2/token`, 'grant_type=client_credentials', {
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    this.accessToken = response.data.access_token;
    this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));
    return this.accessToken as string;
  }

  async createPayment(data: PaymentData): Promise<PaymentResult> {
    try {
      const token = await this.getAccessToken();

      const payload = {
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: data.currency,
            value: data.amount.toString()
          },
          description: data.description
        }],
        application_context: {
          return_url: process.env.PAYPAL_RETURN_URL,
          cancel_url: process.env.PAYPAL_CANCEL_URL
        }
      };

      const response = await axios.post(`${this.getBaseUrl()}/v2/checkout/orders`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        success: true,
        transactionId: response.data.id,
        providerPaymentId: response.data.id,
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
      const token = await this.getAccessToken();

      const response = await axios.post(`${this.getBaseUrl()}/v2/checkout/orders/${transactionId}/capture`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        success: true,
        transactionId,
        status: 'paid',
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
    try {
      const token = await this.getAccessToken();

      const payload = {
        amount: {
          value: data.amount?.toString(),
          currency_code: 'USD' // Assume USD, should be dynamic
        }
      };

      const response = await axios.post(`${this.getBaseUrl()}/v2/payments/captures/${data.transactionId}/refund`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        success: true,
        refundId: response.data.id,
        status: 'completed',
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

  async createPayout(data: PayoutData): Promise<PayoutResult> {
    try {
      const token = await this.getAccessToken();

      const payload = {
        sender_batch_header: {
          sender_batch_id: `batch_${Date.now()}`,
          email_subject: 'You have a payout!',
          email_message: data.description || 'Payout from BNB'
        },
        items: [{
          recipient_type: 'EMAIL',
          amount: {
            value: data.amount.toString(),
            currency: data.currency
          },
          receiver: data.recipient,
          note: data.description
        }]
      };

      const response = await axios.post(`${this.getBaseUrl()}/v1/payments/payouts`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        success: true,
        payoutId: response.data.batch_header.payout_batch_id,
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

  async verifyWebhook(data: WebhookData): Promise<WebhookResult> {
    // PayPal webhook verification
    try {
      const token = await this.getAccessToken();

      const verifyPayload = {
        transmission_id: data.headers?.['paypal-transmission-id'],
        transmission_time: data.headers?.['paypal-transmission-time'],
        cert_url: data.headers?.['paypal-cert-url'],
        auth_algo: data.headers?.['paypal-auth-algo'],
        transmission_sig: data.headers?.['paypal-transmission-sig'],
        webhook_id: process.env.PAYPAL_WEBHOOK_ID,
        webhook_event: JSON.parse(data.rawBody)
      };

      const response = await axios.post(`${this.getBaseUrl()}/v1/notifications/verify-webhook-signature`, verifyPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const verified = response.data.verification_status === 'SUCCESS';
      const event = JSON.parse(data.rawBody);

      return {
        verified,
        eventType: event.event_type,
        transactionId: event.resource?.id,
        status: event.event_type.includes('PAYMENT.CAPTURE.COMPLETED') ? 'paid' : 'pending',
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
