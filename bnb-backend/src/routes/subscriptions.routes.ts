import express, { Router } from 'express';
import {
  getPlans,
  getMe,
  getUsage,
  getAvailablePaths,
  upgrade,
  downgrade,
  cancel,
  resume,
  subscribe,
  create
} from '../controllers/subscriptions.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router: Router = express.Router();

/**
 * Public routes
 */
router.get('/plans', getPlans);

/**
 * Protected routes
 */
router.use(authenticate);

router.get('/me', getMe);
router.get('/usage', getUsage);

// Available upgrade/downgrade paths
router.get('/upgrades', getAvailablePaths);
router.get('/downgrades', getAvailablePaths);

// Lifecycle actions
router.post('/upgrade', upgrade);
router.post('/downgrade', downgrade);
router.post('/cancel', cancel);
router.post('/resume', resume);

// Creation
router.post('/subscribe', subscribe);
router.post('/create', create);

export default router;
