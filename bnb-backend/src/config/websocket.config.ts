/**
 * WebSocket Configuration
 * Initializes and configures WebSocket service with the HTTP server
 */

import { createServer } from 'http';
import { initializeWebSocket } from '../services/websocket.service.js';
import logger from '../utils/logger.js';

let wsInitialized = false;

export const initializeWebSocketServer = (app: any) => {
  if (wsInitialized) {
    logger.warn('WebSocket server already initialized');
    return;
  }

  try {
    // Create HTTP server if not already created
    const server = createServer(app);
    
    // Initialize WebSocket service
    const wsService = initializeWebSocket(server);
    
    // Store WebSocket service reference globally for access from other services
    (global as any).websocketService = wsService;
    
    wsInitialized = true;
    
    logger.info('WebSocket server initialized successfully');
    
    // Log WebSocket stats every 5 minutes
    setInterval(() => {
      const stats = wsService.getStats();
      logger.info('WebSocket Stats:', stats);
    }, 5 * 60 * 1000);
    
    return server;
  } catch (error) {
    logger.error('Failed to initialize WebSocket server:', error);
    throw error;
  }
};

export const getWebSocketService = () => {
  return (global as any).websocketService || null;
};
