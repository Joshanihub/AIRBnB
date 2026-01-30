import { Router } from 'express';
import * as testController from '../controllers/test.controller';

const router = Router();

// Destructive endpoint - restricted by DEV_TEST_MODE env and security token
router.delete("/teardown/:sessionId", testController.teardownTestSession);

export default router;
