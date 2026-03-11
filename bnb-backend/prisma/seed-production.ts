/**
 * Production Database Seeder
 * Run this after deploying to seed essential data
 */

import { PrismaClient, Role, PlanType, RoomCategory } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting production seed...');

  // ===========================================================================
  // 1. CREATE PLANS
  // ===========================================================================
  console.log('📦 Creating subscription plans...');

  const plans = await Promise.all([
    prisma.plan.upsert({
      where: { id: 1 },
      update: {},
      create: {
        name: 'Host Free',
        type: PlanType.HOST,
        price: 0,
        currency: 'USD',
        interval: 'monthly',
        description: 'Free plan for new hosts',
        trial_days: 0,
        is_active: true,
      },
    }),
    prisma.plan.upsert({
      where: { id: 2 },
      update: {},
      create: {
        name: 'Host Pro',
        type: PlanType.HOST,
        price: 2999, // $29.99
        currency: 'USD',
        interval: 'monthly',
        description: 'Professional hosting with advanced features',
        trial_days: 14,
        is_active: true,
      },
    }),
    prisma.plan.upsert({
      where: { id: 3 },
      update: {},
      create: {
        name: 'Host Premium',
        type: PlanType.HOST,
        price: 7999, // $79.99
        currency: 'USD',
        interval: 'monthly',
        description: 'Premium hosting with all features included',
        trial_days: 30,
        is_active: true,
      },
    }),
  ]);

  console.log(`✅ Created ${plans.length} plans`);

  // ===========================================================================
  // 2. CREATE FEATURES
  // ===========================================================================
  console.log('⚙️ Creating features...');

  const features = await Promise.all([
    prisma.feature.upsert({
      where: { code: 'listings' },
      update: {},
      create: {
        code: 'listings',
        name: 'Property Listings',
        description: 'Number of properties you can list',
        category: 'hosting',
      },
    }),
    prisma.feature.upsert({
      where: { code: 'photos' },
      update: {},
      create: {
        code: 'photos',
        name: 'Photos per Listing',
        description: 'Number of photos per property',
        category: 'hosting',
      },
    }),
    prisma.feature.upsert({
      where: { code: 'analytics' },
      update: {},
      create: {
        code: 'analytics',
        name: 'Analytics Dashboard',
        description: 'Access to analytics and insights',
        category: 'reporting',
      },
    }),
    prisma.feature.upsert({
      where: { code: 'smart_pricing' },
      update: {},
      create: {
        code: 'smart_pricing',
        name: 'Smart Pricing',
        description: 'AI-powered dynamic pricing',
        category: 'pricing',
      },
    }),
    prisma.feature.upsert({
      where: { code: 'priority_support' },
      update: {},
      create: {
        code: 'priority_support',
        name: 'Priority Support',
        description: '24/7 priority customer support',
        category: 'support',
      },
    }),
    prisma.feature.upsert({
      where: { code: 'custom_branding' },
      update: {},
      create: {
        code: 'custom_branding',
        name: 'Custom Branding',
        description: 'Custom branding for your listings',
        category: 'branding',
      },
    }),
  ]);

  console.log(`✅ Created ${features.length} features`);

  // ===========================================================================
  // 3. CREATE ADDONS
  // ===========================================================================
  console.log('🧩 Creating addons...');

  const addons = await Promise.all([
    prisma.addOn.upsert({
      where: { code: 'extra_listings' },
      update: {},
      create: {
        code: 'extra_listings',
        name: 'Extra Listings Pack',
        description: 'Add 10 more property listings',
        price: 999, // $9.99
        currency: 'USD',
        interval: 'monthly',
      },
    }),
    prisma.addOn.upsert({
      where: { code: 'professional_photos' },
      update: {},
      create: {
        code: 'professional_photos',
        name: 'Professional Photography',
        description: 'Professional photo shoot for your property',
        price: 14900, // $149.00
        currency: 'USD',
        interval: 'once',
      },
    }),
    prisma.addOn.upsert({
      where: { code: 'verification_badge' },
      update: {},
      create: {
        code: 'verification_badge',
        name: 'Verified Host Badge',
        description: 'Get a verified host badge on your profile',
        price: 499, // $4.99
        currency: 'USD',
        interval: 'monthly',
      },
    }),
  ]);

  console.log(`✅ Created ${addons.length} addons`);

  // ===========================================================================
  // 4. CREATE ROOM AMENITIES
  // ===========================================================================
  console.log('🏠 Creating room amenities...');

  const amenities = [
    'WiFi', 'Kitchen', 'Air conditioning', 'Heating', 'Washer', 'Dryer',
    'Free parking', 'Pool', 'Hot tub', 'Gym', 'EV charger', 'Cable TV',
    'Smart TV', 'Netflix', 'Workspace', 'Balcony', 'Terrace', 'Garden',
    'Barbecue', 'Fireplace', 'Pet friendly', 'Smoking allowed',
    'Self check-in', 'Lockbox', 'Keypad', 'Building staff', 'Doorman',
    'Concierge', 'Room service', 'Breakfast', 'Coffee maker', 'Dishwasher',
    'Essentials', 'Hair dryer', 'Iron', 'Hangers', 'Shampoo', 'Bed linens',
    'Extra pillows', 'First aid kit', 'Fire extinguisher', 'Carbon monoxide alarm',
    'Smoke alarm', 'Security cameras', 'Baby bath', 'Baby monitor', 'High chair',
    'Crib', 'Pack \'n Play', 'Children\'s books', 'Children\'s dinnerware',
    'Game console', 'Board games', 'Piano', 'Beach access', 'Ski-in/Ski-out',
    'Waterfront', 'Lake access', 'Beach essentials', 'Kayak', 'Canoe',
    'Bicycles', 'Tennis court', 'Basketball court', 'Golf course',
  ];

  let amenitiesCount = 0;
  for (const amenity of amenities) {
    await prisma.roomAmenity.upsert({
      where: { name: amenity },
      update: {},
      create: { name: amenity },
    });
    amenitiesCount++;
  }

  console.log(`✅ Created ${amenitiesCount} amenities`);

  // ===========================================================================
  // 5. CREATE BUSINESS SERVICE CATEGORIES
  // ===========================================================================
  console.log('🏢 Creating business service categories...');

  const categories = await Promise.all([
    prisma.businessService.upsert({
      where: { name: 'Cleaning' },
      update: {},
      create: {
        name: 'Cleaning',
        icon: 'sparkles',
        description: 'Professional cleaning services for your property',
        is_active: true,
      },
    }),
    prisma.businessService.upsert({
      where: { name: 'Photography' },
      update: {},
      create: {
        name: 'Photography',
        icon: 'camera',
        description: 'Professional photography for your listings',
        is_active: true,
      },
    }),
    prisma.businessService.upsert({
      where: { name: 'Interior Design' },
      update: {},
      create: {
        name: 'Interior Design',
        icon: 'palette',
        description: 'Interior design and staging services',
        is_active: true,
      },
    }),
    prisma.businessService.upsert({
      where: { name: 'Maintenance' },
      update: {},
      create: {
        name: 'Maintenance',
        icon: 'wrench',
        description: 'Property maintenance and repairs',
        is_active: true,
      },
    }),
    prisma.businessService.upsert({
      where: { name: 'Concierge' },
      update: {},
      create: {
        name: 'Concierge',
        icon: 'bell',
        description: 'Guest concierge and support services',
        is_active: true,
      },
    }),
    prisma.businessService.upsert({
      where: { name: 'Airbnb Management' },
      update: {},
      create: {
        name: 'Airbnb Management',
        icon: 'home',
        description: 'Full-service property management',
        is_active: true,
      },
    }),
  ]);

  console.log(`✅ Created ${categories.length} service categories`);

  // ===========================================================================
  // 6. CREATE OUTCOME CATEGORIES
  // ===========================================================================
  console.log('🎯 Creating outcome categories...');

  const outcomeCategories = await Promise.all([
    prisma.outcomeCategory.upsert({
      where: { name: 'Beach' },
      update: {},
      create: {
        name: 'Beach',
        label: 'Beach getaways',
        icon: 'umbrella-beach',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Mountain' },
      update: {},
      create: {
        name: 'Mountain',
        label: 'Mountain retreats',
        icon: 'mountain',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'City' },
      update: {},
      create: {
        name: 'City',
        label: 'City exploration',
        icon: 'city',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Countryside' },
      update: {},
      create: {
        name: 'Countryside',
        label: 'Countryside escapes',
        icon: 'tree',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Luxury' },
      update: {},
      create: {
        name: 'Luxury',
        label: 'Luxury stays',
        icon: 'gem',
        is_premium: true,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Adventure' },
      update: {},
      create: {
        name: 'Adventure',
        label: 'Adventure trips',
        icon: 'hiking',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Romantic' },
      update: {},
      create: {
        name: 'Romantic',
        label: 'Romantic getaways',
        icon: 'heart',
        is_premium: true,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Family' },
      update: {},
      create: {
        name: 'Family',
        label: 'Family friendly',
        icon: 'users',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Business' },
      update: {},
      create: {
        name: 'Business',
        label: 'Business travel',
        icon: 'briefcase',
        is_premium: false,
        is_active: true,
      },
    }),
    prisma.outcomeCategory.upsert({
      where: { name: 'Wellness' },
      update: {},
      create: {
        name: 'Wellness',
        label: 'Wellness retreats',
        icon: 'spa',
        is_premium: true,
        is_active: true,
      },
    }),
  ]);

  console.log(`✅ Created ${outcomeCategories.length} outcome categories`);

  // ===========================================================================
  // 7. CREATE SUPER ADMIN (if needed)
  // ===========================================================================
  console.log('👤 Checking for super admin...');

  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });

  if (!existingSuperAdmin) {
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash('Admin123!@#', 12);

    const superAdmin = await prisma.user.create({
      data: {
        name: 'Super Administrator',
        email: 'admin@yourdomain.com',
        passwordHash: hashedPassword,
        role: Role.SUPER_ADMIN,
        auth_provider: 'EMAIL',
        is_active: true,
        is_verified: true,
        preferred_language: 'en',
        preferred_currency: 'USD',
      },
    });

    console.log(`✅ Created super admin: ${superAdmin.email}`);
    console.log('⚠️  IMPORTANT: Change the default admin password immediately!');
  } else {
    console.log('✅ Super admin already exists');
  }

  // ===========================================================================
  // 8. CREATE FEATURED CONTENT (placeholder)
  // ===========================================================================
  console.log('🌟 Creating featured content placeholders...');

  const existingFeatured = await prisma.featuredContent.count();

  if (existingFeatured === 0) {
    await prisma.featuredContent.createMany({
      data: [
        {
          title: 'Discover Amazing Stays',
          description: 'Find unique properties around the world',
          image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
          type: 'room',
          is_active: true,
        },
        {
          title: 'Experience Local Culture',
          description: 'Book unique experiences with local hosts',
          image_url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800',
          type: 'experience',
          is_active: true,
        },
        {
          title: 'Work from Anywhere',
          description: 'Find the perfect workspace for your remote lifestyle',
          image_url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
          type: 'room',
          is_active: true,
        },
      ],
    });

    console.log('✅ Created featured content placeholders');
  } else {
    console.log('✅ Featured content already exists');
  }

  console.log('');
  console.log('🎉 Production seed completed successfully!');
  console.log('');
  console.log('📋 Next steps:');
  console.log('   1. Update super admin credentials');
  console.log('   2. Add your property listings');
  console.log('   3. Configure payment providers');
  console.log('   4. Set up email/SMS services');
  console.log('   5. Configure storage (S3/Cloudinary)');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });