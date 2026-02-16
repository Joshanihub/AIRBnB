import { createClient, RedisClientType } from 'redis';
import logger from '../utils/logger.js';

export class CacheService {
  private client: RedisClientType | null = null;
  private isConnected: boolean = false;
  private redisDisabled: boolean = false;
  private memoryCache: Map<string, { value: string; expiry: number }> = new Map();

  constructor() {
    this.redisDisabled = process.env.DISABLE_REDIS === 'true';
    
    if (!this.redisDisabled) {
      this.client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        socket: {
          connectTimeout: 60000,
        },
      });

      this.client.on('error', (err) => {
        logger.error('Redis Client Error:', err);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        logger.info('Connected to Redis');
        this.isConnected = true;
      });

      this.client.on('disconnect', () => {
        logger.info('Disconnected from Redis');
        this.isConnected = false;
      });
    } else {
      logger.info('Redis is disabled, using memory cache');
    }
  }

  async connect(): Promise<void> {
    if (!this.isConnected && this.client) {
      await this.client.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected && this.client) {
      await this.client.disconnect();
    }
  }

  // Generic cache methods
  async get(key: string): Promise<string | null> {
    if (this.redisDisabled) {
      const cached = this.memoryCache.get(key);
      if (!cached) return null;
      
      if (Date.now() > cached.expiry) {
        this.memoryCache.delete(key);
        return null;
      }
      
      return cached.value;
    }

    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        const result = await this.client.get(key);
        return result as string | null;
      }
      return null;
    } catch (error) {
      logger.error('Cache get error:', error);
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.redisDisabled) {
      const expiry = ttlSeconds ? Date.now() + (ttlSeconds * 1000) : Date.now() + (300 * 1000); // Default 5 minutes
      this.memoryCache.set(key, { value, expiry });
      return;
    }

    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        if (ttlSeconds) {
          await this.client.setEx(key, ttlSeconds, value);
        } else {
          await this.client.set(key, value);
        }
      }
    } catch (error) {
      logger.error('Cache set error:', error);
    }
  }

  async del(key: string): Promise<void> {
    if (this.redisDisabled) {
      this.memoryCache.delete(key);
      return;
    }

    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        await this.client.del(key);
      }
    } catch (error) {
      logger.error('Cache del error:', error);
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        const result = await this.client.exists(key);
        return result === 1;
      }
      return false;
    } catch (error) {
      logger.error('Cache exists error:', error);
      return false;
    }
  }

  // Search-specific cache methods
  async getSearchResults(queryKey: string): Promise<any[] | null> {
    const cached = await this.get(`search:${queryKey}`);
    return cached ? JSON.parse(cached) : null;
  }

  async setSearchResults(queryKey: string, results: any[], ttlSeconds: number = 300): Promise<void> {
    await this.set(`search:${queryKey}`, JSON.stringify(results), ttlSeconds);
  }

  async invalidateSearchCache(): Promise<void> {
    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        const keys = await this.client.keys('search:*');
        if (keys.length > 0) {
          await this.client.del(keys);
        }
      }
    } catch (error) {
      logger.error('Search cache invalidation error:', error);
    }
  }

  // Session cache methods
  async getSession(sessionId: string): Promise<any | null> {
    const cached = await this.get(`session:${sessionId}`);
    return cached ? JSON.parse(cached) : null;
  }

  async setSession(sessionId: string, sessionData: any, ttlSeconds: number = 3600): Promise<void> {
    await this.set(`session:${sessionId}`, JSON.stringify(sessionData), ttlSeconds);
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.del(`session:${sessionId}`);
  }

  // User subscription cache
  async getUserSubscription(userId: number): Promise<any | null> {
    const cached = await this.get(`subscription:user:${userId}`);
    return cached ? JSON.parse(cached) : null;
  }

  async setUserSubscription(userId: number, subscription: any, ttlSeconds: number = 600): Promise<void> {
    await this.set(`subscription:user:${userId}`, JSON.stringify(subscription), ttlSeconds);
  }

  async invalidateUserSubscription(userId: number): Promise<void> {
    await this.del(`subscription:user:${userId}`);
  }

  // Feature access cache
  async getFeatureAccess(userId: number, featureCode: string): Promise<boolean | null> {
    const cached = await this.get(`feature:${userId}:${featureCode}`);
    return cached ? JSON.parse(cached) : null;
  }

  async setFeatureAccess(userId: number, featureCode: string, hasAccess: boolean, ttlSeconds: number = 300): Promise<void> {
    await this.set(`feature:${userId}:${featureCode}`, JSON.stringify(hasAccess), ttlSeconds);
  }

  async invalidateFeatureAccess(userId: number): Promise<void> {
    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        const keys = await this.client.keys(`feature:${userId}:*`);
        if (keys.length > 0) {
          await this.client.del(keys);
        }
      }
    } catch (error) {
      logger.error('Feature access cache invalidation error:', error);
    }
  }

  // Popular destinations cache
  async getPopularDestinations(): Promise<any[] | null> {
    const cached = await this.get('popular_destinations');
    return cached ? JSON.parse(cached) : null;
  }

  async setPopularDestinations(destinations: any[], ttlSeconds: number = 3600): Promise<void> {
    await this.set('popular_destinations', JSON.stringify(destinations), ttlSeconds);
  }

  // Health check
  async ping(): Promise<boolean> {
    try {
      if (!this.isConnected) await this.connect();
      if (this.client) {
        const result = await this.client.ping();
        return result === 'PONG';
      }
      return false;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const cacheService = new CacheService();
