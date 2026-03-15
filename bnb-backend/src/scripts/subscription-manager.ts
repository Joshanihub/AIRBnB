#!/usr/bin/env node

/**
 * Subscription Management CLI
 * Command-line interface for managing subscription system
 */

import { Command } from 'commander';
import { SubscriptionSeeder } from '../seeders/subscription.seeder.js';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const program = new Command();
const seeder = new SubscriptionSeeder();
const prisma = new PrismaClient();

program
  .name('subscription-manager')
  .description('CLI for managing Mira subscription system')
  .version('1.0.0');

// Seed command
program
  .command('seed')
  .description('Seed subscription system with plans, features, and add-ons')
  .option('-f, --force', 'Clear existing data before seeding')
  .option('-t, --type <type>', 'Type of data to seed (features|plans|addons|all)', 'all')
  .action(async (options) => {
    try {
      if (options.force) {
        console.log('🧹 Clearing existing subscription data...');
        await seeder.clearAll();
      }

      switch (options.type) {
        case 'features':
          console.log('🌱 Seeding subscription features...');
          await seeder.seedFeatures();
          break;
        case 'plans':
          console.log('🌱 Seeding subscription plans...');
          await seeder.seedPlans();
          break;
        case 'addons':
          console.log('🌱 Seeding add-ons...');
          await seeder.seedAddOns();
          break;
        case 'all':
          console.log('🌱 Seeding complete subscription system...');
          await seeder.seedAll();
          break;
      }

      console.log('✅ Subscription system seeded successfully!');
    } catch (error: any) {
      console.error('❌ Failed to seed subscription system:', error.message);
      process.exit(1);
    }
  });

// Clear command
program
  .command('clear')
  .description('Clear all subscription system data')
  .option('-c, --confirm', 'Confirm deletion without prompt')
  .action(async (options) => {
    try {
      if (!options.confirm) {
        console.log('⚠️  This will delete ALL subscription data including user subscriptions!');
        console.log('⚠️  Use --confirm to proceed without this warning.');
        return;
      }

      console.log('🧹 Clearing subscription system data...');
      await seeder.clearAll();
      console.log('✅ Subscription system data cleared successfully!');
    } catch (error: any) {
      console.error('❌ Failed to clear subscription system:', error.message);
      process.exit(1);
    }
  });

// List command
program
  .command('list')
  .description('List subscription system data')
  .option('-t, --type <type>', 'Type of data to list (features|plans|addons|subscriptions)', 'all')
  .action(async (options) => {
    try {
      switch (options.type) {
        case 'features':
          const features = await prisma.feature.findMany({
            orderBy: { category: 'asc' }
          });
          console.log('📋 Subscription Features:');
          console.table(features);
          break;

        case 'plans':
          const plans = await prisma.plan.findMany({
            include: {
              PlanFeature: {
                include: { Feature: true }
              }
            },
            orderBy: { price: 'asc' }
          });
          console.log('📋 Subscription Plans:');
          plans.forEach(plan => {
            console.log(`\n📦 ${plan.name} ($${plan.price}/${plan.interval})`);
            console.log(`   ${plan.description}`);
            console.log('   Features:');
            plan.PlanFeature.forEach(pf => {
              const limit = pf.limit === null ? 'Unlimited' : pf.limit;
              console.log(`   - ${pf.Feature.name}: ${limit}`);
            });
          });
          break;

        case 'addons':
          const addOns = await prisma.addOn.findMany({
            orderBy: { price: 'asc' }
          });
          console.log('📋 Add-ons:');
          console.table(addOns);
          break;

        case 'subscriptions':
          const subscriptions = await prisma.subscription.findMany({
            include: {
              Plan: true,
              users: {
                select: { id: true, name: true, email: true }
              }
            },
            orderBy: { created_at: 'desc' },
            take: 20
          });
          console.log('📋 Recent Subscriptions:');
          console.table(subscriptions.map(sub => ({
            id: sub.id,
            user: sub.users.name,
            email: sub.users.email,
            plan: sub.Plan.name,
            status: sub.status,
            created: sub.created_at.toLocaleDateString()
          })));
          break;

        case 'all':
          console.log('📊 Subscription System Overview:');
          
          const [featureCount, planCount, addOnCount, activeSubscriptions, totalRevenue] = await Promise.all([
            prisma.feature.count(),
            prisma.plan.count(),
            prisma.addOn.count(),
            prisma.subscription.count({ where: { status: 'active' } }),
            prisma.subscriptionPayment.aggregate({
              where: { status: 'paid' },
              _sum: { amount: true }
            })
          ]);

          console.log(`   Features: ${featureCount}`);
          console.log(`   Plans: ${planCount}`);
          console.log(`   Add-ons: ${addOnCount}`);
          console.log(`   Active Subscriptions: ${activeSubscriptions}`);
          console.log(`   Total Revenue: $${totalRevenue._sum.amount || 0}`);
          break;
      }
    } catch (error: any) {
      console.error('❌ Failed to list subscription data:', error.message);
      process.exit(1);
    }
  });

