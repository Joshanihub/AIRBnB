import { Router } from 'express';
import * as subController from './debug-controller';
import { authMiddleware } from './src/middleware/auth.middleware';

console.log('A. Router imports loaded');
console.log('B. subController:', subController);
console.log('C. subController.getMySubscription:', typeof subController.getMySubscription);

const router = Router();

console.log('D. Router created');

router.get("/me", authMiddleware, subController.getMySubscription);
console.log('E. First route added');

router.get("/plans", subController.getPlans);
console.log('F. Second route added');

router.post("/subscribe", authMiddleware, subController.subscribe);
console.log('G. Third route added');

export default router;
