/**
 * Seed script for experiences data
 */

import { PrismaClient, ExperienceCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedExperiences() {
  try {
    console.log('🌟 Starting to seed experiences...');

    // Find or create a host user
    let host = await prisma.user.findFirst({
      where: { role: 'HOST' }
    });

    if (!host) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      host = await prisma.user.create({
        data: {
          name: 'Experience Host',
          email: 'host@experiences.com',
          passwordHash: hashedPassword,
          role: 'HOST',
          is_superhost: true,
          trust_score: 4.8,
          is_verified: true,
        }
      });
      console.log('✅ Created host user');
    }

    // Create sample experiences
    const experiences = [
      {
        name: 'Sunset Sailing Adventure',
        description: 'Experience the magic of sailing into the sunset along the beautiful California coast. This unforgettable adventure includes breathtaking views, light refreshments, and the chance to spot dolphins and other marine life.',
        category: ExperienceCategory.ADVENTURE,
        location: 'San Diego Bay, CA',
        price: 125.0,
        currency: 'USD',
        duration: '3 hours',
        max_group_size: 12,
        images: [
          'https://images.unsplash.com/photo-1500514966906-fe245eea9344?w=800',
          'https://images.unsplash.com/photo-1540202404-b1c3fbfa6a1c?w=800',
          'https://images.unsplash.com/photo-1500514966906-fe245eea9344?w=800'
        ],
        host_id: host.id,
        rating: 4.9,
        review_count: 89,
        eco_score: 4.5,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco1', name: 'Marine Life Protection', displayName: 'Marine Life Protection', description: 'We protect marine life during our tours', icon: '🐠', category: 'environment', verified: true },
          { id: 'eco2', name: 'Local Guide', displayName: 'Local Guide', description: 'Supporting local experienced guides', icon: '👨‍✈️', category: 'community', verified: true }
        ],
        is_fixed_price: false,
      },
      {
        name: 'Mountain Hiking Tour',
        description: 'Challenge yourself with this guided mountain hiking tour through pristine wilderness trails. Perfect for nature lovers and adventure seekers looking to explore breathtaking mountain vistas.',
        category: ExperienceCategory.ADVENTURE,
        location: 'Rocky Mountain National Park, CO',
        price: 85.0,
        currency: 'USD',
        duration: '5 hours',
        max_group_size: 8,
        images: [
          'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800',
          'https://images.unsplash.com/photo-1464822759844-d150baec0494?w=800',
          'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=800'
        ],
        host_id: host.id,
        rating: 4.8,
        review_count: 156,
        eco_score: 4.7,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco3', name: 'Leave No Trace', displayName: 'Leave No Trace', description: 'We follow leave no trace principles', icon: '🥾', category: 'environment', verified: true }
        ],
        is_fixed_price: false,
      },
      {
        name: 'Wine Tasting Experience',
        description: 'Indulge in a premium wine tasting experience at a historic vineyard. Learn about winemaking from expert sommeliers while sampling award-winning wines paired with artisanal cheeses.',
        category: ExperienceCategory.CULTURAL,
        location: 'Napa Valley, CA',
        price: 150.0,
        currency: 'USD',
        duration: '4 hours',
        max_group_size: 16,
        images: [
          'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800',
          'https://images.unsplash.com/photo-1506880965271-7b5c25a2c059?w=800',
          'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=800'
        ],
        host_id: host.id,
        rating: 4.7,
        review_count: 234,
        eco_score: 4.2,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco4', name: 'Organic Wines', displayName: 'Organic Wines', description: 'Featuring organic and biodynamic wines', icon: '🍷', category: 'environment', verified: true },
          { id: 'eco5', name: 'Local Farming', displayName: 'Local Farming', description: 'Supporting local organic farms', icon: '🌱', category: 'community', verified: true }
        ],
        is_fixed_price: false,
      },
      {
        name: 'Wildlife Photography Safari',
        description: 'Join professional wildlife photographers on an exclusive safari to capture stunning images of animals in their natural habitat. Includes photography tips and equipment guidance.',
        category: ExperienceCategory.WILDLIFE,
        location: 'Yellowstone National Park, WY',
        price: 275.0,
        currency: 'USD',
        duration: 'Full day',
        max_group_size: 6,
        images: [
          'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800',
          'https://images.unsplash.com/photo-1437622368342-7a3d73a07c31?w=800',
          'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800'
        ],
        host_id: host.id,
        rating: 4.9,
        review_count: 67,
        eco_score: 4.8,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco6', name: 'Conservation Support', displayName: 'Conservation Support', description: '10% of proceeds go to wildlife conservation', icon: '🦁', category: 'community', verified: true }
        ],
        is_fixed_price: false,
      },
      {
        name: 'Luxury Spa Retreat',
        description: 'Rejuvenate your body and soul with our comprehensive luxury spa experience. Includes massages, facials, aromatherapy, and healthy gourmet meals in a serene mountain setting.',
        category: ExperienceCategory.LUXURY,
        location: 'Aspen, CO',
        price: 450.0,
        currency: 'USD',
        duration: '6 hours',
        max_group_size: 10,
        images: [
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800',
          'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800',
          'https://images.unsplash.com/photo-1590318014053-6c327f43f962?w=800'
        ],
        host_id: host.id,
        rating: 5.0,
        review_count: 189,
        eco_score: 4.6,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco7', name: 'Organic Products', displayName: 'Organic Products', description: 'Using only organic and natural products', icon: '🌿', category: 'environment', verified: true },
          { id: 'eco8', name: 'Wellness Focus', displayName: 'Wellness Focus', description: 'Promoting holistic wellness and self-care', icon: '🧘', category: 'community', verified: true }
        ],
        is_fixed_price: true,
      },
      {
        name: 'Family Farm Adventure',
        description: 'A perfect day out for families with children. Experience farm life firsthand - feed animals, harvest vegetables, and enjoy a farm-to-table lunch with ingredients you helped gather.',
        category: ExperienceCategory.FAMILY,
        location: 'Sonoma County, CA',
        price: 65.0,
        currency: 'USD',
        duration: '4 hours',
        max_group_size: 20,
        images: [
          'https://images.unsplash.com/photo-1592983469001-7132bb34eb99?w=800',
          'https://images.unsplash.com/photo-1605000797499-95a51c5269f6?w=800',
          'https://images.unsplash.com/photo-1577566266998-6c6c17dafcde?w=800'
        ],
        host_id: host.id,
        rating: 4.6,
        review_count: 412,
        eco_score: 4.9,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco9', name: 'Organic Farming', displayName: 'Organic Farming', description: 'Certified organic family farm', icon: '🚜', category: 'environment', verified: true },
          { id: 'eco10', name: 'Educational', displayName: 'Educational', description: 'Teaching children about sustainable farming', icon: '📚', category: 'community', verified: true }
        ],
        is_fixed_price: false,
      },
      {
        name: 'Romantic Sunset Dinner',
        description: 'An intimate dining experience for couples featuring a multi-course gourmet dinner prepared by a private chef, paired with premium wines, all while watching the sunset from a scenic overlook.',
        category: ExperienceCategory.ROMANTIC,
        location: 'Big Sur, CA',
        price: 350.0,
        currency: 'USD',
        duration: '4 hours',
        max_group_size: 4,
        images: [
          'https://images.unsplash.com/photo-1414235075428-338989a2e8c0?w=800',
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800',
          'https://images.unsplash.com/photo-1467683207217-78db66c6ce8e?w=800'
        ],
        host_id: host.id,
        rating: 4.9,
        review_count: 78,
        eco_score: 4.3,
        eco_verified: true,
        sustainability_tags: [
          { id: 'eco11', name: 'Local Ingredients', displayName: 'Local Ingredients', description: 'All ingredients sourced from local farms', icon: '🥬', category: 'community', verified: true }
        ],
        is_fixed_price: true,
      },
      {
        name: 'Corporate Team Building',
        description: 'Strengthen your team with our professionally facilitated corporate team building experience. Includes problem-solving challenges, communication exercises, and collaborative activities in a beautiful outdoor setting.',
        category: ExperienceCategory.BUSINESS,
        location: 'Lake Tahoe, CA',
        price: 180.0,
        currency: 'USD',
        duration: 'Full day',
        max_group_size: 30,
        images: [
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
          'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800',
          'https://images.unsplash.com/photo-1497366214047-8c9e86d16731?w=800'
        ],
        host_id: host.id,
        rating: 4.5,
        review_count: 93,
        eco_score: 4.1,
        eco_verified: false,
        sustainability_tags: [
          { id: 'eco12', name: 'Professional Development', displayName: 'Professional Development', description: 'Investing in team growth and development', icon: '💼', category: 'community', verified: true }
        ],
        is_fixed_price: false,
      }
    ];

    // Insert experiences
    for (const exp of experiences) {
      await prisma.experience.create({
        data: exp
      });
    }

    console.log(`✅ Created ${experiences.length} experiences`);
    console.log('🎉 Experience seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error seeding experiences:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding function
seedExperiences()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
