/**
 * Database seed script
 */

import { PrismaClient, ExperienceCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌟 Starting database seeding...');

  // Create host user if not exists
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

  // Check if experiences already exist
  const existingExperiences = await prisma.experience.count();
  if (existingExperiences > 0) {
    console.log('📝 Experiences already exist, skipping experience seeding');
    return;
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
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1500514966906-fe245eea9344?w=800',
        'https://images.unsplash.com/photo-1540202404-b1c3fbfa6a1c?w=800'
      ]),
      host_id: host.id,
      rating: 4.9,
      review_count: 89,
      eco_score: 4.5,
      eco_verified: true,
      sustainability_tags: JSON.stringify([
        { id: 'eco1', name: 'Marine Life Protection', displayName: 'Marine Life Protection', description: 'We protect marine life during our tours', icon: '🐠', category: 'environment', verified: true }
      ]),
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
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800',
        'https://images.unsplash.com/photo-1464822759844-d150baec0494?w=800'
      ]),
      host_id: host.id,
      rating: 4.8,
      review_count: 156,
      eco_score: 4.7,
      eco_verified: true,
      sustainability_tags: JSON.stringify([
        { id: 'eco3', name: 'Leave No Trace', displayName: 'Leave No Trace', description: 'We follow leave no trace principles', icon: '🥾', category: 'environment', verified: true }
      ]),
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
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800',
        'https://images.unsplash.com/photo-1506880965271-7b5c25a2c059?w=800'
      ]),
      host_id: host.id,
      rating: 4.7,
      review_count: 234,
      eco_score: 4.2,
      eco_verified: true,
      sustainability_tags: JSON.stringify([
        { id: 'eco4', name: 'Organic Wines', displayName: 'Organic Wines', description: 'Featuring organic and biodynamic wines', icon: '🍷', category: 'environment', verified: true }
      ]),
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
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800',
        'https://images.unsplash.com/photo-1437622368342-7a3d73a07c31?w=800'
      ]),
      host_id: host.id,
      rating: 4.9,
      review_count: 67,
      eco_score: 4.8,
      eco_verified: true,
      sustainability_tags: JSON.stringify([
        { id: 'eco6', name: 'Conservation Support', displayName: 'Conservation Support', description: '10% of proceeds go to wildlife conservation', icon: '🦁', category: 'community', verified: true }
      ]),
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
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800',
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800'
      ]),
      host_id: host.id,
      rating: 5.0,
      review_count: 189,
      eco_score: 4.6,
      eco_verified: true,
      sustainability_tags: JSON.stringify([
        { id: 'eco7', name: 'Organic Products', displayName: 'Organic Products', description: 'Using only organic and natural products', icon: '🌿', category: 'environment', verified: true }
      ]),
      is_fixed_price: true,
    }
  ];

  // Insert experiences
  for (const exp of experiences) {
    await prisma.experience.create({
      data: exp
    });
  }

  console.log(`✅ Created ${experiences.length} experiences`);
  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
