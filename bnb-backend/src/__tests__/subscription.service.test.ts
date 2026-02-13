import { SubscriptionService } from '../services/subscription.service.js';
import prisma from '../config/db.js';

// Mock dependencies
jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    plan: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    subscription: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    room: {
      count: jest.fn(),
    },
    usageRecord: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
    },
    feature: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(prisma);

describe('SubscriptionService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('checkFeatureAccess', () => {
    it('should return true for active subscription with valid feature access', async () => {
      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'active',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date(),
        Plan: {
          PlanFeature: [
            {
              Feature: { code: 'properties_limit' },
              limit: 5
            }
          ]
        }
      };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSubscription);
      mockPrisma.room.count.mockResolvedValue(3);

      const result = await SubscriptionService.checkFeatureAccess(1, 'properties_limit');

      expect(result).toBe(true);
      expect(mockPrisma.room.count).toHaveBeenCalledWith({
        where: { owner_id: 1 }
      });
    });

    it('should return false when usage exceeds limit', async () => {
      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'active',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date(),
        Plan: {
          PlanFeature: [
            {
              Feature: { code: 'properties_limit' },
              limit: 2
            }
          ]
        }
      };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSubscription);
      mockPrisma.room.count.mockResolvedValue(3);

      const result = await SubscriptionService.checkFeatureAccess(1, 'properties_limit');

      expect(result).toBe(false);
    });

    it('should return true for unlimited features', async () => {
      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'active',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date(),
        Plan: {
          PlanFeature: [
            {
              Feature: { code: 'basic_listing' },
              limit: null
            }
          ]
        }
      };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSubscription);

      const result = await SubscriptionService.checkFeatureAccess(1, 'basic_listing');

      expect(result).toBe(true);
    });

    it('should check default access when no active subscription', async () => {
      mockPrisma.subscription.findFirst.mockResolvedValue(null);
      mockPrisma.user.findUnique.mockResolvedValue({ 
        id: 1, 
        name: 'Test User',
        is_active: true,
        email: 'test@example.com',
        phone: '+1234567890',
        passwordHash: 'hashedpassword',
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        role: 'HOST',
        auth_provider: 'EMAIL',
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null
      });
      mockPrisma.plan.findFirst.mockResolvedValue({
        id: 1,
        created_at: new Date(),
        name: 'Free',
        type: 'HOST',
        price: 0,
        currency: 'USD',
        interval: 'monthly',
        description: 'Free plan',
        trial_days: 0,
        is_active: true,
        PlanFeature: [
          {
            Feature: { code: 'basic_listing' },
            limit: null
          }
        ]
      } as any);

      const result = await SubscriptionService.checkFeatureAccess(1, 'basic_listing');

      expect(result).toBe(true);
    });
  });

  describe('getActiveSubscription', () => {
    it('should return active subscription', async () => {
      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'active',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSubscription);

      const result = await SubscriptionService.getActiveSubscription(1);

      expect(result).toBe(mockSubscription);
    });

    it('should return subscription during grace period', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 3);

      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'pending_payment',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: futureDate,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSubscription);

      const result = await SubscriptionService.getActiveSubscription(1);

      expect(result).toBe(mockSubscription);
    });

    it('should return null for expired grace period', async () => {
      // Mock to return null since grace period is expired
      mockPrisma.subscription.findFirst.mockResolvedValue(null);

      const result = await SubscriptionService.getActiveSubscription(1);

      expect(result).toBe(null);
    });
  });

  describe('subscribe', () => {
    it('should create trial subscription for new users', async () => {
      const mockPlan = {
        id: 1,
        created_at: new Date(),
        name: 'Free Plan',
        type: 'HOST' as const,
        price: 0,
        currency: 'USD',
        interval: 'monthly',
        description: 'Free trial plan',
        trial_days: 14,
        is_active: true
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(null);
      mockPrisma.subscription.create.mockResolvedValue({
        id: 1,
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'trialing',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: new Date(),
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date()
      });

      const result = await SubscriptionService.subscribe(1, 1);

      expect(result.status).toBe('trialing');
      expect(mockPrisma.subscription.create).toHaveBeenCalled();
    });

    it('should create pending payment for paid plans without trial', async () => {
      const mockPlan = {
        id: 2,
        created_at: new Date(),
        name: 'Paid Plan',
        type: 'HOST' as const,
        price: 10,
        currency: 'USD',
        interval: 'monthly',
        description: 'Paid plan',
        trial_days: 0,
        is_active: true
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(null);
      mockPrisma.subscription.create.mockResolvedValue({
        id: 2,
        user_id: 1,
        plan_id: 2,
        pending_plan_id: null,
        status: 'pending_payment',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date()
      });

      const result = await SubscriptionService.subscribe(1, 2);

      expect(result.status).toBe('pending_payment');
      expect(mockPrisma.subscription.create).toHaveBeenCalled();
    });

    it('should update existing subscription for paid plans', async () => {
      const mockPlan = {
        id: 2,
        created_at: new Date(),
        name: 'Paid Plan',
        type: 'HOST' as const,
        price: 10,
        currency: 'USD',
        interval: 'monthly',
        description: 'Paid plan',
        trial_days: 0,
        is_active: true
      };

      const mockExistingSub = { 
        id: 1, 
        user_id: 1,
        plan_id: 1,
        pending_plan_id: null,
        status: 'expired',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(mockExistingSub);
      mockPrisma.subscription.update.mockResolvedValue({
        id: 1,
        user_id: 1,
        plan_id: 2,
        pending_plan_id: null,
        status: 'pending_payment',
        current_period_start: new Date(),
        current_period_end: new Date(),
        ends_at: null,
        trial_end: null,
        grace_period_end: null,
        cancel_at_period_end: false,
        created_at: new Date(),
        updated_at: new Date()
      });

      const result = await SubscriptionService.subscribe(1, 2);

      expect(result.status).toBe('pending_payment');
      expect(mockPrisma.subscription.update).toHaveBeenCalled();
    });
  });
});
