const axios = require("axios");
const pool = require("../config/db");
const { getTimestamp, generatePassword } = require("../utils/mpesa");

/**
 * Initiate M-Pesa STK Push
 */
exports.initiateStkPush = async (req, res) => {
  try {
    const { booking_id, phone, amount } = req.body;

    if (!booking_id || !phone || !amount) {
      return res.status(400).json({ message: "Missing required payment data" });
    }

    // 1. Get OAuth Access Token
    const auth = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenRes = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: {
          Authorization: `Basic ${auth}`
        }
      }
    );

    const accessToken = tokenRes.data.access_token;

    // 2. Build STK Push payload
    const timestamp = getTimestamp();
    const password = Buffer.from(
      process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY + timestamp
    ).toString("base64");

    const payload = {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount),
      PartyA: phone,
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: `${process.env.APP_URL}/api/v1/payments/mpesa/callback`,
      AccountReference: `BNB-${booking_id}`,
      TransactionDesc: "BnB Booking Payment"
    };

    // 3. Send STK Push request
    const stkResponse = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    // 4. Create initial payment record
    await pool.query(
      "INSERT INTO payments (booking_id, amount, phone, status) VALUES ($1, $2, $3, $4)",
      [booking_id, amount, phone, 'pending']
    );

    res.json(stkResponse.data);
  } catch (err) {
    console.error("STK Push Error:", err.response ? err.response.data : err.message);
    res.status(500).json({ error: err.message });
  }
};

/**
 * M-Pesa Callback Webhook
 */
exports.mpesaCallback = async (req, res) => {
  try {
    const data = req.body.Body.stkCallback;
    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc } = data;

    console.log(`Callback received for ${CheckoutRequestID}. Result: ${ResultDesc}`);

    if (ResultCode === 0) {
      const metadata = data.CallbackMetadata.Item;
      const amount = metadata.find(i => i.Name === "Amount")?.Value;
      const receipt = metadata.find(i => i.Name === "MpesaReceiptNumber")?.Value;
      const phone = metadata.find(i => i.Name === "PhoneNumber")?.Value;

      // Extract booking ID from account reference if needed or use internal mapping
      // For this simple version, let's assume we update the last pending payment for this phone
      
      const paymentUpdate = await pool.query(`
        UPDATE payments 
        SET status = 'paid', mpesa_transaction_id = $1, paid_at = CURRENT_TIMESTAMP
        WHERE phone = $2 AND status = 'pending'
        RETURNING booking_id
      `, [receipt, phone]);

      if (paymentUpdate.rows.length > 0) {
        const bookingId = paymentUpdate.rows[0].booking_id;
        // Update booking status to 'paid'
        await pool.query(
          "UPDATE bookings SET status = 'paid' WHERE id = $1",
          [bookingId]
        );
      }
    } else {
        // Handle failed payment
        // You might want to update payment status to 'failed'
    }

    res.status(200).json({ message: "Callback received" });
  } catch (err) {
    console.error("Callback processing error:", err.message);
    res.status(200).json({ message: "Callback received with internal error" });
  }
};
