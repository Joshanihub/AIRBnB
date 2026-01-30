import http from 'http';
import app from './app';
import logger from './utils/logger';
import socketService from './services/socket.service';
import './workers/invoice.worker'; // Initialize workers

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Initialize Real-time services
socketService.init(server);

server.listen(PORT, () => {
  logger.info(`🚀 Terminal API running on port ${PORT}`);
  logger.info(`🛠️  Mode: ${process.env.NODE_ENV}`);
  logger.info(`🔒 Security Hardening: Active`);
});
