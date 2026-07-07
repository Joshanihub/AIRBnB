import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import * as paymentsController from '../controllers/payments.controller.js';
import { paymentRateLimiter, generalLimiter } from '../middleware/security.middleware.js';
import { validateRequest, initiateMpesaSchema } from '../middleware/validate.js';

const router = Router();

// Protected routes
router.get('/', authenticate, paymentsController.listPayments);
router.get('/methods', authenticate, paymentsController.getPaymentMethods);
router.get('/invoice/:paymentId', authenticate, paymentsController.getInvoice);
router.post('/stk-push', authenticate, paymentRateLimiter, validateRequest({ body: initiateMpesaSchema }), paymentsController.initiateMpesaPayment);
router.post('/mpesa/stk-push', authenticate, paymentRateLimiter, validateRequest({ body: initiateMpesaSchema }), paymentsController.initiateMpesaPayment);
router.get('/status/:checkoutRequestId', authenticate, paymentsController.getPaymentStatus);
router.get('/mpesa/status/:checkoutRequestId', authenticate, paymentsController.getPaymentStatus);

// Public routes (webhook callbacks and test endpoints)
const isDev = (req: Request, res: Response, next: NextFunction) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ success: false, error: 'Not found' });
  }
  next();
};

router.post('/mpesa/callback', paymentsController.mpesaCallback);
router.post('/simulate', isDev, paymentsController.simulateMpesaPayment);
router.get('/validate/:phone', generalLimiter, paymentsController.validatePhone);

export default router;
