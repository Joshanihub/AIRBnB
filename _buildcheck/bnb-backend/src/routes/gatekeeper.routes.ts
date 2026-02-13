import { Router } from 'express';
import * as gatekeeperController from '../controllers/gatekeeper.controller.js';
import gatekeeperMiddleware from '../middleware/gatekeeper.middleware.js';

const router = Router();

// Gatekeeper routes - FIRST layer of security
router.get('/login', gatekeeperController.showGatekeeperLogin);
router.post('/verify', gatekeeperController.verifyGatekeeperCredentials);
router.get('/check', gatekeeperController.checkGatekeeperAuth);

export default router;
