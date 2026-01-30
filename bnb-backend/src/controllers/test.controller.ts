import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';
import storageService from '../services/storage.service';

const prisma = new PrismaClient();

/**
 * Destructive teardown for a specific test session.
 * Only allowed in DEV_TEST_MODE and requires a valid security token.
 */
export const teardownTestSession = async (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const token = req.headers['x-dev-test-token'];

  if (process.env.DEV_TEST_MODE !== 'true') {
    return res.status(403).json({ message: "Teardown only available in test mode" });
  }

  if (token !== process.env.DEV_TEST_TOKEN) {
    return res.status(401).json({ message: "Invalid test token" });
  }

  if (!sessionId) {
    return res.status(400).json({ message: "Session ID required" });
  }

  try {
    logger.info(`Starting teardown for session: ${sessionId}`);

    // 1. Fetch images to delete from storage
    const roomImages = await prisma.roomImage.findMany({
      where: { room: { test_session_id: sessionId } }
    });

    for (const img of roomImages) {
      await storageService.delete(img.image_url);
    }

    // 2. Cascade delete records (Prisma handles cascade if defined, otherwise manual)
    await prisma.$transaction([
      prisma.notification.deleteMany({ where: { test_session_id: sessionId } }),
      prisma.payment.deleteMany({ where: { test_session_id: sessionId } }),
      prisma.booking.deleteMany({ where: { test_session_id: sessionId } }),
      prisma.room.deleteMany({ where: { test_session_id: sessionId } }),
      prisma.user.deleteMany({ where: { test_session_id: sessionId } }),
    ]);

    logger.info(`Teardown successful for session: ${sessionId}`);
    res.json({ message: `Session ${sessionId} cleaned up successfully` });
  } catch (error: any) {
    logger.error('Teardown Error: ' + error.message);
    res.status(500).json({ message: "Cleanup failed", error: error.message });
  }
};
