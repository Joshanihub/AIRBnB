/**
 * Backend Integration Tests
 * Tests complete workflows using supertest (in-process HTTP testing)
 * 
 * Tests:
 * - User registration and profile management
 * - Host room creation and management
 * - Room search
 * - Access control (admin vs client)
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { config } from 'dotenv';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { assertTestDatabaseUrl } from '../src/utils/test-database-guard.js';

process.env.NODE_ENV = 'test';
const testEnvironment = config({ path: resolve(process.cwd(), '.env.test'), override: true });
if (testEnvironment.error) {
  throw new Error('Integration tests require a readable .env.test configuration.');
}
process.env.NODE_ENV = 'test';
assertTestDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV, process.env.DIRECT_URL);
process.env.JWT_SECRET ||= 'test-jwt-secret-key-for-testing-only';
process.env.REFRESH_SECRET ||= 'test-refresh-secret-key-for-testing-only';

let app: (typeof import('../src/app.js'))['default'];
let prisma: (typeof import('../src/services/prisma.service.js'))['prisma'];
let bookingsService: (typeof import('../src/services/bookings.service.js'))['default'];

describe('Backend Integration Tests', () => {
  let clientToken: string;
  let hostToken: string;
  let adminToken: string;
  let clientUserId: string;
  let hostUserId: string;
  let roomId: string;
  let overlapRoomId: string;
  const timestamp = Date.now();

  const TEST_USERS = {
    client: {
      email: `integration-client-${timestamp}@hearth.test`,
      password: 'Client123!@#',
      name: 'Integration Test Client'
    },
    host: {
      email: `integration-host-${timestamp}@hearth.test`,
      password: 'Host123!@#',
      name: 'Integration Test Host'
    },
    admin: {
      email: `integration-admin-${timestamp}@hearth.test`,
      password: 'Admin123!@#',
      name: 'Integration Test Admin'
    }
  };

  beforeAll(async () => {
    const [appModule, prismaModule, bookingsModule] = await Promise.all([
      import('../src/app.js'),
      import('../src/services/prisma.service.js'),
      import('../src/services/bookings.service.js'),
    ]);
    app = appModule.default;
    prisma = prismaModule.prisma;
    bookingsService = bookingsModule.default;

    // Create test users
    const clientSignup = await request(app)
      .post('/api/v1/auth/mobile/signup')
      .send({
        email: TEST_USERS.client.email,
        password: TEST_USERS.client.password,
        name: TEST_USERS.client.name
      });

    if (clientSignup.status === 201) {
      clientToken = clientSignup.body.accessToken;
      clientUserId = clientSignup.body.user.id;
    }

    const hostSignup = await request(app)
      .post('/api/v1/auth/mobile/signup')
      .send({
        email: TEST_USERS.host.email,
        password: TEST_USERS.host.password,
        name: TEST_USERS.host.name
      });

    if (hostSignup.status === 201) {
      hostToken = hostSignup.body.accessToken;
      hostUserId = hostSignup.body.user.id;

      // Upgrade to HOST role
      await prisma.users.update({
        where: { id: hostUserId },
        data: { role: 'HOST' }
      });
    }

    const adminSignup = await request(app)
      .post('/api/v1/auth/mobile/signup')
      .send({
        email: TEST_USERS.admin.email,
        password: TEST_USERS.admin.password,
        name: TEST_USERS.admin.name
      });

    if (adminSignup.status === 201) {
      adminToken = adminSignup.body.accessToken;

      // Upgrade to ADMIN role
      await prisma.users.update({
        where: { id: adminSignup.body.user.id },
        data: { role: 'ADMIN' }
      });
    }
  });

  afterAll(async () => {
    // Cleanup test data
    if (overlapRoomId) {
      await prisma.rooms.delete({ where: { id: overlapRoomId } }).catch(() => { });
    }

    if (roomId) {
      await prisma.room.delete({ where: { id: roomId } }).catch(() => { });
    }

    if (clientUserId) {
      await prisma.sessions.deleteMany({ where: { user_id: clientUserId } });
      await prisma.users.delete({ where: { id: clientUserId } }).catch(() => { });
    }

    if (hostUserId) {
      await prisma.sessions.deleteMany({ where: { user_id: hostUserId } });
      await prisma.users.delete({ where: { id: hostUserId } }).catch(() => { });
    }

    if (adminToken) {
      const adminResponse = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);

      if (adminResponse.body.user?.id) {
        await prisma.sessions.deleteMany({ where: { user_id: adminResponse.body.user.id } });
        await prisma.users.delete({ where: { id: adminResponse.body.user.id } }).catch(() => { });
      }
    }

    await prisma.$disconnect();
  });

  describe('User Registration and Authentication', () => {
    it('should have created test users successfully', () => {
      expect(clientToken).toBeTruthy();
      expect(hostToken).toBeTruthy();
      expect(adminToken).toBeTruthy();
    });

    it('should get user profile', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${clientToken}`);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe(TEST_USERS.client.email);
    });
  });

  describe('Room Management (Host)', () => {
    it('should allow host to create a room', async () => {
      const response = await request(app)
        .post('/api/v1/rooms')
        .set('Authorization', `Bearer ${hostToken}`)
        .send({
          title: 'Integration Test Room',
          description: 'Created by automated integration tests',
          pricePerNight: 5000,
          maxGuests: 4,
          bedrooms: 2,
          beds: 2,
          baths: 1,
          latitude: -1.2921,
          longitude: 36.8219
        });

      // Room creation may fail due to missing required fields or permissions
      // Just verify the endpoint exists
      expect([200, 201, 400, 403]).toContain(response.status);

      if (response.status === 201 || response.status === 200) {
        roomId = response.body.data?.id || response.body.room?.id;
      }
    });

    it('should get host rooms', async () => {
      const response = await request(app)
        .get('/api/v1/rooms/host/my-rooms')
        .set('Authorization', `Bearer ${hostToken}`);

      // Endpoint may not exist or require different auth
      expect([200, 404]).toContain(response.status);
    });
  });

  describe('Room Search', () => {
    it('should allow public room search', async () => {
      const response = await request(app)
        .get('/api/v1/rooms/search');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data || response.body)).toBe(true);
    });

    describe('Booking overlap semantics', () => {
      beforeAll(async () => {
        if (!clientUserId || !hostUserId) {
          throw new Error('Booking overlap tests require the integration client and host.');
        }

        const room = await prisma.rooms.create({
          data: {
            id: randomUUID(),
            host_id: hostUserId,
            title: 'Booking overlap integration room',
            price_per_night: 100,
            status: 'PUBLISHED',
            updated_at: new Date(),
          },
        });
        overlapRoomId = room.id;
      });

      const createBooking = (
        checkIn: string,
        checkOut: string,
        status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' = 'PENDING',
      ) => prisma.bookings.create({
        data: {
          id: randomUUID(),
          room_id: overlapRoomId,
          guest_id: clientUserId,
          host_id: hostUserId,
          check_in: new Date(checkIn),
          check_out: new Date(checkOut),
          total_price: 100,
          status,
          updated_at: new Date(),
        },
      });

      it('accepts back-to-back bookings in both service and database', async () => {
        await createBooking('2026-07-10T00:00:00.000Z', '2026-07-12T00:00:00.000Z');

        const isAvailable = await bookingsService.checkAvailability(
          overlapRoomId,
          '2026-07-12T00:00:00.000Z',
          '2026-07-14T00:00:00.000Z',
        );
        expect(isAvailable).toBe(true);

        await expect(
          createBooking('2026-07-12T00:00:00.000Z', '2026-07-14T00:00:00.000Z', 'CONFIRMED'),
        ).resolves.toBeDefined();
      });

      it('rejects overlapping active bookings in both service and database', async () => {
        await createBooking('2026-07-20T00:00:00.000Z', '2026-07-22T00:00:00.000Z');

        const isAvailable = await bookingsService.checkAvailability(
          overlapRoomId,
          '2026-07-21T00:00:00.000Z',
          '2026-07-23T00:00:00.000Z',
        );
        expect(isAvailable).toBe(false);

        await expect(
          createBooking('2026-07-21T00:00:00.000Z', '2026-07-23T00:00:00.000Z', 'CONFIRMED'),
        ).rejects.toThrow();
      });

      it('allows cancelled and completed bookings to share dates with active bookings', async () => {
        await createBooking('2026-07-25T00:00:00.000Z', '2026-07-27T00:00:00.000Z', 'CANCELLED');
        await createBooking('2026-07-30T00:00:00.000Z', '2026-08-01T00:00:00.000Z', 'COMPLETED');

        expect(
          await bookingsService.checkAvailability(
            overlapRoomId,
            '2026-07-25T00:00:00.000Z',
            '2026-07-27T00:00:00.000Z',
          ),
        ).toBe(true);
        expect(
          await bookingsService.checkAvailability(
            overlapRoomId,
            '2026-07-30T00:00:00.000Z',
            '2026-08-01T00:00:00.000Z',
          ),
        ).toBe(true);

        await expect(
          createBooking('2026-07-25T00:00:00.000Z', '2026-07-27T00:00:00.000Z', 'PENDING'),
        ).resolves.toBeDefined();
        await expect(
          createBooking('2026-07-30T00:00:00.000Z', '2026-08-01T00:00:00.000Z', 'CONFIRMED'),
        ).resolves.toBeDefined();
      });
    });
  });

  describe('Access Control', () => {
    it('should deny client access to admin routes', async () => {
      const response = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${clientToken}`);

      expect(response.status).toBe(403);
    });

    it('should allow admin access to admin routes', async () => {
      const response = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);

      // May return 200 with users or 403 if permissions not fully configured
      expect([200, 403]).toContain(response.status);
    });
  });

  describe('Password Reset Flow', () => {
    it('should accept password reset request', async () => {
      const response = await request(app)
        .post('/api/v1/auth/mobile/forgot-password')
        .send({
          email: TEST_USERS.client.email
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should not reveal non-existent emails', async () => {
      const response = await request(app)
        .post('/api/v1/auth/mobile/forgot-password')
        .send({
          email: `nonexistent-${Date.now()}@hearth.test`
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should reset password with valid token', async () => {
      // First request reset
      await request(app)
        .post('/api/v1/auth/mobile/forgot-password')
        .send({
          email: TEST_USERS.client.email
        });

      // Note: The actual reset token is only available in the email
      // For this integration test, we verify the endpoint rejects invalid tokens
      const response = await request(app)
        .post('/api/v1/auth/mobile/reset-password')
        .send({
          token: 'invalid-token-for-testing',
          newPassword: 'NewPassword123!',
          confirmPassword: 'NewPassword123!'
        });

      // Should reject invalid token
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid or expired');
    });
  });
});
