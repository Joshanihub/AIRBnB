export interface PaymentData {
  amount: number;
  currency: string;
  description?: string;
  customerEmail?: string;
  customerPhone?: string;
  metadata?: Record<string, any>;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  providerPaymentId?: string;
  status: 'pending' | 'paid' | 'failed';
  rawResponse?: any;
  error?: string;
}

export interface RefundData {
  transactionId: string;
  amount?: number;
  reason?: string;
}

export interface RefundResult {
  success: boolean;
  refundId?: string;
  status: 'pending' | 'completed' | 'failed';
  rawResponse?: any;
  error?: string;
}

export interface PayoutData {
  amount: number;
  currency: string;
  recipient: string; // phone for M-Pesa, account for others
  description?: string;
  metadata?: Record<string, any>;
}

export interface PayoutResult {
  success: boolean;
  payoutId?: string;
  status: 'pending' | 'paid' | 'failed';
  rawResponse?: any;
  error?: string;
}

export interface WebhookData {
  rawBody: string;
  signature?: string;
  headers?: Record<string, string>;
}

export interface WebhookResult {
  verified: boolean;
  eventType?: string;
  transactionId?: string;
  status?: string;
  rawData?: any;
  error?: string;
}

export abstract class BasePaymentAdapter {
  abstract createPayment(data: PaymentData): Promise<PaymentResult>;
  abstract confirmPayment(transactionId: string): Promise<PaymentResult>;
  abstract refundPayment(data: RefundData): Promise<RefundResult>;
  abstract createPayout(data: PayoutData): Promise<PayoutResult>;
  abstract verifyWebhook(data: WebhookData): Promise<WebhookResult>;
}
