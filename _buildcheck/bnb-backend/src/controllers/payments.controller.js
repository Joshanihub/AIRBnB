const axios = require("axios");
const prisma = require("../config/db");
const { getTimestamp } = require("../utils/mpesa");
const { generateInvoice } = require("../utils/pdfGenerator");

/**
 * Initiate M-Pesa STK Push
 */
exports.initiateStkPush = async (req, res) => {
  try {
    const { booking_id, phone, amount } = req.body;

    if (!booking_id || !phone) {
      return res.status(400).json({ message: "Missing required payment data" });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(booking_id) },
      include: { payment: true }
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.payment?.status === 'paid') {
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
      Amount: Math.round(amount || booking.total_amount),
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

    await prisma.payment.upsert({
      where: { booking_id: booking.id },
      update: {
        amount: Math.round(amount || booking.total_amount),
        status: 'pending',
        checkout_request_id: stkResponse.data.CheckoutRequestID
      },
      create: {
        booking_id: booking.id,
        amount: Math.round(amount || booking.total_amount),
        status: 'pending',
        checkout_request_id: stkResponse.data.CheckoutRequestID
      }
    });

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

    const payment = await prisma.payment.update({
      where: { id: parseInt(payment_id) },
      data: { status, paid_at: status === 'paid' ? new Date() : undefined }
    });

    if (status === 'paid' && payment.booking_id) {
      await prisma.booking.update({
        where: { id: payment.booking_id },
        data: { status: 'confirmed' }
      });
    }

    res.json({ message: `Payment status manually updated to ${status}`, payment });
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

    const payment = await prisma.payment.findUnique({ where: { id: parseInt(payment_id) } });
    if (!payment) return res.status(404).json({ message: "Payment not found" });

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
      CheckoutRequestID: payment.checkout_request_id
    }, {
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` }
    });

    // 3. Update if result is successful
    if (queryRes.data.ResultCode === "0") {
      await prisma.payment.update({
        where: { id: parseInt(payment_id) },
        data: { status: 'paid', paid_at: new Date() }
      });
      if (payment.booking_id) {
        await prisma.booking.update({
          where: { id: payment.booking_id },
          data: { status: 'confirmed' }
        });
      }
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
      const paymentUpdate = await prisma.payment.updateMany({
        where: { checkout_request_id: CheckoutRequestID, status: 'pending' },
        data: { status: 'paid', mpesa_transaction_id: receipt, paid_at: new Date() }
      });

      if (paymentUpdate.count > 0) {
        const updatedPayment = await prisma.payment.findFirst({
          where: { checkout_request_id: CheckoutRequestID }
        });
        if (updatedPayment?.booking_id) {
          await prisma.booking.update({
            where: { id: updatedPayment.booking_id },
            data: { status: 'confirmed' }
          });
        }
      }
    } else {
      await prisma.payment.updateMany({
        where: { checkout_request_id: CheckoutRequestID },
        data: { status: 'failed' }
      });
    }

    res.status(200).json({ message: "Callback processed" });
  } catch (err) {
    res.status(200).json({ message: "Callback processed with errors" });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        booking: {
          include: {
            user: { select: { id: true, name: true } },
            room: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPaymentStats = async (req, res) => {
  try {
    const total = await prisma.payment.count();
    const paid = await prisma.payment.count({ where: { status: 'paid' } });
    const pendingSum = await prisma.payment.aggregate({
      where: { status: 'pending' },
      _sum: { amount: true }
    });
    res.json({
      success_rate: total ? (paid / total) * 100 : 0,
      pending_clearances: pendingSum._sum.amount || 0,
      avg_processing_time: '45s'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPaymentStatus = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const payment = await prisma.payment.findUnique({
      where: { id: parseInt(payment_id) }
    });
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.json({ status: payment.status, payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.downloadInvoice = async (req, res) => {
  try {
    const { payment_id } = req.params;

    const payment = await prisma.payment.findUnique({
      where: { id: parseInt(payment_id) }
    });
    if (!payment) return res.status(404).json({ message: "Payment not found" });

    const booking = await prisma.booking.findUnique({
      where: { id: payment.booking_id },
      include: {
        room: { select: { name: true } },
        user: { select: { name: true, phone: true } }
      }
    });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${payment_id}.pdf`);

    generateInvoice(booking, payment, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
