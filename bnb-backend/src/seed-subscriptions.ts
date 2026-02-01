import prisma from './config/db';

async function main() {
  console.log('Seeding Subscription Plans and Features...');

  // 1. Define Features
  const features = [
    // Client Features
    { code: 'BASIC_BOOKING', name: 'Standard Booking', category: 'client', description: 'Basic booking and messaging' },
    { code: 'ADVANCED_FILTERS', name: 'Advanced Search Filters', category: 'client', description: 'Filter by vibe, work-readiness, and more' },
    { code: 'PRICE_DROP_ALERTS', name: 'Price Drop Alerts', category: 'client', description: 'Real-time notifications on wishlist price changes' },
    { code: 'PERSONALIZED_ITINERARY', name: 'AI Personalized Itineraries', category: 'client', description: 'Custom daily plans based on stay outcome' },
    { code: 'LOYALTY_REWARDS', name: 'Loyalty Points & Rewards', category: 'client', description: 'Earn points for every stay' },
    { code: 'PRIORITY_SUPPORT', name: '24/7 Priority Support', category: 'client', description: 'Direct line to dedicated support' },
    { code: 'SMART_STAY_INTELLIGENCE_CLIENT', name: 'Smart Stay Intelligence™', category: 'client', description: 'Predictive match scores and booking insights' },

    // Admin/Host Features
    { code: 'BASIC_LISTING', name: 'Basic Property Listing', category: 'admin', description: 'List and manage properties manually' },
    { code: 'SMART_PRICING', name: 'AI Smart Pricing Suggestions', category: 'admin', description: 'Dynamic rate optimization' },
    { code: 'ADVANCED_ANALYTICS', name: 'Business-Grade Analytics', category: 'admin', description: 'Deep dive into revenue and occupancy' },
    { code: 'AUTO_MESSAGING', name: 'Automated Guest Messaging', category: 'admin', description: 'Scale communications' },
    { code: 'MAINTENANCE_TRACKING', name: 'Maintenance Predictor', category: 'admin', description: 'Track and predict property upkeep' },
    { code: 'ENTERPRISE_REPORTING', name: 'Custom Enterprise Reporting', category: 'admin', description: 'White-label reporting tools' },
    { code: 'SMART_STAY_INTELLIGENCE_ADMIN', name: 'Smart Stay Intelligence™ Pro', category: 'admin', description: 'Predictive revenue leak and occupancy forecasting' },
  ];

  for (const f of features) {
    await prisma.feature.upsert({
      where: { code: f.code },
      update: f,
      create: f,
    });
  }

  // 2. Define Client Plans
  const clientPlans = [
    {
      name: 'Free',
      type: 'CLIENT',
      price: 0,
      features: ['BASIC_BOOKING'],
    },
    {
      name: 'Plus',
      type: 'CLIENT',
      price: 9,
      features: ['BASIC_BOOKING', 'ADVANCED_FILTERS', 'PRICE_DROP_ALERTS', 'PRIORITY_SUPPORT'],
    },
    {
      name: 'Premium',
      type: 'CLIENT',
      price: 19,
      features: ['BASIC_BOOKING', 'ADVANCED_FILTERS', 'PRICE_DROP_ALERTS', 'PERSONALIZED_ITINERARY', 'LOYALTY_REWARDS', 'PRIORITY_SUPPORT', 'SMART_STAY_INTELLIGENCE_CLIENT'],
    },
  ];

  // 3. Define Admin Plans
  const adminPlans = [
    {
      name: 'Starter',
      type: 'ADMIN',
      price: 0,
      features: ['BASIC_LISTING'],
    },
    {
      name: 'Pro',
      type: 'ADMIN',
      price: 49,
      features: ['BASIC_LISTING', 'SMART_PRICING', 'ADVANCED_ANALYTICS', 'AUTO_MESSAGING', 'MAINTENANCE_TRACKING', 'SMART_STAY_INTELLIGENCE_ADMIN'],
    },
    {
      name: 'Enterprise',
      type: 'ADMIN',
      price: 99,
      features: ['BASIC_LISTING', 'SMART_PRICING', 'ADVANCED_ANALYTICS', 'AUTO_MESSAGING', 'MAINTENANCE_TRACKING', 'ENTERPRISE_REPORTING', 'SMART_STAY_INTELLIGENCE_ADMIN'],
    },
  ];

  const allPlans = [...clientPlans, ...adminPlans];

  for (const p of allPlans) {
    const plan = await prisma.plan.upsert({
      where: { id: (await prisma.plan.findFirst({ where: { name: p.name, type: p.type as any } }))?.id || 0 },
      update: {
        price: p.price,
        is_active: true,
      },
      create: {
        name: p.name,
        type: p.type as any,
        price: p.price,
        currency: 'USD',
        interval: 'monthly',
      },
    });

    // Link features
    for (const fCode of p.features) {
      const feature = await prisma.feature.findUnique({ where: { code: fCode } });
      if (feature) {
        await prisma.planFeature.upsert({
          where: { plan_id_feature_id: { plan_id: plan.id, feature_id: feature.id } },
          update: {},
          create: { plan_id: plan.id, feature_id: feature.id },
        });
      }
    }
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
