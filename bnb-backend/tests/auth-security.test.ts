/**
 * Authentication Security Tests
 * 
 * Tests the security boundaries of the authentication system:
 * - Web clients NEVER receive refresh tokens in JSON responses
 * - Mobile clients receive refresh tokens in JSON for SecureStore persistence
 * - CSRF protection for cookie-authenticated requests
 * - Proper logout and session revocation
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/services/prisma.service.js';

const TEST_USER = {
  email: `test.security.${Date.now()}@hearth.test`,
  password: 'SecureTest123!@#',
  name: 'Security Test User'
};

const mobileSpoofAttempts = [
  {
    label: 'URL query marker',
    loginPath: '/api/v1/auth/web/login?next=/mobile',
    refreshPath: '/api/v1/auth/web/refresh-token?next=/mobile',
    body: {},
  },
  {
    label: 'body markers',
    loginPath: '/api/v1/auth/web/login',
    refreshPath: '/api/v1/auth/web/refresh-token',
    body: { mobile_client: true, client_type: 'mobile' },
  },
  {
    label: 'platform header',
    loginPath: '/api/v1/auth/web/login',
    refreshPath: '/api/v1/auth/web/refresh-token',
    body: {},
    platform: 'ios',
  },
  {
    label: 'React Native user agent',
    loginPath: '/api/v1/auth/web/login',
    refreshPath: '/api/v1/auth/web/refresh-token',
    body: {},
    userAgent: 'React Native',
  },
];

let testUserId: string;
let webAccessToken: string;
let mobileAccessToken: string;
let mobileRefreshToken: string;
let csrfToken: string;
let csrfCookie: string;

describe('Authentication Security Tests', () => {
  beforeAll(async () => {
    // Get CSRF token and cookie for web requests
    const csrfResponse = await request(app).get('/api/v1/csrf-token');

    expect(csrfResponse.status).toBe(200);
    csrfToken = csrfResponse.body.csrfToken;
    expect(csrfToken).toBeDefined();
    expect(typeof csrfToken).toBe('string');

    // Extract CSRF cookie
    const setCookies = csrfResponse.headers['set-cookie'];
    if (setCookies) {
      const csrfCookieHeader = setCookies.find((c: string) => c.startsWith('csrf_token='));
      if (csrfCookieHeader) {
        csrfCookie = csrfCookieHeader.split(';')[0];
      }
    }
  });

  afterEach(async () => {
    // Intentionally empty - cleanup happens in afterAll
  });

  afterAll(async () => {
    // Cleanup: Delete test user if created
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

  describe('Web Client Token Confidentiality', () => {
    it('should NOT include refreshToken in signup response for web client', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/signup')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .set('User-Agent', 'Mozilla/5.0')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password,
          name: TEST_USER.name
        });

      expect(response.status).toBe(201);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.user).toBeDefined();

      // Critical: Web clients NEVER receive refreshToken in JSON
      expect(response.body.refreshToken).toBeUndefined();

      // Verify HttpOnly cookie is set
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
      const refreshTokenCookie = cookies?.find((c: string) => c.startsWith('refreshToken='));
      expect(refreshTokenCookie).toBeDefined();
      expect(refreshTokenCookie).toContain('HttpOnly');

      testUserId = response.body.user.id;
      webAccessToken = response.body.accessToken;
    });

    it('should NOT include refreshToken in login response for web client', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/login')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(response.status).toBe(200);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.refreshToken).toBeUndefined();

      const cookies = response.headers['set-cookie'];
      const refreshTokenCookie = cookies?.find((c: string) => c.startsWith('refreshToken='));
      expect(refreshTokenCookie).toBeDefined();
    });

    it('should NOT include refreshToken in refresh response for web client', async () => {
      // Login to get session
      const loginResponse = await request(app)
        .post('/api/v1/auth/web/login')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(loginResponse.status).toBe(200);
      const cookies = loginResponse.headers['set-cookie'];
      const refreshTokenCookie = cookies?.find((c: string) => c.startsWith('refreshToken='));
      const cookieValue = refreshTokenCookie!.split(';')[0];

      // Refresh using cookie
      const refreshResponse = await request(app)
        .post('/api/v1/auth/web/refresh-token')
        .set('Cookie', `${csrfCookie}; ${cookieValue}`)
        .set('X-CSRF-Token', csrfToken)
        .send({});

      expect(refreshResponse.status).toBe(200);
      expect(refreshResponse.body.accessToken).toBeDefined();
      expect(refreshResponse.body.refreshToken).toBeUndefined();
    });

    it.each(mobileSpoofAttempts)(
      'should not expose refreshToken to a web login using $label',
      async ({ loginPath, body, platform, userAgent }) => {
        const loginRequest = request(app)
          .post(loginPath)
          .set('Cookie', csrfCookie)
          .set('X-CSRF-Token', csrfToken);
        if (platform) loginRequest.set('X-Platform', platform);
        if (userAgent) loginRequest.set('User-Agent', userAgent);

        const response = await loginRequest.send({
          email: TEST_USER.email,
          password: TEST_USER.password,
          ...body,
        });

        expect(response.status).toBe(200);
        expect(response.body.refreshToken).toBeUndefined();
      },
    );

    it.each(mobileSpoofAttempts)(
      'should not expose refreshToken to a web refresh using $label',
      async ({ loginPath, refreshPath, body, platform, userAgent }) => {
        const loginResponse = await request(app)
          .post(loginPath.replace('?next=/mobile', ''))
          .set('Cookie', csrfCookie)
          .set('X-CSRF-Token', csrfToken)
          .send({ email: TEST_USER.email, password: TEST_USER.password });
        const refreshCookie = loginResponse.headers['set-cookie']?.find(
          (cookie: string) => cookie.startsWith('refreshToken='),
        );
        expect(refreshCookie).toBeDefined();

        const refreshRequest = request(app)
          .post(refreshPath)
          .set('Cookie', `${csrfCookie}; ${refreshCookie!.split(';')[0]}`)
          .set('X-CSRF-Token', csrfToken);
        if (platform) refreshRequest.set('X-Platform', platform);
        if (userAgent) refreshRequest.set('User-Agent', userAgent);

        const response = await refreshRequest.send(body);
        expect(response.status).toBe(200);
        expect(response.body.refreshToken).toBeUndefined();
      },
    );

    it('should accept a web refresh token only from the HttpOnly cookie', async () => {
      const loginResponse = await request(app)
        .post('/api/v1/auth/web/login')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({ email: TEST_USER.email, password: TEST_USER.password });
      const refreshCookie = loginResponse.headers['set-cookie']?.find(
        (cookie: string) => cookie.startsWith('refreshToken='),
      );
      const refreshToken = refreshCookie!.split(';')[0].slice('refreshToken='.length);

      const response = await request(app)
        .post('/api/v1/auth/web/refresh-token')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({ refreshToken });

      expect(response.status).toBe(400);
      expect(response.body.refreshToken).toBeUndefined();
    });
  });

  describe('Mobile Client Token Delivery', () => {
    it('should include refreshToken in signup response for mobile client', async () => {
      const mobileEmail = `test.mobile.${Date.now()}@hearth.test`;

      const response = await request(app)
        .post('/api/v1/auth/mobile/signup')
        .send({
          email: mobileEmail,
          password: TEST_USER.password,
          name: 'Mobile Test'
        });

      expect(response.status).toBe(201);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.refreshToken).toBeDefined();
      expect(typeof response.body.refreshToken).toBe('string');

      mobileAccessToken = response.body.accessToken;
      mobileRefreshToken = response.body.refreshToken;

      // Cleanup mobile test user
      await prisma.users.delete({ where: { id: response.body.user.id } }).catch(() => { });
    });

    it('should include refreshToken in login response for mobile client', async () => {
      const response = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(response.status).toBe(200);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.refreshToken).toBeDefined();

      mobileAccessToken = response.body.accessToken;
      mobileRefreshToken = response.body.refreshToken;
    });

    it('should include refreshToken in refresh response for mobile client', async () => {
      const response = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({
          refreshToken: mobileRefreshToken
        });

      expect(response.status).toBe(200);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.refreshToken).toBeDefined();
      expect(response.body.refreshToken).not.toBe(mobileRefreshToken);

      mobileRefreshToken = response.body.refreshToken;
    });
  });

  describe('CSRF Protection', () => {
    it('should reject web POST without CSRF token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(response.status).toBe(403);
      expect(response.body.code).toBe('CSRF_TOKEN_MISSING');
    });

    it('should not let platform or user-agent markers bypass web CSRF', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/login')
        .set('X-Platform', 'android')
        .set('User-Agent', 'React Native')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password,
        });

      expect(response.status).toBe(403);
      expect(response.body.code).toBe('CSRF_TOKEN_MISSING');
    });

    it('should reject web POST with invalid CSRF token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/login')
        .set('X-CSRF-Token', 'invalid-token')
        .set('Cookie', csrfCookie)
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(response.status).toBe(403);
      expect(response.body.code).toBe('CSRF_TOKEN_INVALID');
    });

    it('should accept web POST with valid CSRF token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/login')
        .set('X-CSRF-Token', csrfToken)
        .set('Cookie', csrfCookie)
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(response.status).toBe(200);
      expect(response.body.accessToken).toBeDefined();
    });

    it('should NOT require CSRF for mobile endpoints', async () => {
      const response = await request(app)
        .post('/api/v1/auth/mobile/login')
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(response.status).toBe(200);
      expect(response.body.refreshToken).toBeDefined();
    });

    it('should NOT require CSRF for GET requests', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
    });
  });

  describe('Legacy OTP compatibility', () => {
    it.each([
      '/send-otp',
      '/verify-otp',
      '/send-phone-otp',
      '/verify-phone-otp',
    ])('returns an explicit unavailable response for web OTP route %s', async (path) => {
      const response = await request(app)
        .post(`/api/v1/auth${path}`)
        .set('Authorization', `Bearer ${webAccessToken}`)
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({});

      expect(response.status).toBe(410);
      expect(response.body.code).toBe('OTP_UNAVAILABLE');
    });

    it.each([
      '/phone/request-otp',
      '/phone/verify',
      '/email/request-otp',
      '/email/verify',
    ])('returns an explicit unavailable response for mobile OTP route %s', async (path) => {
      const response = await request(app)
        .post(`/api/v1/auth/mobile${path}`)
        .send({});

      expect(response.status).toBe(410);
      expect(response.body.code).toBe('OTP_UNAVAILABLE');
    });
  });

  describe('Logout and Session Revocation', () => {
    it('should successfully logout web session and revoke token', async () => {
      // Clean up any leftover sessions from previous tests
      if (testUserId) {
        await prisma.sessions.deleteMany({ where: { user_id: testUserId } });
      }

      // Login
      const loginResponse = await request(app)
        .post('/api/v1/auth/web/login')
        .set('Cookie', csrfCookie)
        .set('X-CSRF-Token', csrfToken)
        .send({
          email: TEST_USER.email,
          password: TEST_USER.password
        });

      expect(loginResponse.status).toBe(200);
      const cookies = loginResponse.headers['set-cookie'];
      const refreshCookie = cookies?.find((c: string) => c.startsWith('refreshToken='));
      const cookieValue = refreshCookie!.split(';')[0];

      // Logout
      const logoutResponse = await request(app)
        .post('/api/v1/auth/web/logout')
        .set('X-CSRF-Token', csrfToken)
        .set('Cookie', `${csrfCookie}; ${cookieValue}`);

      expect(logoutResponse.status).toBe(200);
      expect(logoutResponse.body.message).toBe('Logout successful');

      // Verify session revoked
      const refreshResponse = await request(app)
        .post('/api/v1/auth/web/refresh-token')
        .set('X-CSRF-Token', csrfToken)
        .set('Cookie', `${csrfCookie}; ${cookieValue}`)
        .send({});

      expect(refreshResponse.status).toBe(401);
    });

    it('should successfully logout mobile session', async () => {
      // Clean up any leftover sessions from previous tests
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

      expect(loginResponse.status).toBe(200);
      const refreshToken = loginResponse.body.refreshToken;

      // Logout
      const logoutResponse = await request(app)
        .post('/api/v1/auth/mobile/logout')
        .send({ refreshToken });

      expect(logoutResponse.status).toBe(200);

      // Verify revoked
      const refreshResponse = await request(app)
        .post('/api/v1/auth/mobile/refresh-token')
        .send({ refreshToken });

      expect(refreshResponse.status).toBe(401);
    });

    it('should handle logout with no session gracefully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/web/logout')
        .set('X-CSRF-Token', csrfToken)
        .set('Cookie', csrfCookie)
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Logout successful');
    });
  });
});
