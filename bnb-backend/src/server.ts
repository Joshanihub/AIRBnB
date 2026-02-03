import http from 'http';
import env from './config/env';
import app from './app';
import logger from './utils/logger';
import socketService from './services/socket.service';
// import './workers/invoice.worker'; // Disabled due to Redis issues
import { checkDatabaseConnection } from './utils/healthCheck';

const PORT = Number(env.PORT);
const server = http.createServer(app);

// Initialize Real-time services
socketService.init(server);

const startServer = async () => {
  // Check DB before starting
  const dbConnected = await checkDatabaseConnection();

  if (!dbConnected && env.NODE_ENV === 'production') {
    logger.error('CRITICAL: Database connection failed. Shutting down...');
    process.exit(1);
  }

  server.listen(PORT, '0.0.0.0', () => {
    logger.info(`🚀 Terminal API running on port ${PORT}`);
    logger.info(`🛠️  Mode: ${env.NODE_ENV}`);
    logger.info(`🔒 Security Hardening: Active`);
    logger.info(`🌐 Server accessible at: http://0.0.0.0:${PORT}`);
    if (!dbConnected) {
      logger.warn('⚠️ Server running with DB connection issues (Dev Mode)');
    }
  });
};

startServer();
