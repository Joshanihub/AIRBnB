// Import Sentry first, before any other modules
import './instrument.js';

import http from 'http';
import env from './config/env.js';
import app from './app.js';
import logger from './utils/logger.js';
import { checkDatabaseConnection } from './utils/healthCheck.js';
import PrismaService from './services/prisma.service.js';
import { initializeScheduler } from './utils/scheduler.js';

const PORT = Number(env.PORT);
const server = http.createServer(app);

const startServer = async () => {
  const dbConnected = await checkDatabaseConnection();

  if (!dbConnected && env.NODE_ENV === 'production') {
    logger.error('CRITICAL: Database connection failed. Shutting down...');
    process.exit(1);
  }

  server.listen(PORT, '0.0.0.0', () => {
    logger.info(`Hearth API running on port ${PORT}`);
    logger.info(`Mode: ${env.NODE_ENV}`);
    logger.info('Neon PostgreSQL + Prisma backend active');
    if (!dbConnected) {
      logger.warn('Server running with database connectivity issues in development mode');
    }

    // Initialize scheduled jobs after server starts
    try {
      initializeScheduler();
    } catch (error) {
      logger.error('Failed to initialize scheduler:', error);
      // Continue even if scheduler fails - don't crash the server
    }
  });
};

// Graceful shutdown
const shutdown = async () => {
  logger.info('Shutting down gracefully...');

  server.close(() => {
    logger.info('HTTP server closed');
  });

  await PrismaService.disconnect();
  logger.info('Database connections closed');

  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

startServer();
