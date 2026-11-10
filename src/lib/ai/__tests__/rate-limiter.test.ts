/**
 * Unit tests for AI Rate Limiter
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { aiRateLimiter, extractUserIdFromAuth } from '../rate-limiter';

describe('AIRateLimiter', () => {
  beforeEach(() => {
    // Reset rate limiter before each test
    aiRateLimiter.reset('test-user-1');
    aiRateLimiter.reset('test-user-2');
  });

  it('should allow requests within limit', () => {
    const result1 = aiRateLimiter.check('test-user-1');
    expect(result1.allowed).toBe(true);
    expect(result1.remaining).toBe(19);

    const result2 = aiRateLimiter.check('test-user-1');
    expect(result2.allowed).toBe(true);
    expect(result2.remaining).toBe(18);
  });

  it('should block requests after limit exceeded', () => {
    // Make 20 requests (the limit)
    for (let i = 0; i < 20; i++) {
      const result = aiRateLimiter.check('test-user-1');
      expect(result.allowed).toBe(true);
    }

    // 21st request should be blocked
    const result = aiRateLimiter.check('test-user-1');
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfter).toBeGreaterThan(0);
  });

  it('should track different users separately', () => {
    // User 1 makes 20 requests
    for (let i = 0; i < 20; i++) {
      aiRateLimiter.check('test-user-1');
    }

    // User 1 is blocked
    const result1 = aiRateLimiter.check('test-user-1');
    expect(result1.allowed).toBe(false);

    // User 2 should still be allowed
    const result2 = aiRateLimiter.check('test-user-2');
    expect(result2.allowed).toBe(true);
    expect(result2.remaining).toBe(19);
  });

  it('should provide correct resetAt timestamp', () => {
    const result = aiRateLimiter.check('test-user-1');
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    expect(result.resetAt).toBeGreaterThan(now);
    expect(result.resetAt).toBeLessThanOrEqual(now + oneHour + 1000); // Allow 1s tolerance
  });

  it('should reset count after calling reset()', () => {
    // Make 10 requests
    for (let i = 0; i < 10; i++) {
      aiRateLimiter.check('test-user-1');
    }

    // Reset
    aiRateLimiter.reset('test-user-1');

    // Should start fresh
    const result = aiRateLimiter.check('test-user-1');
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(19);
  });

  it('should return correct usage info', () => {
    // Make 5 requests
    for (let i = 0; i < 5; i++) {
      aiRateLimiter.check('test-user-1');
    }

    const usage = aiRateLimiter.getUsage('test-user-1');
    expect(usage).not.toBeNull();
    expect(usage!.count).toBe(5);
    expect(usage!.limit).toBe(20);
  });

  it('should return null for users with no usage', () => {
    const usage = aiRateLimiter.getUsage('non-existent-user');
    expect(usage).toBeNull();
  });
});

describe('extractUserIdFromAuth', () => {
  it('should extract userId from valid JWT token', () => {
    // Create a mock JWT token (header.payload.signature)
    const payload = { userId: '12345', email: 'test@example.com' };
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64');
    const mockToken = `Bearer header.${encodedPayload}.signature`;

    const userId = extractUserIdFromAuth(mockToken);
    expect(userId).toBe('12345');
  });

  it('should extract id field if userId is not present', () => {
    const payload = { id: '67890', email: 'test@example.com' };
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64');
    const mockToken = `Bearer header.${encodedPayload}.signature`;

    const userId = extractUserIdFromAuth(mockToken);
    expect(userId).toBe('67890');
  });

  it('should extract sub field if userId and id are not present', () => {
    const payload = { sub: 'abc123', email: 'test@example.com' };
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64');
    const mockToken = `Bearer header.${encodedPayload}.signature`;

    const userId = extractUserIdFromAuth(mockToken);
    expect(userId).toBe('abc123');
  });

  it('should return null for missing authorization header', () => {
    const userId = extractUserIdFromAuth(null);
    expect(userId).toBeNull();
  });

  it('should return null for invalid Bearer token format', () => {
    const userId = extractUserIdFromAuth('InvalidToken');
    expect(userId).toBeNull();
  });

  it('should return null for malformed JWT token', () => {
    const userId = extractUserIdFromAuth('Bearer invalid.token');
    expect(userId).toBeNull();
  });

  it('should return null if payload has no user identifier', () => {
    const payload = { email: 'test@example.com' };
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64');
    const mockToken = `Bearer header.${encodedPayload}.signature`;

    const userId = extractUserIdFromAuth(mockToken);
    expect(userId).toBeNull();
  });
});
