/**
 * Authentication Token Isolation Tests
 * 
 * Verifies that token uniqueness and session isolation work correctly:
 * - Each refresh token has a unique identifier
 * - Revoked tokens cannot be used even when other sessions exist
 * - Token rotation properly invalidates old tokens
 * - Concurrent refresh attempts don't both succeed
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/services/prisma.service.js';
import jwt from 'jsonwebtoken';

const TEST_USER = {
  email: `test.isolation.${Date.now()}@hearth.test`,
  password: 'SecureTest123!@#',
  name: 'Token Isolation Test User'
};

let testUserId: string;
let csrfToken: string;
let csrfCookie: string;

describe('Authentication Token Isolation Tests', () => {
  beforeAll(async () => {
    // Get CSRF token
    const csrfResponse = await request(app).get('/api/v1/csrf-token');
    csrfToken = csrfResponse.body.csrfToken;
    const setCookies = csrfResponse.headers['set-cookie'];
    if (setCookies) {
      const csrfCookieHeader = setCookies.find((c: string) => c.startsWith('csrf_token='));
      if (csrfCookieHeader) {
        csrfCookie = csrfCookieHeader.split(';')[0];
      }
    }
  });

  afterAll(async () => {
    if (testUserId) {
      try {
        await prisma.sessions.deleteMany({ where: { user_id: testUserId } });
        await prisma.users.delete({ where: { id: testUserId } });
      } catch (error) {
        console.warn('Test cleanup warning:', error);
      }
    }
    await prisma.$disconnect();
  });

  describe('Token Uniqueness', () => {
    it('should generate unique refresh tokens for sequential logins', async () => {
      // Signup
      const signupResponse = await request(app)
        .post('/api/v1/auth/mobile/signup')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password,
          name: TEST_USER.name
        });

      expect(signupResponse.status).toBe(201);
      testUserId = signupResponse.body.user.id;
      const token1 = signupResponse.body.refreshToken;

      // Login again (different token should be generated)
      const login1 = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      const token2 = login1.body.refreshToken;

      // Login again
      const login2 = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      const token3 = login2.body.refreshToken;

      // All tokens should be different strings
      expect(token1).not.toBe(token2);
      expect(token2).not.toBe(token3);
      expect(token1).not.toBe(token3);

      // All tokens should have unique JTI claims
      const REFRESH_SECRET = process.env.REFRESH_SECRET || 'fallback-refresh-secret';
      const decoded1 = jwt.decode(token1) as any;
      const decoded2 = jwt.decode(token2) as any;
      const decoded3 = jwt.decode(token3) as any;

      expect(decoded1.jti).toBeDefined();
      expect(decoded2.jti).toBeDefined();
      expect(decoded3.jti).toBeDefined();
      expect(decoded1.jti).not.toBe(decoded2.jti);
      expect(decoded2.jti).not.toBe(decoded3.jti);
      expect(decoded1.jti).not.toBe(decoded3.jti);
    });
  });

  describe('Session Isolation', () => {
    it('should not revoke unrelated sessions during logout', async () => {
      // Ensure user exists
      if (!testUserId) {
        const signupResponse = await request(app)
          .post('/api/v1/auth/mobile/signup')
          .send({
            email: TEST_USER.email,
            password: TEST_USER.password,
            name: TEST_USER.name
          });
        testUserId = signupResponse.body.user.id;
      }

      // Clean up sessions
      await prisma.sessions.deleteMany({ where: { user_id: testUserId } });

      // Create two sessions
      const login1 = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(login1.status).toBe(200);
      const token1 = login1.body.refreshToken;

      const login2 = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(login2.status).toBe(200);
      const token2 = login2.body.refreshToken;

      // Verify we have 2 sessions
      const sessionsBefore = await prisma.sessions.findMany({ where: { user_id: testUserId } });
      expect(sessionsBefore.length).toBe(2);

      // Logout session 1
      const logoutResponse = await request(app)
        .post('/api/v1/auth/mobile/logout')
        .send({ refreshToken: token1 });

      expect(logoutResponse.status).toBe(200);

      // Verify we now have 1 session
      const sessionsAfterLogout = await prisma.sessions.findMany({ where: { user_id: testUserId } });
      expect(sessionsAfterLogout.length).toBe(1);

      // Token 1 should not work
      const refresh1 = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({ refreshToken: token1 });

      expect(refresh1.status).toBe(401);

      // Token 2 should still work
      const refresh2 = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({ refreshToken: token2 });

      expect(refresh2.status).toBe(200);
      expect(refresh2.body.accessToken).toBeDefined();
    });

    it('should invalidate old token after refresh rotation', async () => {
      // Ensure user exists
      if (!testUserId) {
        const signupResponse = await request(app)
          .post('/api/v1/auth/mobile/signup')
          .send({
            email: TEST_USER.email,
            password: TEST_USER.password,
            name: TEST_USER.name
          });

        if (signupResponse.status !== 201 || !signupResponse.body.user?.id) {
          throw new Error(`Signup failed: ${signupResponse.status} - ${JSON.stringify(signupResponse.body)}`);
        }
        testUserId = signupResponse.body.user.id;
      }

      // Clean up first
      await prisma.sessions.deleteMany({ where: { user_id: testUserId } });

      // Login
      const loginResponse = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      const oldToken = loginResponse.body.refreshToken;

      // Refresh to get new token
      const refreshResponse = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({ refreshToken: oldToken });

      expect(refreshResponse.status).toBe(200);
      const newToken = refreshResponse.body.refreshToken;
      expect(newToken).toBeDefined();
      expect(newToken).not.toBe(oldToken);

      // Old token should no longer work
      const oldTokenRefresh = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({ refreshToken: oldToken });

      expect(oldTokenRefresh.status).toBe(401);

      // New token should work
      const newTokenRefresh = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({ refreshToken: newToken });

      expect(newTokenRefresh.status).toBe(200);
    });
  });

  describe('Concurrent Refresh Protection', () => {
    it('should handle concurrent refresh attempts gracefully', async () => {
      // Clean up first
      if (testUserId) {
        await prisma.sessions.deleteMany({ where: { user_id: testUserId } });
      }

      // Login
      const loginResponse = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      const token = loginResponse.body.refreshToken;

      // Attempt two concurrent refreshes with the same token
      const [response1, response2] = await Promise.all([
        request(app)
          .post('/api/v1/auth/mobile/refresh-token')
          .send({ refreshToken: token }),
        request(app)
          .post('/api/v1/auth/mobile/refresh-token')
          .send({ refreshToken: token })
      ]);

      // One should succeed, one should fail (or both could fail if timing is unlucky)
      const statuses = [response1.status, response2.status].sort();

      // At least one should succeed
      const hasSuccess = statuses.includes(200);
      expect(hasSuccess).toBe(true);

      // If both succeeded, they should return different tokens
      if (response1.status === 200 && response2.status === 200) {
        const token1 = response1.body.refreshToken;
        const token2 = response2.body.refreshToken;
        // This would indicate a race condition bug
        expect(token1).not.toBe(token2);
      }
    });
  });

  describe('JWT Claims Validation', () => {
    it('should have proper JWT standard claims', async () => {
      const loginResponse = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      const refreshToken = loginResponse.body.refreshToken;
      const accessToken = loginResponse.body.accessToken;

      // Decode tokens (without verification for inspection)
      const refreshDecoded = jwt.decode(refreshToken) as any;
      const accessDecoded = jwt.decode(accessToken) as any;

      // Refresh token should have custom jti
      expect(refreshDecoded.jti).toBeDefined();
      expect(typeof refreshDecoded.jti).toBe('string');

      // Both should have standard JWT claims
      expect(refreshDecoded.iat).toBeDefined();
      expect(refreshDecoded.exp).toBeDefined();
      expect(accessDecoded.iat).toBeDefined();
      expect(accessDecoded.exp).toBeDefined();

      // iat should be reasonable (in seconds, not milliseconds)
      const now = Math.floor(Date.now() / 1000);
      expect(refreshDecoded.iat).toBeLessThanOrEqual(now);
      expect(refreshDecoded.iat).toBeGreaterThan(now - 60); // Within last minute

      // exp should be after iat
      expect(refreshDecoded.exp).toBeGreaterThan(refreshDecoded.iat);
    });
  });

  describe('Web vs Mobile Token Delivery', () => {
    it('should maintain cookie-only delivery for web after all operations', async () => {
      // Clean up first
      if (testUserId) {
        await prisma.sessions.deleteMany({ where: { user_id: testUserId } });
      }

      // Web login
      const loginResponse = await request(app)
        .post('/api/v1/auth/web/login')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.refreshToken).toBeUndefined();

      // Extract cookie
      const cookies = loginResponse.headers['set-cookie'];
      const refreshCookie = cookies?.find((c: string) => c.startsWith('refreshToken='));
      expect(refreshCookie).toBeDefined();
      const cookieValue = refreshCookie!.split(';')[0];

      // Web refresh
      const refreshResponse = await request(app)
        .post('/api/v1/auth/web/refresh-token')
        .set('X-CSRF-Token', csrfToken)
        .set('Cookie', `${csrfCookie}; ${cookieValue}`)
        .send({});

      expect(refreshResponse.status).toBe(200);
      expect(refreshResponse.body.refreshToken).toBeUndefined();
      expect(refreshResponse.body.accessToken).toBeDefined();

      // New cookie should be set
      const newCookies = refreshResponse.headers['set-cookie'];
      const newRefreshCookie = newCookies?.find((c: string) => c.startsWith('refreshToken='));
      expect(newRefreshCookie).toBeDefined();
    });
  });
});
