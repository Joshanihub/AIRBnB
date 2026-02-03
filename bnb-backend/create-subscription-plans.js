const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSubscriptionPlans() {
  try {
    // Create Features
    const features = [
      { code: 'properties_limit', name: 'Properties Limit', description: 'Maximum number of properties allowed', category: 'limits' },
      { code: 'bookings_limit', name: 'Bookings Limit', description: 'Maximum number of bookings per month', category: 'limits' },
      { code: 'team_members', name: 'Team Members', description: 'Number of team members allowed', category: 'collaboration' },
      { code: 'ai_pricing', name: 'AI Dynamic Pricing', description: 'AI-powered dynamic pricing optimization', category: 'ai' },
      { code: 'analytics', name: 'Advanced Analytics', description: 'Detailed analytics and insights', category: 'analytics' },
      { code: 'priority_support', name: 'Priority Support', description: '24/7 priority customer support', category: 'support' },
      { code: 'api_access', name: 'API Access', description: 'API access for integrations', category: 'api' },
      { code: 'custom_branding', name: 'Custom Branding', description: 'Custom branding options', category: 'branding' },
      { code: 'featured_listings', name: 'Featured Listings', description: 'Priority placement in search results', category: 'marketing' },
      { code: 'ai_concierge', name: 'AI Concierge', description: 'AI-powered guest communication', category: 'ai' }
    ];

    for (const feature of features) {
      await prisma.feature.upsert({
        where: { code: feature.code },
        update: feature,
        create: feature
      });
    }

    console.log('✅ Features created/updated');

    // Get feature IDs
    const featureMap = await prisma.feature.findMany().then(features => 
      Object.fromEntries(features.map(f => [f.code, f.id]))
    );

    // Create Subscription Plans
    const plans = [
      {
        name: 'Starter',
        type: 'HOST',
        price: 0,
        currency: 'USD',
        interval: 'monthly',
        description: 'Perfect for new hosts starting out',
        features: [
          { feature_id: featureMap.properties_limit, limit: 1 },
          { feature_id: featureMap.bookings_limit, limit: 10 },
          { feature_id: featureMap.team_members, limit: 1 }
        ]
      },
      {
        name: 'Professional',
        type: 'HOST',
        price: 29,
        currency: 'USD',
        interval: 'monthly',
        description: 'For growing property businesses',
        features: [
          { feature_id: featureMap.properties_limit, limit: 5 },
          { feature_id: featureMap.bookings_limit, limit: 100 },
          { feature_id: featureMap.team_members, limit: 3 },
          { feature_id: featureMap.ai_pricing, limit: null },
          { feature_id: featureMap.analytics, limit: null },
          { feature_id: featureMap.featured_listings, limit: null }
        ]
      },
      {
        name: 'Enterprise',
        type: 'HOST',
        price: 99,
        currency: 'USD',
        interval: 'monthly',
        description: 'For large-scale property management',
        features: [
          { feature_id: featureMap.properties_limit, limit: null },
          { feature_id: featureMap.bookings_limit, limit: null },
          { feature_id: featureMap.team_members, limit: null },
          { feature_id: featureMap.ai_pricing, limit: null },
          { feature_id: featureMap.analytics, limit: null },
          { feature_id: featureMap.priority_support, limit: null },
          { feature_id: featureMap.api_access, limit: null },
          { feature_id: featureMap.custom_branding, limit: null },
          { feature_id: featureMap.featured_listings, limit: null },
          { feature_id: featureMap.ai_concierge, limit: null }
        ]
      }
    ];

    for (const plan of plans) {
      const { features: planFeatures, ...planData } = plan;
      
      // Check if plan exists
      const existingPlan = await prisma.plan.findFirst({
        where: { name: plan.name, type: plan.type }
      });
      
      let createdPlan;
      if (existingPlan) {
        createdPlan = await prisma.plan.update({
          where: { id: existingPlan.id },
          data: planData
        });
      } else {
        createdPlan = await prisma.plan.create({
          data: planData
        });
      }

      // Connect features to plan
      for (const feature of planFeatures) {
        await prisma.planFeature.upsert({
          where: { 
            plan_id_feature_id: { 
              plan_id: createdPlan.id, 
              feature_id: feature.feature_id 
            } 
          },
          update: { limit: feature.limit },
          create: {
            plan_id: createdPlan.id,
            feature_id: feature.feature_id,
            limit: feature.limit
          }
        });
      }
    }

    console.log('✅ Subscription plans created/updated');

    // Create Add-ons
    const addons = [
      {
        code: 'TEAM_EXPANSION',
        name: 'Team Expansion',
        description: 'Add 5 additional team members',
        price: 19,
        currency: 'USD',
        interval: 'monthly'
      },
      {
        code: 'PREMIUM_INSURANCE',
        name: 'Premium Insurance',
        description: 'Comprehensive property and liability insurance',
        price: 49,
        currency: 'USD',
        interval: 'monthly'
      },
      {
        code: 'SPOTLIGHT_BOOST',
        name: 'Spotlight Boost',
        description: '7-day featured placement in search results',
        price: 29,
        currency: 'USD',
        interval: 'once'
      }
    ];

    for (const addon of addons) {
      await prisma.addOn.upsert({
        where: { code: addon.code },
        update: addon,
        create: addon
      });
    }

    console.log('✅ Add-ons created/updated');

    // Assign Professional plan to existing host
    const host = await prisma.user.findFirst({
      where: { role: 'host' }
    });

    if (host) {
      const professionalPlan = await prisma.plan.findFirst({
        where: { name: 'Professional', type: 'HOST' }
      });

      if (professionalPlan) {
        const existingSubscription = await prisma.subscription.findFirst({
          where: { user_id: host.id }
        });
        
        if (existingSubscription) {
          await prisma.subscription.update({
            where: { id: existingSubscription.id },
            data: {
              plan_id: professionalPlan.id,
              status: 'active',
              current_period_start: new Date(),
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
          });
        } else {
          await prisma.subscription.create({
            data: {
              user_id: host.id,
              plan_id: professionalPlan.id,
              status: 'active',
              current_period_start: new Date(),
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
          });
        }

        console.log('✅ Professional plan assigned to host');
      }
    }

    console.log('\n📋 SUBSCRIPTION SYSTEM READY:');
    console.log('=====================================');
    console.log('🏠 STARTER PLAN: $0/month');
    console.log('   - 1 property');
    console.log('   - 10 bookings/month');
    console.log('   - 1 team member');
    console.log('');
    console.log('💼 PROFESSIONAL PLAN: $29/month');
    console.log('   - 5 properties');
    console.log('   - 100 bookings/month');
    console.log('   - 3 team members');
    console.log('   - AI dynamic pricing');
    console.log('   - Advanced analytics');
    console.log('   - Featured listings');
    console.log('');
    console.log('🏢 ENTERPRISE PLAN: $99/month');
    console.log('   - Unlimited properties');
    console.log('   - Unlimited bookings');
    console.log('   - Unlimited team members');
    console.log('   - All features included');

  } catch (error) {
    console.error('❌ Error creating subscription plans:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSubscriptionPlans();
