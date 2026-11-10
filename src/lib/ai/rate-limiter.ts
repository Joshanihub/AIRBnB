/**
 * AI Rate Limiter
 * 
 * Server-side rate limiting for AI endpoints to prevent abuse.
 * Limits: 20 requests per hour per authenticated user.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

class AIRateLimiter {
  private store: Map<string, RateLimitEntry>;
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(limit: number = 20, windowMs: number = 60 * 60 * 1000) {
    this.store = new Map();
    this.limit = limit;
    this.windowMs = windowMs;
    
    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Check if a user has exceeded their rate limit
   * @param userId - The authenticated user's ID
   * @returns Object with allowed status and retry information
   */
  check(userId: string): { allowed: boolean; remaining: number; resetAt: number; retryAfter?: number } {
    const now = Date.now();
    const entry = this.store.get(userId);

    // No entry or expired entry - allow and create new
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

    // Existing entry - check limit
    if (entry.count >= this.limit) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
        retryAfter,
      };
    }

    // Increment count
    entry.count += 1;
    this.store.set(userId, entry);

    return {
      allowed: true,
      remaining: this.limit - entry.count,
      resetAt: entry.resetAt,
    };
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [userId, entry] of this.store.entries()) {
      if (entry.resetAt < now) {
        this.store.delete(userId);
      }
    }
  }

  /**
   * Reset rate limit for a specific user (admin use)
   */
  reset(userId: string): void {
    this.store.delete(userId);
  }

  /**
   * Get current usage for a user
   */
  getUsage(userId: string): { count: number; limit: number; resetAt: number } | null {
    const entry = this.store.get(userId);
    if (!entry || entry.resetAt < Date.now()) {
      return null;
    }
    return {
      count: entry.count,
      limit: this.limit,
      resetAt: entry.resetAt,
    };
  }
}

// Singleton instance
export const aiRateLimiter = new AIRateLimiter();

/**
 * Extract user ID from JWT token in request headers
 * @param authHeader - Authorization header value
 * @returns User ID or null if not authenticated
 */
export function extractUserIdFromAuth(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  try {
    const token = authHeader.substring(7);
    // Decode JWT without verification (verification should be done separately)
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    return payload.userId || payload.id || payload.sub || null;
  } catch {
    return null;
  }
}
