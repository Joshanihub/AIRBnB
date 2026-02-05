import { Request, Response, NextFunction } from 'express';
import NodeCache from 'node-cache';

// Initialize a new cache.
// stdTTL (Standard Time To Live): The default time in seconds that a cache entry will be kept. 0 = unlimited.
// checkperiod: The period in seconds to check for and delete expired entries.
const cache = new NodeCache({ stdTTL: 60 * 5, checkperiod: 60 * 10 }); // Cache for 5 minutes

export const cacheMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const key = req.originalUrl;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      console.log(`Cache HIT for key: ${key}`);
      return res.status(200).json(JSON.parse(cachedResponse as string));
    } else {
      console.log(`Cache MISS for key: ${key}`);
      // Overwrite res.send to cache the response before sending it
      const originalSend = res.send.bind(res);
      res.send = (body) => {
        try {
          // We only cache successful responses
          if (res.statusCode >= 200 && res.statusCode < 300) {
            cache.set(key, body);
            console.log(`Cached new response for key: ${key}`);
          }
        } catch (error) {
          console.error("Failed to cache response:", error);
        }
        return originalSend(body);
      };
      next();
    }
  } catch (err) {
    // In case of any error with the cache, we just proceed without it.
    console.error("Cache middleware error:", err);
    next();
  }
};

export const clearCacheForKey = (key: string) => {
    if (cache.has(key)) {
        cache.del(key);
        console.log(`Cache cleared for key: ${key}`);
    }
};

export const clearAllCache = () => {
    cache.flushAll();
    console.log("All cache cleared.");
};
