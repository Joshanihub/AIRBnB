import { Router } from 'express';
import * as paymentsController from '../controllers/payments.controller.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { roleMiddleware } from '../middleware/role.middleware.js';

const router = Router();

router.post("/stk-push", auth, paymentsController.initiateStkPush);
router.post("/mpesa/stk", auth, paymentsController.initiateStkPush);
router.post("/mpesa/initiate", auth, paymentsController.initiateStkPush);
router.post("/callback", paymentsController.mpesaCallback);
router.post("/mpesa/callback", paymentsController.mpesaCallback);
router.get("/invoice/:payment_id", auth, paymentsController.downloadInvoice);
router.get("/:payment_id/status", auth, paymentsController.getPaymentStatus);
router.post("/:payment_id/reconcile", auth, roleMiddleware('super_admin'), paymentsController.reconcilePayment);
router.patch("/:payment_id/status", auth, roleMiddleware('super_admin'), paymentsController.updatePaymentStatus);

export default router;
