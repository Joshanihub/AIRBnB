// Import Sentry first, before any other modules
import '../instrument.js';

import http from 'http';
import env from './config/env.js';
import app from './app.js';
import logger from './utils/logger.js';
import { checkDatabaseConnection } from './utils/healthCheck.js';

const PORT = Number(env.PORT);
const server = http.createServer(app);

const startServer = async () => {
  const dbConnected = await checkDatabaseConnection();

  if (!dbConnected && env.NODE_ENV === 'production') {
    logger.error('CRITICAL: Supabase connection failed. Shutting down...');
    process.exit(1);
  }

  server.listen(PORT, '0.0.0.0', () => {
    logger.info(`Terminal API running on port ${PORT}`);
    logger.info(`Mode: ${env.NODE_ENV}`);
    logger.info('Supabase-only backend active');
    if (!dbConnected) {
      logger.warn('Server running with Supabase connectivity issues in development mode');
    }
  });
};

startServer();

