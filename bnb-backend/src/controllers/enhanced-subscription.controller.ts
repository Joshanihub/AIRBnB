/**
 * Enhanced Subscription Controller
 * Advanced subscription management and monetization features
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { EnhancedSubscriptionService } from '../services/enhanced-subscription.service.js';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const subscriptionService = new EnhancedSubscriptionService();
const prisma = new PrismaClient();

// SUBSCRIPTION ANALYTICS

// Get comprehensive subscription analytics (Admin only)
export const getSubscriptionAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { userId } = req.query;
    const analytics = await subscriptionService.getSubscriptionAnalytics(
      userId ? parseInt(userId as string) : undefined
    );

    res.json({
      success: true,
      analytics
    });
  } catch (error: any) {
    logger.error('Failed to get subscription analytics', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get subscription analytics' });
  }
};

// Get revenue forecast (Admin only)
export const getRevenueForecast = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { months = 12 } = req.query;
    const forecast = await subscriptionService.getRevenueForecast(parseInt(months as string));

    res.json({
      success: true,
      forecast
    });
  } catch (error: any) {
    logger.error('Failed to get revenue forecast', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get revenue forecast' });
  }
};

// ADVANCED SUBSCRIPTION MANAGEMENT

// Create subscription plan (Admin only)
export const createSubscriptionPlan = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const planData = req.body;
    const plan = await subscriptionService.createSubscriptionPlan(planData);

    res.status(201).json({
      success: true,
      plan,
      message: 'Subscription plan created successfully'
    });
  } catch (error: any) {
    logger.error('Failed to create subscription plan', {
      error: error.message,
      planData: req.body
    });
    res.status(500).json({ error: 'Failed to create subscription plan' });
  }
};

// Get subscription recommendations
export const getSubscriptionRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const recommendations = await subscriptionService.getSubscriptionRecommendations(userId);

    res.json({
      success: true,
      recommendations
    });
  } catch (error: any) {
    logger.error('Failed to get subscription recommendations', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get subscription recommendations' });
  }
};

// Process subscription upgrade
export const processSubscriptionUpgrade = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { newPlanId } = req.body;
    const userId = req.user.id;

    if (!newPlanId) {
      return res.status(400).json({ error: 'New plan ID is required' });
    }

    const result = await subscriptionService.processSubscriptionUpgrade(userId, parseInt(newPlanId));

    res.json({
      success: true,
      ...result
    });
  } catch (error: any) {
    logger.error('Failed to process subscription upgrade', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to process subscription upgrade' });
  }
};

// ADD-ON MANAGEMENT

// Purchase add-on
export const purchaseAddOn = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { addonId } = req.body;
    const userId = req.user.id;

    if (!addonId) {
      return res.status(400).json({ error: 'Add-on ID is required' });
    }

    const userAddOn = await subscriptionService.purchaseAddOn(userId, parseInt(addonId));

    res.status(201).json({
      success: true,
      userAddOn,
      message: 'Add-on purchased successfully'
    });
  } catch (error: any) {
    logger.error('Failed to purchase add-on', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to purchase add-on' });
  }
};

// Get user's add-ons
export const getUserAddOns = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const userAddOns = await subscriptionService.getUserAddOns(userId);

    res.json({
      success: true,
      userAddOns
    });
  } catch (error: any) {
    logger.error('Failed to get user add-ons', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get user add-ons' });
  }
};

// Cancel add-on
export const cancelAddOn = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { addonId } = req.params;
    const userId = req.user.id;

    if (!addonId) {
      return res.status(400).json({ error: 'Add-on ID is required' });
    }

    await subscriptionService.cancelAddOn(userId, parseInt(addonId));

    res.json({
      success: true,
      message: 'Add-on cancelled successfully'
    });
  } catch (error: any) {
    logger.error('Failed to cancel add-on', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to cancel add-on' });
  }
};

// Get available add-ons
export const getAvailableAddOns = async (req: Request, res: Response) => {
  try {
    const addOns = await prisma.addOn.findMany({
      where: { /* Add any filtering criteria if needed */ },
      orderBy: { price: 'asc' }
    });

    res.json({
      success: true,
      addOns
    });
  } catch (error: any) {
    logger.error('Failed to get available add-ons', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get available add-ons' });
  }
};

// BILLING AND INVOICES