// Analytics command
program
  .command('analytics')
  .description('Show subscription analytics')
  .option('-d, --days <days>', 'Number of days to analyze', '30')
  .action(async (options) => {
    try {
      const days = parseInt(options.days);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const [
        newSubscriptions,
        cancelledSubscriptions,
        totalRevenue,
        activeSubscriptions,
        trialConversions
      ] = await Promise.all([
        prisma.subscription.count({
          where: { created_at: { gte: startDate } }
        }),
        prisma.subscription.count({
          where: { 
            status: 'cancelled',
            updated_at: { gte: startDate }
          }
        }),
        prisma.subscriptionPayment.aggregate({
          where: {
            status: 'paid',
            paid_at: { gte: startDate }
          },
          _sum: { amount: true },
          _count: true
        }),
        prisma.subscription.count({
          where: { status: 'active' }
        }),
        prisma.subscription.count({
          where: {
            status: 'active',
            trial_end: { lte: new Date() }
          }
        })
      ]);

      console.log(`📊 Subscription Analytics (Last ${days} days)`);
      console.log('─'.repeat(50));
      console.log(`📈 New Subscriptions: ${newSubscriptions}`);
      console.log(`📉 Cancelled Subscriptions: ${cancelledSubscriptions}`);
      console.log(`💰 Total Revenue: $${totalRevenue._sum.amount || 0}`);
      console.log(`💳 Total Payments: ${totalRevenue._count}`);
      console.log(`👥 Active Subscriptions: ${activeSubscriptions}`);
      console.log(`🔄 Trial Conversions: ${trialConversions}`);
      
      const churnRate = newSubscriptions > 0 ? (cancelledSubscriptions / newSubscriptions * 100).toFixed(2) : '0.00';
      console.log(`📊 Churn Rate: ${churnRate}%`);
      
      const avgRevenue = activeSubscriptions > 0 ? ((totalRevenue._sum.amount || 0) / activeSubscriptions).toFixed(2) : '0.00';
      console.log(`💵 Average Revenue per User: $${avgRevenue}`);
    } catch (error: any) {
      console.error('❌ Failed to generate analytics:', error.message);
      process.exit(1);
    }
  });

// User management command
program
  .command('user')
  .description('Manage user subscriptions')
  .option('-u, --user-id <userId>', 'User ID')
  .option('-a, --action <action>', 'Action (subscribe|upgrade|cancel|info)', 'info')
  .option('-p, --plan-id <planId>', 'Plan ID (for subscribe/upgrade)')
  .action(async (options) => {
    try {
      const userId = parseInt(options.userId);
      
      if (!userId && options.action !== 'info') {
        console.error('❌ User ID is required for this action');
        process.exit(1);
      }

      switch (options.action) {
        case 'info':
          if (!userId) {
            // List all user subscriptions
            const subscriptions = await prisma.subscription.findMany({
              include: {
                Plan: true,
                users: {
                  select: { id: true, name: true, email: true }
                }
              },
              orderBy: { created_at: 'desc' },
              take: 10
            });
            
            console.log('👥 Recent User Subscriptions:');
            subscriptions.forEach(sub => {
              console.log(`\n👤 ${sub.users.name} (${sub.users.email})`);
              console.log(`   Plan: ${sub.Plan.name}`);
              console.log(`   Status: ${sub.status}`);
              console.log(`   Created: ${sub.created_at.toLocaleDateString()}`);
            });
          } else {
            // Show specific user subscription info
            const subscription = await prisma.subscription.findFirst({
              where: { user_id: userId },
              include: {
                Plan: {
                  include: {
                    PlanFeature: {
                      include: { Feature: true }
                    }
                  }
                },
                users: {
                  select: { id: true, name: true, email: true }
                }
              }
            });

            if (!subscription) {
              console.log(`❌ No subscription found for user ${userId}`);
              return;
            }

            console.log(`👤 User: ${subscription.users.name} (${subscription.users.email})`);
            console.log(`📦 Plan: ${subscription.Plan.name}`);
            console.log(`💰 Price: $${subscription.Plan.price}/${subscription.Plan.interval}`);
            console.log(`📊 Status: ${subscription.status}`);
            console.log(`📅 Period: ${subscription.current_period_start.toLocaleDateString()} - ${subscription.current_period_end.toLocaleDateString()}`);
            
            if (subscription.trial_end) {
              console.log(`🔄 Trial ends: ${subscription.trial_end.toLocaleDateString()}`);
            }

            console.log('\n🎯 Features:');
            subscription.Plan.PlanFeature.forEach(pf => {
              const limit = pf.limit === null ? 'Unlimited' : pf.limit;
              console.log(`   - ${pf.Feature.name}: ${limit}`);
            });
          }
          break;

        case 'subscribe':
          const planId = parseInt(options.planId);
          if (!planId) {
            console.error('❌ Plan ID is required for subscription');
            process.exit(1);
          }
          
          // This would call the subscription service to create subscription
          console.log(`🔄 Subscribing user ${userId} to plan ${planId}...`);
          console.log('💡 This would call the subscription service to create the subscription');
          break;

        case 'upgrade':
          console.log(`🔄 Upgrading user ${userId} subscription...`);
          console.log('💡 This would call the subscription service to process upgrade');
          break;

        case 'cancel':
          console.log(`🔄 Cancelling user ${userId} subscription...`);
          console.log('💡 This would call the subscription service to cancel subscription');
          break;
      }
    } catch (error: any) {
      console.error('❌ Failed to manage user subscription:', error.message);
      process.exit(1);
    }
  });

// Parse command line arguments
program.parse(process.argv);

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n👋 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n👋 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});
