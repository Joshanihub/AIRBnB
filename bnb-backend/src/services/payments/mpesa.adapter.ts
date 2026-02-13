import { BasePaymentAdapter, PaymentData, PaymentResult, RefundData, RefundResult, PayoutData, PayoutResult, WebhookData, WebhookResult } from './base.adapter.js';
import axios from 'axios';
import * as crypto from 'crypto';

export class MpesaAdapter extends BasePaymentAdapter {
  private consumerKey: string;
  private consumerSecret: string;
  private callbackUrl: string;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor() {
    super();
    this.consumerKey = process.env.MPESA_CONSUMER_KEY!;
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET!;
    this.callbackUrl = process.env.MPESA_STK_CALLBACK_URL!;
  }

  private getBaseUrl(): string {
    const mode = process.env.EXTERNAL_PROVIDER_MODE;
    if (mode === 'production') return 'https://api.safaricom.co.ke';
    if (mode === 'sandbox') return 'https://sandbox.safaricom.co.ke';
    throw new Error('EXTERNAL_PROVIDER_MODE must be sandbox or production for M-Pesa adapter.');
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

    const auth = Buffer.from(`${this.requireEnv('MPESA_CONSUMER_KEY')}:${this.requireEnv('MPESA_CONSUMER_SECRET')}`).toString('base64');
    const response = await axios.get(`${this.getBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: `Basic ${auth}` }
    });

    this.accessToken = response.data.access_token;
    this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));
    return this.accessToken as string;
  }

  async createPayment(data: PaymentData): Promise<PaymentResult> {
    try {
      const token = await this.getAccessToken();
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
      const shortCode = this.requireEnv('MPESA_SHORTCODE');
      const passKey = this.requireEnv('MPESA_PASSKEY');
      const callbackUrl =
        process.env.MPESA_STK_CALLBACK_URL ||
        (process.env.BACKEND_URL ? `${process.env.BACKEND_URL}/api/v1/payments/callback` : undefined);
      if (!callbackUrl) {
        throw new Error('Missing MPESA_STK_CALLBACK_URL or BACKEND_URL');
      }
      const password = Buffer.from(`${shortCode}${passKey}${timestamp}`).toString('base64');

      const payload = {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: data.amount,
        PartyA: data.customerPhone,
        PartyB: shortCode,
        PhoneNumber: data.customerPhone,
        CallBackURL: callbackUrl,
        AccountReference: data.description || 'BNB Payment',
        TransactionDesc: data.description || 'BNB Payment'
      };

      const response = await axios.post(`${this.getBaseUrl()}/mpesa/stkpush/v1/processrequest`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        success: true,
        transactionId: response.data.CheckoutRequestID,
        providerPaymentId: response.data.CheckoutRequestID,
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
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
      const shortCode = this.requireEnv('MPESA_SHORTCODE');
      const passKey = this.requireEnv('MPESA_PASSKEY');
      const password = Buffer.from(`${shortCode}${passKey}${timestamp}`).toString('base64');

      const response = await axios.post(`${this.getBaseUrl()}/mpesa/stkpushquery/v1/query`, {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: transactionId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const isPaid = response.data.ResultCode === '0';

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
    // M-Pesa doesn't support direct refunds, would need manual process
    return {
      success: false,
      status: 'failed',
      error: 'M-Pesa does not support automated refunds'
    };
  }

  async createPayout(data: PayoutData): Promise<PayoutResult> {
    // M-Pesa B2C for payouts
    try {
      const token = await this.getAccessToken();
      const shortCode = this.requireEnv('MPESA_SHORTCODE');
      const initiatorName = this.requireEnv('MPESA_INITIATOR_NAME');
      const securityCredential = this.requireEnv('MPESA_SECURITY_CREDENTIAL');
      const timeoutUrl = this.requireEnv('MPESA_TIMEOUT_URL');
      const resultUrl = this.requireEnv('MPESA_RESULT_URL');

      const payload = {
        InitiatorName: initiatorName,
        SecurityCredential: securityCredential,
        CommandID: 'BusinessPayment',
        Amount: data.amount,
        PartyA: shortCode,
        PartyB: data.recipient,
        Remarks: data.description || 'BNB Payout',
        QueueTimeOutURL: timeoutUrl,
        ResultURL: resultUrl,
        Occassion: data.description || 'BNB Payout'
      };

      const response = await axios.post(`${this.getBaseUrl()}/mpesa/b2c/v1/paymentrequest`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        success: true,
        payoutId: response.data.ConversationID,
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
    try {
      if (process.env.EXTERNAL_PROVIDER_MODE === 'production') {
        const secret = process.env.MPESA_WEBHOOK_SECRET;
        const signature = data.headers?.['x-mpesa-signature'] || data.headers?.['X-Mpesa-Signature'];
        if (!secret || !signature) {
          return { verified: false, error: 'Missing M-Pesa webhook signature configuration' };
        }

        const computed = crypto.createHmac('sha256', secret).update(data.rawBody).digest('hex');
        if (computed !== signature) {
          return { verified: false, error: 'Invalid M-Pesa webhook signature' };
        }
      }

      const body = JSON.parse(data.rawBody);
      const callback = body.Body?.stkCallback;

      if (!callback) {
        return { verified: false, error: 'Invalid callback format' };
      }

      return {
        verified: true,
        eventType: 'payment_callback',
        transactionId: callback.CheckoutRequestID,
        status: callback.ResultCode === 0 ? 'paid' : 'failed',
        rawData: body
      };
    } catch (error: any) {
      return {
        verified: false,
        error: error.message
      };
    }
  }
}
