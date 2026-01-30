import { Router } from 'express';
import * as paymentsController from '../controllers/payments.controller';
import auth from '../middleware/auth.middleware';

const router = Router();

router.post("/stk-push", auth, paymentsController.initiateStkPush);
router.post("/callback", paymentsController.mpesaCallback);

export default router;
