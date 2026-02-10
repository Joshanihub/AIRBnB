const request = require('supertest');
const app = require('./src/app.js');
const prisma = require('./src/config/db.js');

describe('Subscription Integration Tests', () => {
  let testUser;
  let testPlan;
  let authToken;

  beforeAll(async () => {
    // Create test user
    testUser = await prisma.user.create({
      data: {
        email: 'test-subscription@example.com',
        name: 'Test User',
        passwordHash: 'hashedpassword',
        role: 'HOST'
      }
    });

    // Create test plan
    testPlan = await prisma.plan.create({
      data: {
        name: 'Test Plan',
        price: 10,
        interval: 'monthly',
        trial_days: 7,
        is_active: true,
        type: 'HOST'
      }
    });

    // Login to get token (assuming auth works)
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test-subscription@example.com',
        password: 'password'
      });

    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.subscription.deleteMany({
      where: { user_id: testUser.id }
    });
    await prisma.plan.deleteMany({
      where: { name: 'Test Plan' }
    });
    await prisma.user.deleteMany({
      where: { email: 'test-subscription@example.com' }
    });
  });

  describe('Subscription Lifecycle', () => {
    it('should create trial subscription for new user', async () => {
      const response = await request(app)
        .post('/api/v1/subscriptions/subscribe')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ plan_id: testPlan.id });

      expect(response.status).toBe(200);
      expect(response.body.subscription.status).toBe('trialing');
      expect(response.body.subscription.trial_end).toBeTruthy();
    });

    it('should enforce subscription limits on property creation', async () => {
      // First create a property (assuming limit is 1 for test plan)
      const propertyResponse = await request(app)
        .post('/api/v1/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Property',
          description: 'Test Description',
          price_per_night: 100,
          capacity: 2
        });

      expect(propertyResponse.status).toBe(201);

      // Second property should be blocked
      const blockedResponse = await request(app)
        .post('/api/v1/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Property 2',
          description: 'Test Description 2',
          price_per_night: 100,
          capacity: 2
        });

      expect(blockedResponse.status).toBe(403);
      expect(blockedResponse.body.message).toContain('does not allow this action');
    });

    it('should handle payment failure and grace period', async () => {
      // Simulate payment failure by updating subscription status
      await prisma.subscription.updateMany({
        where: { user_id: testUser.id },
        data: {
          status: 'pending_payment',
          grace_period_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        }
      });

      // Should still allow access during grace period
      const propertyResponse = await request(app)
        .post('/api/v1/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Grace Period Property',
          description: 'Test during grace period',
          price_per_night: 100,
          capacity: 2
        });

      expect(propertyResponse.status).toBe(201);
    });
  });

  describe('Search Functionality', () => {
    beforeAll(async () => {
      // Create test properties
      await prisma.room.create({
        data: {
          owner_id: testUser.id,
          name: 'Beach House',
          description: 'Beautiful beach house',
          price_per_night: 150,
          capacity: 4,
          latitude: -1.2864,
          longitude: 36.8172,
          address: 'Nairobi, Kenya',
          category: 'STAY',
          is_published: true
        }
      });

      await prisma.room.create({
        data: {
          owner_id: testUser.id,
          name: 'Safari Experience',
          description: 'Amazing safari',
          price_per_night: 200,
          capacity: 2,
          latitude: -1.2864,
          longitude: 36.8172,
          address: 'Nairobi, Kenya',
          category: 'EXPERIENCE',
          is_published: true
        }
      });
    });

    it('should search rooms with filters', async () => {
      const response = await request(app)
        .get('/api/v1/search/rooms')
        .query({
          category: 'STAY',
          min_price: 100,
          max_price: 200,
          guests: 2
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0].category).toBe('STAY');
    });

    it('should return search suggestions', async () => {
      const response = await request(app)
        .get('/api/v1/search/suggestions')
        .query({ query: 'beach' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.suggestions)).toBe(true);
    });

    it('should get popular destinations', async () => {
      const response = await request(app)
        .get('/api/v1/search/destinations/popular');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.destinations)).toBe(true);
    });
  });
});
