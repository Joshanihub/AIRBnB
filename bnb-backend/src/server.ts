import http from 'http';
import app from './app';
import logger from './utils/logger';
import socketService from './services/socket.service';
// import './workers/invoice.worker'; // Disabled due to Redis issues
import { checkDatabaseConnection } from './utils/healthCheck';

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Initialize Real-time services
socketService.init(server);

const startServer = async () => {
  // Check DB before starting
  const dbConnected = await checkDatabaseConnection();

  if (!dbConnected && process.env.NODE_ENV === 'production') {
    logger.error('CRITICAL: Database connection failed. Shutting down...');
    process.exit(1);
  }

  server.listen(PORT, () => {
    logger.info(`🚀 Terminal API running on port ${PORT}`);
    logger.info(`🛠️  Mode: ${process.env.NODE_ENV}`);
    logger.info(`🔒 Security Hardening: Active`);
    if (!dbConnected) {
      logger.warn('⚠️ Server running with DB connection issues (Dev Mode)');
    }
  });
};

startServer();
