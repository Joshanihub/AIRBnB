const axios = require("axios");
const pool = require("../config/db");
const { getTimestamp } = require("../utils/mpesa");
const { generateInvoice } = require("../utils/pdfGenerator");

/**
 * Initiate M-Pesa STK Push
 */
exports.initiateStkPush = async (req, res) => {
  try {
    const { booking_id, phone, amount } = req.body;

    if (!booking_id || !phone || !amount) {
      return res.status(400).json({ message: "Missing required payment data" });
    }

    // IDEMPOTENCY: Check if a successful payment already exists for this booking
    const existing = await pool.query(
      "SELECT id FROM payments WHERE booking_id = $1 AND status = 'paid'",
      [booking_id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "This booking has already been paid for." });
    }

    // 1. Get OAuth Access Token
    const auth = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenRes = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: `Basic ${auth}` } }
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

    const stkResponse = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      payload,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    // Save initial transaction state with CheckoutRequestID for reconciliation
    await pool.query(
      "INSERT INTO payments (booking_id, amount, phone, status, method, mpesa_checkout_id) VALUES ($1, $2, $3, $4, $5, $6)",
      [booking_id, amount, phone, 'pending', 'mpesa', stkResponse.data.CheckoutRequestID]
    );

    res.json(stkResponse.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Manual Update Status (Admin Override)
 */
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const { status } = req.body; // e.g. 'paid', 'failed'

    if (!['paid', 'failed', 'pending'].includes(status)) {
      return res.status(400).json({ message: "Invalid status provided" });
    }

    const result = await pool.query(`
      UPDATE payments
      SET status = $1, paid_at = CASE WHEN $1 = 'paid' THEN CURRENT_TIMESTAMP ELSE paid_at END
      WHERE id = $2
      RETURNING booking_id, status
    `, [status, payment_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    // Sync booking status if marked as paid
    if (status === 'paid') {
      await pool.query("UPDATE bookings SET status = 'paid' WHERE id = $1", [result.rows[0].booking_id]);
    }

    res.json({ message: `Payment status manually updated to ${status}`, payment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Sync / Reconcile specific payment
 * Calls M-Pesa Query API to check status if callback missed
 */
exports.reconcilePayment = async (req, res) => {
  try {
    const { payment_id } = req.params;

    const paymentRes = await pool.query("SELECT * FROM payments WHERE id = $1", [payment_id]);
    if (paymentRes.rows.length === 0) return res.status(404).json({ message: "Payment not found" });

    const payment = paymentRes.rows[0];
    if (payment.status === 'paid') return res.json({ message: "Already settled", status: 'paid' });

    // 1. Get OAuth Token
    const auth = Buffer.from(`${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`).toString("base64");
    const tokenRes = await axios.get("https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials", {
      headers: { Authorization: `Basic ${auth}` }
    });

    const timestamp = getTimestamp();
    const password = Buffer.from(process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY + timestamp).toString("base64");

    // 2. Query M-Pesa Status
    const queryRes = await axios.post("https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query", {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: payment.mpesa_checkout_id
    }, {
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` }
    });

    // 3. Update if result is successful
    if (queryRes.data.ResultCode === "0") {
      await pool.query(`
        UPDATE payments SET status = 'paid', paid_at = CURRENT_TIMESTAMP WHERE id = $1
      `, [payment_id]);
      await pool.query("UPDATE bookings SET status = 'paid' WHERE id = $1", [payment.booking_id]);
      return res.json({ message: "Reconciled successfully", status: 'paid' });
    }

    res.json({ message: "M-Pesa still reports as " + queryRes.data.ResultDesc, status: 'pending' });
  } catch (error) {
    res.status(500).json({ message: "Reconciliation failed: " + error.message });
  }
};

/**
 * M-Pesa Callback Webhook
 */
exports.mpesaCallback = async (req, res) => {
  try {
    const data = req.body.Body.stkCallback;
    const { ResultCode, CheckoutRequestID } = data;

    if (ResultCode === 0) {
      const metadata = data.CallbackMetadata.Item;
      const receipt = metadata.find(i => i.Name === "MpesaReceiptNumber")?.Value;

      const paymentUpdate = await pool.query(`
        UPDATE payments 
        SET status = 'paid', mpesa_transaction_id = $1, paid_at = CURRENT_TIMESTAMP
        WHERE mpesa_checkout_id = $2 AND status = 'pending'
        RETURNING booking_id
      `, [receipt, CheckoutRequestID]);

      if (paymentUpdate.rows.length > 0) {
        await pool.query("UPDATE bookings SET status = 'paid' WHERE id = $1", [paymentUpdate.rows[0].booking_id]);
      }
    } else {
      await pool.query("UPDATE payments SET status = 'failed' WHERE mpesa_checkout_id = $1", [CheckoutRequestID]);
    }

    res.status(200).json({ message: "Callback processed" });
  } catch (err) {
    res.status(200).json({ message: "Callback processed with errors" });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, u.name as user_name, b.room_id
      FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      JOIN users u ON b.user_id = u.id
      ORDER BY p.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPaymentStats = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM payments WHERE status = 'paid')::float / NULLIF(COUNT(*), 0) * 100 as success_rate,
        SUM(amount) FILTER (WHERE status = 'pending') as pending_clearances,
        '45s' as avg_processing_time
      FROM payments
    `);
    res.json(stats.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.downloadInvoice = async (req, res) => {
  try {
    const { payment_id } = req.params;

    const paymentRes = await pool.query("SELECT * FROM payments WHERE id = $1", [payment_id]);
    if (paymentRes.rows.length === 0) return res.status(404).json({ message: "Payment not found" });

    const payment = paymentRes.rows[0];

    const bookingRes = await pool.query(`
      SELECT b.*, r.name as room_name, u.name as user_name, u.phone as user_phone
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN users u ON b.user_id = u.id
      WHERE b.id = $1
    `, [payment.booking_id]);

    if (bookingRes.rows.length === 0) return res.status(404).json({ message: "Booking not found" });

    const booking = bookingRes.rows[0];

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${payment_id}.pdf`);

    generateInvoice(booking, payment, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
