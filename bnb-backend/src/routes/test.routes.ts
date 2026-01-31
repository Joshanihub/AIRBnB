import { Router } from 'express';
import * as testController from '../controllers/test.controller';
import prisma from '../config/db';

const router = Router();

// Destructive endpoint - restricted by DEV_TEST_MODE env and security token
router.delete("/teardown/:sessionId", testController.teardownTestSession);

// Health check with DB status
router.get("/status", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      backend: "UP",
      database: "CONNECTED",
      env: process.env.NODE_ENV,
      google_configured: !!process.env.GOOGLE_CLIENT_ID
    });
  } catch (e) {
    res.status(500).json({
      backend: "UP",
      database: "DISCONNECTED",
      error: e instanceof Error ? e.message : String(e)
    });
  }
});

export default router;
