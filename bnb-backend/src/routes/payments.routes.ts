import { Router } from 'express';
import * as paymentsController from '../controllers/payments.controller.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { roleMiddleware } from '../middleware/role.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

router.post("/stk-push", auth, paymentsController.initiateStkPush);
router.post("/mpesa/stk", auth, paymentsController.initiateStkPush);
router.post("/mpesa/initiate", auth, paymentsController.initiateStkPush);
router.post("/callback", paymentsController.mpesaCallback);
router.post("/mpesa/callback", paymentsController.mpesaCallback);
router.post("/payouts", auth, roleMiddleware([Role.HOST, Role.SUPER_ADMIN]), paymentsController.initiatePayout);
router.get("/payouts", auth, roleMiddleware([Role.HOST, Role.SUPER_ADMIN]), paymentsController.listPayouts);
router.get("/payouts/:payout_id/status", auth, roleMiddleware([Role.HOST, Role.SUPER_ADMIN]), paymentsController.getPayoutStatus);
router.get("/invoice/:payment_id", auth, paymentsController.downloadInvoice);
router.get("/:payment_id/status", auth, paymentsController.getPaymentStatus);
router.post("/:payment_id/reconcile", auth, roleMiddleware(Role.SUPER_ADMIN), paymentsController.reconcilePayment);
router.patch("/:payment_id/status", auth, roleMiddleware(Role.SUPER_ADMIN), paymentsController.updatePaymentStatus);

export default router;
