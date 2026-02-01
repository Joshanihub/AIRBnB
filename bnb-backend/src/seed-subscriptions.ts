import prisma from './config/db';

async function main() {
  console.log('Seeding Subscription Plans and Features...');

  // 1. Define Features
  const features = [
    // Client Features
    { code: 'BASIC_BOOKING', name: 'Standard Booking', category: 'client' },
    { code: 'ADVANCED_FILTERS', name: 'Advanced Search Filters', category: 'client' },
    { code: 'PRICE_DROP_ALERTS', name: 'Price Drop Alerts', category: 'client' },
    { code: 'PERSONALIZED_ITINERARY', name: 'AI Personalized Itineraries', category: 'client' },
    { code: 'LOYALTY_REWARDS', name: 'Loyalty Points & Rewards', category: 'client' },
    { code: 'PRIORITY_SUPPORT', name: '24/7 Priority Support', category: 'client' },

    // Admin/Host Features
    { code: 'BASIC_LISTING', name: 'Basic Property Listing', category: 'admin' },
    { code: 'SMART_PRICING', name: 'AI Smart Pricing Suggestions', category: 'admin' },
    { code: 'ADVANCED_ANALYTICS', name: 'Revenue & Occupancy Analytics', category: 'admin' },
    { code: 'AUTO_MESSAGING', name: 'Automated Guest Messaging', category: 'admin' },
    { code: 'MAINTENANCE_TRACKING', name: 'Maintenance & Task Tracking', category: 'admin' },
    { code: 'ENTERPRISE_REPORTING', name: 'Custom Enterprise Reporting', category: 'admin' },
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
      features: ['BASIC_BOOKING', 'ADVANCED_FILTERS', 'PRICE_DROP_ALERTS', 'PERSONALIZED_ITINERARY', 'LOYALTY_REWARDS', 'PRIORITY_SUPPORT'],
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
      features: ['BASIC_LISTING', 'SMART_PRICING', 'ADVANCED_ANALYTICS', 'AUTO_MESSAGING', 'MAINTENANCE_TRACKING'],
    },
    {
      name: 'Enterprise',
      type: 'ADMIN',
      price: 199,
      features: ['BASIC_LISTING', 'SMART_PRICING', 'ADVANCED_ANALYTICS', 'AUTO_MESSAGING', 'MAINTENANCE_TRACKING', 'ENTERPRISE_REPORTING'],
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