// Get subscription invoices
export const getSubscriptionInvoices = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    
    // Get subscription payments for the user
    const invoices = await prisma.subscriptionPayment.findMany({
      where: {
        subscription: {
          user_id: userId
        }
      },
      include: {
        subscription: {
          include: {
            Plan: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json({
      success: true,
      invoices
    });
  } catch (error: any) {
    logger.error('Failed to get subscription invoices', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get subscription invoices' });
  }
};

// Download invoice
export const downloadInvoice = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { paymentId } = req.params;
    const userId = req.user.id;

    const payment = await prisma.subscriptionPayment.findFirst({
      where: {
        id: parseInt(paymentId),
        subscription: {
          user_id: userId
        }
      },
      include: {
        subscription: {
          include: {
            Plan: true,
            users: true
          }
        }
      }
    });

    if (!payment) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Generate PDF invoice (placeholder implementation)
    const invoiceData = {
      invoiceNumber: `INV-${payment.id}`,
      date: payment.created_at,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      plan: payment.subscription.Plan.name,
      customer: payment.subscription.users
    };

    // In a real implementation, you would generate a PDF here
    res.json({
      success: true,
      invoice: invoiceData,
      downloadUrl: `/api/v1/enhanced-subscription/invoices/${paymentId}/pdf`
    });
  } catch (error: any) {
    logger.error('Failed to download invoice', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to download invoice' });
  }
};

// USAGE MONITORING

// Get detailed usage statistics
export const getDetailedUsageStats = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    
    // Get current subscription with plan features
    const subscription = await prisma.subscription.findFirst({
      where: { 
        user_id: userId,
        status: { in: ['active', 'trialing'] }
      },
      include: {
        Plan: {
          include: {
            PlanFeature: {
              include: { Feature: true }
            }
          }
        }
      }
    });

    if (!subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    // Calculate current usage for each feature
    const usageStats = await Promise.all(
      subscription.Plan.PlanFeature.map(async (planFeature) => {
        const feature = planFeature.Feature;
        let currentUsage = 0;
        let usageDetails: any = {};

        switch (feature.code) {
          case 'properties_limit':
            currentUsage = await prisma.room.count({
              where: { owner_id: userId }
            });
            usageDetails = {
              properties: await prisma.room.findMany({
                where: { owner_id: userId },
                select: { id: true, name: true, created_at: true },
                orderBy: { created_at: 'desc' },
                take: 5
              })
            };
            break;
            
          case 'bookings_limit':
            currentUsage = await prisma.booking.count({
              where: { user_id: userId }
            });
            usageDetails = {
              recentBookings: await prisma.booking.findMany({
                where: { user_id: userId },
                select: { id: true, created_at: true, total_amount: true },
                orderBy: { created_at: 'desc' },
                take: 5
              })
            };
            break;
            
          case 'team_members_limit':
            currentUsage = await prisma.user.count({
              where: { 
                team_owner_id: userId,
                role: 'HOST'
              }
            });
            usageDetails = {
              teamMembers: await prisma.user.findMany({
                where: { 
                  team_owner_id: userId,
                  role: 'HOST'
                },
                select: { id: true, name: true, email: true, createdAt: true },
                orderBy: { createdAt: 'desc' }
              })
            };
            break;
        }

        return {
          feature: {
            id: feature.id,
            code: feature.code,
            name: feature.name,
            description: feature.description
          },
          limit: planFeature.limit,
          currentUsage,
          usagePercentage: planFeature.limit ? (currentUsage / planFeature.limit) * 100 : 0,
          isNearLimit: planFeature.limit ? currentUsage >= planFeature.limit * 0.8 : false,
          usageDetails
        };
      })
    );

    res.json({
      success: true,
      subscription: {
        id: subscription.id,
        plan: subscription.Plan,
        status: subscription.status,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end
      },
      usageStats
    });
  } catch (error: any) {
    logger.error('Failed to get detailed usage stats', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get detailed usage stats' });
  }
};

// BILLING METHODS

// Get billing methods
export const getBillingMethods = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    
    // In a real implementation, this would fetch from a payment provider
    // For now, return mock data
    const billingMethods = [
      {
        id: 'card_1',
        type: 'card',
        last4: '4242',
        brand: 'visa',
        expiryMonth: 12,
        expiryYear: 2025,
        isDefault: true
      },
      {
        id: 'mpesa_1',
        type: 'mpesa',
        phoneNumber: '+254712345678',
        isDefault: false
      }
    ];

    res.json({
      success: true,
      billingMethods
    });
  } catch (error: any) {
    logger.error('Failed to get billing methods', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get billing methods' });
  }
};

// Add billing method
export const addBillingMethod = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { type, details } = req.body;
    const userId = req.user.id;

    // In a real implementation, this would integrate with payment providers
    // For now, return success
    res.status(201).json({
      success: true,
      message: 'Billing method added successfully',
      billingMethod: {
        id: `new_${type}_${Date.now()}`,
        type,
        ...details,
        isDefault: false
      }
    });
  } catch (error: any) {
    logger.error('Failed to add billing method', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to add billing method' });
  }
};

// Delete billing method
export const deleteBillingMethod = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { methodId } = req.params;
    const userId = req.user.id;

    // In a real implementation, this would delete from payment provider
    res.json({
      success: true,
      message: 'Billing method deleted successfully'
    });
  } catch (error: any) {
    logger.error('Failed to delete billing method', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to delete billing method' });
  }
};
