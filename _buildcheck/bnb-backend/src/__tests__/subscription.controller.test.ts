import { Request, Response } from 'express';
import { Role, PlanType } from '@prisma/client';
import * as subscriptionController from '../controllers/subscription.controller.js';
import prisma from '../config/db.js';

// Mock dependencies
jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    plan: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    subscription: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    room: {
      count: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(prisma);

describe('Subscription Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockAuthenticatedReq: any;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as any;
    mockAuthenticatedReq = {
      user: { id: 1 },
    };
    jest.clearAllMocks();
  });

  describe('getPlans', () => {
    it('should return active plans successfully', async () => {
      const mockPlans = [
        {
          id: 1,
          name: 'Basic Plan',
          price: 10,
          type: PlanType.HOST,
          created_at: new Date(),
          is_active: true,
          currency: 'USD',
          description: null,
          interval: 'monthly',
          trial_days: 0,
          PlanFeature: [],
        },
      ];

      mockPrisma.plan.findMany.mockResolvedValue(mockPlans);

      await subscriptionController.getPlans(mockReq as Request, mockRes as Response);

      expect(mockPrisma.plan.findMany).toHaveBeenCalledWith({
        where: { is_active: true },
        include: {
          PlanFeature: {
            include: { Feature: true },
          },
        },
        orderBy: { price: 'asc' },
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockPlans);
    });

    it('should handle database errors', async () => {
      mockPrisma.plan.findMany.mockRejectedValue(new Error('DB Error'));

      await subscriptionController.getPlans(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Failed to fetch plans' });
    });
  });

  describe('subscribe', () => {
    it('should create subscription for free plan successfully', async () => {
      mockAuthenticatedReq.body = { plan_id: 1 };
      const mockPlan = {
        id: 1,
        name: 'Free Plan',
        price: 0,
        type: PlanType.HOST,
        created_at: new Date(),
        is_active: true,
        currency: 'USD',
        description: null,
        interval: 'monthly',
        trial_days: 0,
      };
      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(null);
      mockPrisma.subscription.create.mockResolvedValue(mockSubscription);

      await subscriptionController.subscribe(mockAuthenticatedReq, mockRes as Response);

      expect(mockPrisma.subscription.create).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Successfully subscribed to the free plan!',
        subscription: mockSubscription,
        payment_required: false,
      });
    });

    it('should create trial subscription for paid plan when user is eligible', async () => {
      mockAuthenticatedReq.body = { plan_id: 2 };
      const mockPlan = {
        id: 2,
        name: 'Professional Plan',
        price: 29,
        type: PlanType.HOST,
        created_at: new Date(),
        is_active: true,
        currency: 'USD',
        description: null,
        interval: 'monthly',
        trial_days: 30,
      };
      const mockSubscription = {
        id: 2,
        user_id: 1,
        plan_id: 2,
        status: 'trialing',
        created_at: new Date(),
        updated_at: new Date(),
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      // First call returns null (no existing subscription), second call for create
      mockPrisma.subscription.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
      mockPrisma.subscription.create.mockResolvedValue(mockSubscription);

      await subscriptionController.subscribe(mockAuthenticatedReq, mockRes as Response);

      expect(mockPrisma.subscription.create).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Successfully started 30-day free trial!',
        subscription: mockSubscription,
        payment_required: false,
        trial_ends_at: expect.any(Date),
      });
    });

    it('should require payment for paid plan when user is not eligible for trial', async () => {
      mockAuthenticatedReq.body = { plan_id: 2 };
      const mockPlan = {
        id: 2,
        name: 'Professional Plan',
        price: 29,
        type: PlanType.HOST,
        created_at: new Date(),
        is_active: true,
        currency: 'USD',
        description: null,
        interval: 'monthly',
        trial_days: 30,
      };
      const mockExistingSub = {
        id: 1,
        status: 'expired',
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
        plan_id: 1,
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
      };
      const mockSubscription = {
        id: 2,
        user_id: 1,
        plan_id: 2,
        status: 'pending_payment',
        created_at: new Date(),
        updated_at: new Date(),
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      // First call checks for active subscription, second call checks for any subscription
      mockPrisma.subscription.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(mockExistingSub);
      mockPrisma.subscription.create.mockResolvedValue(mockSubscription);
      mockPrisma.auditLog.create.mockResolvedValue({
        id: 1,
        user_id: 1,
        created_at: new Date(),
        action: 'subscription_created',
        entity: 'subscription',
        entity_id: 2,
        old_values: {},
        new_values: { plan_id: 2, status: 'pending_payment' },
        ip_address: '127.0.0.1',
        user_agent: 'test-agent'
      });

      await subscriptionController.subscribe(mockAuthenticatedReq, mockRes as Response);

      expect(mockPrisma.subscription.create).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Subscription created. Please complete payment.",
        subscription: mockSubscription,
        payment_required: true,
      });
    });

    it('should return error for invalid plan', async () => {
      mockAuthenticatedReq.body = { plan_id: 999 };

      mockPrisma.plan.findUnique.mockResolvedValue(null);

      await subscriptionController.subscribe(mockAuthenticatedReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Plan not found or is not active.' });
    });

    it('should return error if user already has active subscription', async () => {
      mockAuthenticatedReq.body = { plan_id: 1 };
      const mockPlan = {
        id: 1,
        name: 'Basic Plan',
        price: 10,
        type: PlanType.HOST,
        created_at: new Date(),
        is_active: true,
        currency: 'USD',
        description: null,
        interval: 'monthly',
        trial_days: 0,
      };
      const mockExistingSub = {
        id: 1,
        status: 'active',
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
        plan_id: 1,
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(mockExistingSub);

      await subscriptionController.subscribe(mockAuthenticatedReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'You already have an active subscription. Please manage it from your dashboard.' });
    });

    it('should handle validation errors', async () => {
      mockAuthenticatedReq.body = { plan_id: 'invalid' };

      await subscriptionController.subscribe(mockAuthenticatedReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Invalid input' })
      );
    });
  });

  describe('getMySubscription', () => {
    it('should return user subscription with usage', async () => {
      const mockSubscription = {
        id: 1,
        user_id: 1,
        plan_id: 1,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
        Plan: { id: 1, name: 'Basic' },
      };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSubscription);
      mockPrisma.room.count.mockResolvedValue(5);

      await subscriptionController.getMySubscription(mockAuthenticatedReq, mockRes as Response);

      expect(mockPrisma.subscription.findFirst).toHaveBeenCalledWith({
        where: { user_id: 1 },
        include: expect.any(Object),
        orderBy: { created_at: 'desc' },
      });
      expect(mockPrisma.room.count).toHaveBeenCalledWith({ where: { owner_id: 1 } });
      expect(mockRes.json).toHaveBeenCalledWith({
        ...mockSubscription,
        usage: { listings: 5 },
      });
    });

    it('should return 404 if no subscription found', async () => {
      mockPrisma.subscription.findFirst.mockResolvedValue(null);

      await subscriptionController.getMySubscription(mockAuthenticatedReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'No subscription found.' });
    });
  });

  describe('upgradeSubscription', () => {
    it('should upgrade subscription successfully', async () => {
      mockAuthenticatedReq.body = { plan_id: 2 };
      const mockCurrentSub = {
        id: 1,
        plan_id: 1,
        status: 'active',
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
        Plan: { id: 1, price: 10 },
      };
      const mockNewPlan = {
        id: 2,
        name: 'Professional Plan',
        price: 20,
        type: PlanType.HOST,
        created_at: new Date(),
        is_active: true,
        currency: 'USD',
        description: null,
        interval: 'monthly',
        trial_days: 0,
        PlanFeature: [],
      };
      const mockUpdatedSub = { ...mockCurrentSub, plan_id: 2, Plan: { id: 2, price: 20 } };

      mockPrisma.plan.findUnique.mockResolvedValue(mockNewPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(mockCurrentSub);
      mockPrisma.subscription.update.mockResolvedValue(mockUpdatedSub);

      await subscriptionController.upgradeSubscription(mockAuthenticatedReq, mockRes as Response);

      expect(mockPrisma.subscription.update).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Subscription upgrade initiated.',
          payment_required: true,
        })
      );
    });

    it('should prevent downgrades through upgrade endpoint', async () => {
      mockAuthenticatedReq.body = { plan_id: 2 };
      const mockCurrentSub = {
        id: 1,
        plan_id: 1,
        status: 'active',
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
        Plan: { id: 1, price: 20 },
      };
      const mockNewPlan = {
        id: 2,
        name: 'Basic Plan',
        price: 10,
        type: PlanType.HOST,
        created_at: new Date(),
        is_active: true,
        currency: 'USD',
        description: null,
        interval: 'monthly',
        trial_days: 0,
      };

      mockPrisma.plan.findUnique.mockResolvedValue(mockNewPlan);
      mockPrisma.subscription.findFirst.mockResolvedValue(mockCurrentSub);

      await subscriptionController.upgradeSubscription(mockAuthenticatedReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Cannot downgrade through upgrade endpoint. Use downgrade endpoint instead.',
      });
    });
  });

  describe('cancelSubscription', () => {
    it('should cancel subscription successfully', async () => {
      const mockSub = {
        id: 1,
        status: 'active',
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
        plan_id: 1,
        pending_plan_id: null,
        current_period_start: new Date(),
        current_period_end: new Date(),
        trial_end: null,
        grace_period_end: null,
        ends_at: null,
        cancel_at_period_end: false,
      };
      const mockUpdatedSub = { ...mockSub, cancel_at_period_end: true };

      mockPrisma.subscription.findFirst.mockResolvedValue(mockSub);
      mockPrisma.subscription.update.mockResolvedValue(mockUpdatedSub);

      await subscriptionController.cancelSubscription(mockAuthenticatedReq, mockRes as Response);

      expect(mockPrisma.subscription.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { cancel_at_period_end: true },
      });
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Subscription will be cancelled at the end of the current billing period.',
        subscription: mockUpdatedSub,
      });
    });

    it('should return 404 if no active subscription', async () => {
      mockPrisma.subscription.findFirst.mockResolvedValue(null);

      await subscriptionController.cancelSubscription(mockAuthenticatedReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'No active subscription found.' });
    });
  });
});
