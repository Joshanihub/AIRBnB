import { Router } from 'express';
import * as authTestController from '../controllers/auth-test.controller.js';

const router = Router();

// Test endpoint only
router.post('/phone/request-otp', authTestController.testEndpoint);

export default router;
