import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedSubscriptionPlans() {
  try {
    console.log('Seeding subscription plans...');

    // Create features
    const features = await Promise.all([
      prisma.feature.upsert({
        where: { code: 'properties_limit' },
        update: {},
        create: {
          code: 'properties_limit',
          name: 'Properties Limit',
          description: 'Maximum number of properties you can list',
          category: 'core'
        }
      }),
      prisma.feature.upsert({
        where: { code: 'bookings_per_month' },
        update: {},
        create: {
          code: 'bookings_per_month',
          name: 'Bookings per Month',
          description: 'Maximum bookings per month',
          category: 'core'
        }
      }),
      prisma.feature.upsert({
        where: { code: 'ai_pricing' },
        update: {},
        create: {
          code: 'ai_pricing',
          name: 'AI Smart Pricing',
          description: 'Automatic pricing optimization',
          category: 'ai'
        }
      }),
      prisma.feature.upsert({
        where: { code: 'priority_support' },
        update: {},
        create: {
          code: 'priority_support',
          name: 'Priority Support',
          description: '24/7 priority customer support',
          category: 'support'
        }
      }),
      prisma.feature.upsert({
        where: { code: 'analytics_dashboard' },
        update: {},
        create: {
          code: 'analytics_dashboard',
          name: 'Analytics Dashboard',
          description: 'Advanced analytics and reporting',
          category: 'analytics'
        }
      }),
      prisma.feature.upsert({
        where: { code: 'api_access' },
        update: {},
        create: {
          code: 'api_access',
          name: 'API Access',
          description: 'Full API access for integrations',
          category: 'api'
        }
      })
    ]);

    // Create HOST subscription plans
    const hostPlans = [
      {
        name: 'Starter',
        type: 'HOST',
        price: 0,
        currency: 'USD',
        interval: 'monthly',
        trial_days: 0, // No trial for free plan
        description: 'Perfect for new hosts starting out',
        features: [
          { featureId: features[0].id, limit: 1 }, // 1 property
          { featureId: features[1].id, limit: 10 } // 10 bookings/month
        ]
      },
      {
        name: 'Professional',
        type: 'HOST',
        price: 29,
        currency: 'USD',
        interval: 'monthly',
        trial_days: 30, // 30-day free trial
        description: 'For growing hosts with multiple properties',
        features: [
          { featureId: features[0].id, limit: 5 }, // 5 properties
          { featureId: features[1].id, limit: 100 }, // 100 bookings/month
          { featureId: features[2].id, limit: null }, // AI pricing
          { featureId: features[4].id, limit: null } // Analytics
        ]
      },
      {
        name: 'Enterprise',
        type: 'HOST',
        price: 99,
        currency: 'USD',
        interval: 'monthly',
        trial_days: 14, // 14-day free trial
        description: 'For large property management companies',
        features: [
          { featureId: features[0].id, limit: null }, // Unlimited properties
          { featureId: features[1].id, limit: null }, // Unlimited bookings
          { featureId: features[2].id, limit: null }, // AI pricing
          { featureId: features[3].id, limit: null }, // Priority support
          { featureId: features[4].id, limit: null }, // Analytics
          { featureId: features[5].id, limit: null } // API access
        ]
      }
    ];

    // Create plans
    for (const planData of hostPlans) {
      const { features: planFeatures, ...planInfo } = planData;
      
      // Check if plan already exists
      const existingPlan = await prisma.plan.findFirst({
        where: { name: planInfo.name }
      });
      
      let plan;
      if (existingPlan) {
        plan = await prisma.plan.update({
          where: { id: existingPlan.id },
          data: planInfo
        });
      } else {
        plan = await prisma.plan.create({
          data: planInfo
        });
      }

      // Create plan features
      for (const featureData of planFeatures) {
        await prisma.planFeature.upsert({
          where: {
            plan_id_feature_id: {
              plan_id: plan.id,
              feature_id: featureData.featureId
            }
          },
          update: { limit: featureData.limit },
          create: {
            plan_id: plan.id,
            feature_id: featureData.featureId,
            limit: featureData.limit
          }
        });
      }
    }

    console.log('Subscription plans seeded successfully!');
  } catch (error) {
    console.error('Error seeding subscription plans:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedSubscriptionPlans();
