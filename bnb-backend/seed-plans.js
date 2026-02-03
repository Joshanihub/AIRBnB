const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedPlans() {
  try {
    console.log('Seeding subscription plans...');

    // Create features
    const features = [
      { code: 'property_listings', name: 'Property Listings', description: 'Number of properties you can list' },
      { code: 'analytics', name: 'Analytics', description: 'Access to analytics dashboard' },
      { code: 'smart_pricing', name: 'Smart Pricing', description: 'AI-powered pricing recommendations' },
      { code: 'tax_reporting', name: 'Tax Reporting', description: 'Automated tax reports' },
      { code: 'priority_support', name: 'Priority Support', description: 'Priority customer support' },
      { code: 'crm_tools', name: 'CRM Tools', description: 'Customer relationship management' },
      { code: 'checkin_monitoring', name: 'Check-in Monitoring', description: 'Automated check-in/out monitoring' },
      { code: 'reviews_management', name: 'Reviews Management', description: 'Guest reviews management' },
      { code: 'ai_concierge', name: 'AI Concierge', description: 'AI-powered guest concierge' },
      { code: 'custom_api', name: 'Custom API', description: 'Custom API access' },
      { code: 'camera_integration', name: 'Camera Integration', description: 'Security camera integration' },
      { code: 'multi_language', name: 'Multi-language Support', description: 'Support for multiple languages' },
    ];

    for (const feature of features) {
      await prisma.feature.upsert({
        where: { code: feature.code },
        update: feature,
        create: feature,
      });
    }

    // Create plans
    const plans = [
      {
        name: 'Starter',
        type: 'HOST',
        price: 0,
        currency: 'USD',
        interval: 'monthly',
        description: 'Perfect for individual hosts managing a single property.',
        features: [
          { code: 'property_listings', limit: 1 },
          { code: 'analytics', limit: null },
        ]
      },
      {
        name: 'Professional', 
        type: 'HOST',
        price: 29,
        currency: 'USD',
        interval: 'monthly',
        description: 'Advanced tools for growing portfolios and professional hosts.',
        features: [
          { code: 'property_listings', limit: 5 },
          { code: 'analytics', limit: null },
          { code: 'smart_pricing', limit: null },
          { code: 'tax_reporting', limit: null },
          { code: 'priority_support', limit: null },
          { code: 'crm_tools', limit: null },
          { code: 'checkin_monitoring', limit: null },
          { code: 'reviews_management', limit: null },
        ]
      },
      {
        name: 'Enterprise',
        type: 'HOST', 
        price: 99,
        currency: 'USD',
        interval: 'monthly',
        description: 'Scale your management business with unlimited power.',
        features: [
          { code: 'property_listings', limit: null },
          { code: 'analytics', limit: null },
          { code: 'smart_pricing', limit: null },
          { code: 'tax_reporting', limit: null },
          { code: 'priority_support', limit: null },
          { code: 'crm_tools', limit: null },
          { code: 'checkin_monitoring', limit: null },
          { code: 'reviews_management', limit: null },
          { code: 'ai_concierge', limit: null },
          { code: 'custom_api', limit: null },
          { code: 'camera_integration', limit: null },
          { code: 'multi_language', limit: null },
        ]
      }
    ];

    for (const planData of plans) {
      const { features, ...planInfo } = planData;
      
      // Check if plan exists
      const existingPlan = await prisma.plan.findFirst({
        where: { name: planData.name }
      });

      let plan;
      if (existingPlan) {
        // Update existing plan
        plan = await prisma.plan.update({
          where: { id: existingPlan.id },
          data: planInfo,
        });
      } else {
        // Create new plan
        plan = await prisma.plan.create({
          data: planInfo,
        });
      }

      // Clear existing features for this plan
      await prisma.planFeature.deleteMany({
        where: { plan_id: plan.id }
      });

      // Add features to plan
      for (const featureData of features) {
        const feature = await prisma.feature.findUnique({
          where: { code: featureData.code }
        });

        if (feature) {
          await prisma.planFeature.create({
            data: {
              plan_id: plan.id,
              feature_id: feature.id,
              limit: featureData.limit,
            }
          });
        }
      }
    }

    console.log('Plans seeded successfully!');
  } catch (error) {
    console.error('Error seeding plans:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedPlans();
