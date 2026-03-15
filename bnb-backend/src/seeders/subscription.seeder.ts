/**
 * Subscription System Seeder
 * Populates the database with subscription plans, features, and add-ons
 */

import { PrismaClient, PlanType } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

export class SubscriptionSeeder {
  /**
   * Seed subscription features
   */
  async seedFeatures(): Promise<void> {
    try {
      const features = [
        // Core features
        { code: 'properties_limit', name: 'Property Listings', description: 'Maximum number of properties you can list', category: 'core' },
        { code: 'bookings_limit', name: 'Monthly Bookings', description: 'Maximum bookings per month', category: 'core' },
        { code: 'team_members_limit', name: 'Team Members', description: 'Maximum team members you can add', category: 'core' },
        
        // Advanced features
        { code: 'instant_book', name: 'Instant Book', description: 'Allow guests to book instantly', category: 'advanced' },
        { code: 'smart_pricing', name: 'Smart Pricing', description: 'AI-powered dynamic pricing', category: 'advanced' },
        { code: 'analytics_dashboard', name: 'Analytics Dashboard', description: 'Advanced analytics and insights', category: 'advanced' },
        
        // Premium features
        { code: 'priority_support', name: 'Priority Support', description: '24/7 priority customer support', category: 'premium' },
        { code: 'verified_badge', name: 'Verified Badge', description: 'Verified host badge on listings', category: 'premium' },
        { code: 'promotion_tools', name: 'Promotion Tools', description: 'Advanced marketing and promotion tools', category: 'premium' },
        
        // API features
        { code: 'api_access', name: 'API Access', description: 'Access to platform API', category: 'api' },
        { code: 'webhooks', name: 'Webhooks', description: 'Real-time webhook notifications', category: 'api' },
        { code: 'custom_integrations', name: 'Custom Integrations', description: 'Custom third-party integrations', category: 'api' }
      ];

      for (const feature of features) {
        await prisma.feature.upsert({
          where: { code: feature.code },
          update: feature,
          create: feature
        });
      }

      logger.info('Subscription features seeded successfully');
    } catch (error: any) {
      logger.error('Failed to seed subscription features', { error: error.message });
      throw error;
    }
  }

  /**
   * Seed subscription plans
   */
  async seedPlans(): Promise<void> {
    try {
      const plans = [
        {
          name: 'Starter',
          type: PlanType.HOST,
          price: 0,
          currency: 'USD',
          interval: 'monthly',
          description: 'Perfect for new hosts getting started',
          trial_days: 14,
          is_active: true,
          features: [
            { feature_code: 'properties_limit', limit: 1 },
            { feature_code: 'bookings_limit', limit: 10 },
            { feature_code: 'team_members_limit', limit: 1 }
          ]
        },
        {
          name: 'Professional',
          type: PlanType.HOST,
          price: 29,
          currency: 'USD',
          interval: 'monthly',
          description: 'For professional hosts with multiple properties',
          trial_days: 7,
          is_active: true,
          features: [
            { feature_code: 'properties_limit', limit: 5 },
            { feature_code: 'bookings_limit', limit: 50 },
            { feature_code: 'team_members_limit', limit: 3 },
            { feature_code: 'instant_book', limit: null },
            { feature_code: 'smart_pricing', limit: null }
          ]
        },
        {
          name: 'Business',
          type: PlanType.HOST,
          price: 99,
          currency: 'USD',
          interval: 'monthly',
          description: 'For growing businesses and property managers',
          trial_days: 0,
          is_active: true,
          features: [
            { feature_code: 'properties_limit', limit: 25 },
            { feature_code: 'bookings_limit', limit: 200 },
            { feature_code: 'team_members_limit', limit: 10 },
            { feature_code: 'instant_book', limit: null },
            { feature_code: 'smart_pricing', limit: null },
            { feature_code: 'analytics_dashboard', limit: null },
            { feature_code: 'priority_support', limit: null },
            { feature_code: 'verified_badge', limit: null }
          ]
        },
        {
          name: 'Enterprise',
          type: PlanType.HOST,
          price: 299,
          currency: 'USD',
          interval: 'monthly',
          description: 'For large-scale property management companies',
          trial_days: 0,
          is_active: true,
          features: [
            { feature_code: 'properties_limit', limit: null }, // Unlimited
            { feature_code: 'bookings_limit', limit: null }, // Unlimited
            { feature_code: 'team_members_limit', limit: null }, // Unlimited
            { feature_code: 'instant_book', limit: null },
            { feature_code: 'smart_pricing', limit: null },
            { feature_code: 'analytics_dashboard', limit: null },
            { feature_code: 'priority_support', limit: null },
            { feature_code: 'verified_badge', limit: null },
            { feature_code: 'promotion_tools', limit: null },
            { feature_code: 'api_access', limit: null },
            { feature_code: 'webhooks', limit: null },
            { feature_code: 'custom_integrations', limit: null }
          ]
        },
        {
          name: 'Super Admin',
          type: PlanType.SUPER_ADMIN,
          price: 0,
          currency: 'USD',
          interval: 'monthly',
          description: 'Full platform access for administrators',
          trial_days: 0,
          is_active: true,
          features: [
            { feature_code: 'properties_limit', limit: null }, // Unlimited
            { feature_code: 'bookings_limit', limit: null }, // Unlimited
            { feature_code: 'team_members_limit', limit: null }, // Unlimited
            { feature_code: 'analytics_dashboard', limit: null },
            { feature_code: 'priority_support', limit: null },
            { feature_code: 'api_access', limit: null },
            { feature_code: 'webhooks', limit: null },
            { feature_code: 'custom_integrations', limit: null }
          ]
        }
      ];

      for (const planData of plans) {
        const { features, ...planInfo } = planData;
        
        const existingPlan = await prisma.plan.findFirst({
          where: { name: planInfo.name }
        });
        
        const plan = existingPlan 
          ? await prisma.plan.update({
              where: { id: existingPlan.id },
              data: planInfo
            })
          : await prisma.plan.create({
              data: planInfo
            });

        // Create plan features
        for (const featureData of features) {
          const feature = await prisma.feature.findUnique({
            where: { code: featureData.feature_code }
          });

          if (feature) {
            await prisma.planFeature.upsert({
              where: {
                plan_id_feature_id: {
                  plan_id: plan.id,
                  feature_id: feature.id
                }
              },
              update: { limit: featureData.limit },
              create: {
                plan_id: plan.id,
                feature_id: feature.id,
                limit: featureData.limit
              }
            });
          }
        }
      }

      logger.info('Subscription plans seeded successfully');
    } catch (error: any) {
      logger.error('Failed to seed subscription plans', { error: error.message });
      throw error;
    }
  }

