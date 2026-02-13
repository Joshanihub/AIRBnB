const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const { role } = require("../middleware/role.middleware");
const paymentsController = require("../controllers/payments.controller");

router.post("/mpesa/stk", auth, paymentsController.initiateStkPush);
router.post("/mpesa/callback", paymentsController.mpesaCallback);
router.get("/invoice/:payment_id", auth, paymentsController.downloadInvoice);
router.get("/:payment_id/status", auth, paymentsController.getPaymentStatus);
router.post("/:payment_id/reconcile", auth, role("admin"), paymentsController.reconcilePayment);

// Admin Ledger Routes
router.get("/", auth, role("admin"), paymentsController.getAllPayments);
router.get("/stats", auth, role("admin"), paymentsController.getPaymentStats);
router.patch("/:payment_id/status", auth, role("admin"), paymentsController.updatePaymentStatus);

module.exports = router;
