import { PrismaClient } from '../generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const { Pool } = pg;

/**
 * Prisma Database Service
 * Provides a singleton Prisma Client instance for database operations
 * Uses PostgreSQL adapter for Prisma 7.x compatibility with Neon
 */
class PrismaService {
  private static instance: PrismaClient | null = null;

  /**
   * Get the Prisma Client instance
   * Creates a new instance if one doesn't exist
   */
  static getClient(): PrismaClient {
    if (!PrismaService.instance) {
      const connectionString = process.env.DATABASE_URL;

      if (!connectionString) {
        console.error('DATABASE_URL not found in environment variables');
        throw new Error('DATABASE_URL environment variable is not set');
      }

      console.log('[Prisma] Initializing PostgreSQL adapter with Neon database');

      // Create PostgreSQL connection pool
      // Neon serverless databases can have cold start latency
      const pool = new Pool({
        connectionString,
        max: 20, // Increased for concurrent test execution
        idleTimeoutMillis: 60000,
        connectionTimeoutMillis: 30000, // Increased for Neon cold starts
      });

      // Create PostgreSQL adapter
      const adapter = new PrismaPg(pool);

      // Create Prisma Client with adapter
      PrismaService.instance = new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
      });

      console.log('[Prisma] Client initialized successfully');
    }
    return PrismaService.instance;
  }

  /**
   * Disconnect from the database
   * Should be called when the application shuts down
   */
  static async disconnect(): Promise<void> {
    if (PrismaService.instance) {
      await PrismaService.instance.$disconnect();
      PrismaService.instance = null;
    }
  }

  /**
   * Check database connection health
   */
  static async checkConnection(): Promise<boolean> {
    try {
      const client = PrismaService.getClient();
      await client.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      console.error('Database connection check failed:', error);
      return false;
    }
  }
}

// Export the getClient method directly instead of calling it at module load
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = PrismaService.getClient();
    return (client as any)[prop];
  }
});

export default PrismaService;
