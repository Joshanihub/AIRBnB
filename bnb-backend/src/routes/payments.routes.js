const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const paymentsController = require("../controllers/payments.controller");

router.post("/mpesa/stk", auth, paymentsController.initiateStkPush);
router.post("/mpesa/callback", paymentsController.mpesaCallback);
router.get("/invoice/:payment_id", auth, paymentsController.downloadInvoice);

// Admin Ledger Routes
router.get("/", auth, role("admin"), paymentsController.getAllPayments);
router.get("/stats", auth, role("admin"), paymentsController.getPaymentStats);

module.exports = router;
