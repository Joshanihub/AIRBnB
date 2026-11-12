/**
 * AI Rate Limiter Middleware for Backend
 * 
 * Limits AI endpoint requests to 20 per hour per authenticated user
 */

import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

class AIRateLimiter {
  private store: Map<string, RateLimitEntry>;
  private readonly limit: number;
  private readonly windowMs: number;
  private cleanupInterval: NodeJS.Timeout | null;

  constructor(limit: number = 20, windowMs: number = 60 * 60 * 1000) {
    this.store = new Map();
    this.limit = limit;
    this.windowMs = windowMs;
    this.cleanupInterval = null;

    // Clean up expired entries every 5 minutes
    // In test environment, use shorter interval and allow unref to not block exit
    const interval = process.env.NODE_ENV === 'test' ? 30000 : 5 * 60 * 1000;
    this.cleanupInterval = setInterval(() => this.cleanup(), interval);

    // Allow process to exit even if interval is pending (doesn't block)
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  shutdown(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  check(userId: string): { allowed: boolean; remaining: number; resetAt: number; retryAfter?: number } {
    const now = Date.now();
    const entry = this.store.get(userId);

    if (!entry || entry.resetAt < now) {
      this.store.set(userId, {
        count: 1,
        resetAt: now + this.windowMs,
      });

      return {
        allowed: true,
        remaining: this.limit - 1,
        resetAt: now + this.windowMs,
      };
    }

    if (entry.count >= this.limit) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
        retryAfter,
      };
    }

    entry.count += 1;
    this.store.set(userId, entry);

    return {
      allowed: true,
      remaining: this.limit - entry.count,
      resetAt: entry.resetAt,
    };
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [userId, entry] of this.store.entries()) {
      if (entry.resetAt < now) {
        this.store.delete(userId);
      }
    }
  }
}

const aiRateLimiter = new AIRateLimiter();

export function aiRateLimitMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const userId = req.user?.id;

  if (!userId) {
    res.status(401).json({ message: 'Authentication required for AI features' });
    return;
  }

  const rateLimit = aiRateLimiter.check(userId.toString());

  if (!rateLimit.allowed) {
    res.set({
      'Retry-After': rateLimit.retryAfter!.toString(),
      'X-RateLimit-Limit': '20',
      'X-RateLimit-Remaining': '0',
      'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
    });
    res.status(429).json({ message: 'Rate limit exceeded. Please try again later.' });
    return;
  }

  // Add rate limit info to response headers
  res.set({
    'X-RateLimit-Limit': '20',
    'X-RateLimit-Remaining': rateLimit.remaining.toString(),
    'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
  });

  next();
}
