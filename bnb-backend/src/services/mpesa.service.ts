import axios from 'axios';
import logger from '../utils/logger.js';

class MpesaService {
  private getAuthToken = async () => {
    if (process.env.EXTERNAL_PROVIDER_MODE === 'mock') return 'mock_token';

    const consumerKey = process.env.MPESA_CONSUMER_KEY;
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');

    try {
      const response = await axios.get(
        'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
        { headers: { Authorization: `Basic ${auth}` } }
      );
      return response.data.access_token;
    } catch (error: any) {
      logger.error('Mpesa Auth Error: ' + error.message);
      throw new Error('Failed to authenticate with M-Pesa');
    }
  };

  public stkPush = async (phone: string, amount: number, reference: string) => {
    if (process.env.EXTERNAL_PROVIDER_MODE === 'mock') {
      logger.info(`[MOCK] STK Push sent to ${phone} for ${amount}`);
      return { CheckoutRequestID: `mock_${Date.now()}`, ResponseCode: "0" };
    }

    const token = await this.getAuthToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(
      process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY! + timestamp
    ).toString('base64');

    const payload = {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: phone,
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: `${process.env.BACKEND_URL}/api/v1/payments/callback`,
      AccountReference: reference,
      TransactionDesc: "Payment for BnB Booking"
    };

    try {
      const response = await axios.post(
        'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: any) {
      logger.error('STK Push Error: ' + (error.response?.data?.errorMessage || error.message));
      throw new Error('M-Pesa service unavailable');
    }
  };

  public queryStkStatus = async (checkoutRequestId: string) => {
    if (process.env.EXTERNAL_PROVIDER_MODE === 'mock') {
      logger.info(`[MOCK] STK Query for ${checkoutRequestId}`);
      return { ResultCode: '0', ResultDesc: 'Mocked success' };
    }

    const token = await this.getAuthToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(
      process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY! + timestamp
    ).toString('base64');

    try {
      const response = await axios.post(
        'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query',
        {
          BusinessShortCode: process.env.MPESA_SHORTCODE,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestId
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: any) {
      logger.error('STK Query Error: ' + (error.response?.data?.errorMessage || error.message));
      throw new Error('M-Pesa query unavailable');
    }
  };
}

export default new MpesaService();