  /**
   * Seed add-ons
   */
  async seedAddOns(): Promise<void> {
    try {
      const addOns = [
        {
          code: 'extra_properties',
          name: 'Extra Properties',
          description: 'Add 5 additional property listings to your plan',
          price: 19.99,
          currency: 'USD',
          interval: 'monthly'
        },
        {
          code: 'professional_photos',
          name: 'Professional Photography',
          description: 'Professional photography service for your properties',
          price: 299.99,
          currency: 'USD',
          interval: 'once'
        },
        {
          code: 'premium_support',
          name: 'Premium Support',
          description: 'Dedicated account manager and priority support',
          price: 99.99,
          currency: 'USD',
          interval: 'monthly'
        },
        {
          code: 'marketing_boost',
          name: 'Marketing Boost',
          description: 'Enhanced marketing and promotion for your listings',
          price: 49.99,
          currency: 'USD',
          interval: 'monthly'
        },
        {
          code: 'advanced_analytics',
          name: 'Advanced Analytics',
          description: 'Deep-dive analytics and business intelligence',
          price: 39.99,
          currency: 'USD',
          interval: 'monthly'
        },
        {
          code: 'mobile_app_customization',
          name: 'Mobile App Customization',
          description: 'Custom branded mobile app for your business',
          price: 199.99,
          currency: 'USD',
          interval: 'monthly'
        },
        {
          code: 'channel_manager',
          name: 'Channel Manager',
          description: 'Connect to multiple booking channels automatically',
          price: 79.99,
          currency: 'USD',
          interval: 'monthly'
        },
        {
          code: 'reputation_management',
          name: 'Reputation Management',
          description: 'Automated review management and response tools',
          price: 29.99,
          currency: 'USD',
          interval: 'monthly'
        }
      ];

      for (const addOn of addOns) {
        await prisma.addOn.upsert({
          where: { code: addOn.code },
          update: addOn,
          create: addOn
        });
      }

      logger.info('Add-ons seeded successfully');
    } catch (error: any) {
      logger.error('Failed to seed add-ons', { error: error.message });
      throw error;
    }
  }

  /**
   * Seed all subscription data
   */
  async seedAll(): Promise<void> {
    try {
      logger.info('Starting subscription system seeding...');
      
      await this.seedFeatures();
      await this.seedPlans();
      await this.seedAddOns();
      
      logger.info('Subscription system seeding completed successfully');
    } catch (error: any) {
      logger.error('Failed to seed subscription system', { error: error.message });
      throw error;
    }
  }

  /**
   * Clear all subscription data (for testing)
   */
  async clearAll(): Promise<void> {
    try {
      logger.info('Clearing subscription system data...');
      
      await prisma.userAddOn.deleteMany();
      await prisma.addOn.deleteMany();
      await prisma.planFeature.deleteMany();
      await prisma.feature.deleteMany();
      await prisma.plan.deleteMany();
      
      logger.info('Subscription system data cleared successfully');
    } catch (error: any) {
      logger.error('Failed to clear subscription system data', { error: error.message });
      throw error;
    }
  }
}

const subscriptionSeeder = new SubscriptionSeeder();
export default subscriptionSeeder;
