import PrismaService from '../services/prisma.service.js';
import logger from './logger.js';

export const checkDatabaseConnection = async () => {
  try {
    const isConnected = await PrismaService.checkConnection();
    if (isConnected) {
      logger.info('Neon PostgreSQL connection successful');
      return true;
    } else {
      throw new Error('Database connection check failed');
    }
  } catch (error) {
    logger.error('Neon PostgreSQL connection failed:', error);
    return false;
  }
};
