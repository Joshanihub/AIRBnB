const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create a test user
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      name: 'Test Host',
      email: 'test@example.com',
      role: 'admin',
      is_verified: true,
      trust_score: 4.9,
      is_superhost: true
    }
  });

  console.log('Created user:', user);

  // Create test rooms
  const rooms = [
    {
      owner_id: user.id,
      name: 'Luxury Beach Villa',
      description: 'Beautiful beachfront property with stunning ocean views',
      about_space: 'Modern villa with private beach access, infinity pool, and panoramic ocean views. Perfect for luxury getaways.',
      price_per_night: 250,
      capacity: 8,
      bedrooms: 4,
      beds: 4,
      baths: 3,
      address: '123 Beach Road, Coastal City',
      is_published: true,
      is_active: true,
      latitude: -1.2921,
      longitude: 36.8219,
      experience_tags: ['beach', 'luxury', 'ocean-view'],
      outcomes: {
        relaxation: 95,
        adventure: 60,
        romance: 85
      }
    },
    {
      owner_id: user.id,
      name: 'Mountain Retreat Cabin',
      description: 'Cozy cabin in the mountains with beautiful forest views',
      about_space: 'Rustic luxury cabin surrounded by nature. Perfect for hiking, meditation, and disconnecting from city life.',
      price_per_night: 150,
      capacity: 6,
      bedrooms: 3,
      beds: 3,
      baths: 2,
      address: '456 Mountain Trail, Alpine Valley',
      is_published: true,
      is_active: true,
      latitude: -1.3021,
      longitude: 36.8319,
      experience_tags: ['mountain', 'nature', 'cozy'],
      outcomes: {
        relaxation: 90,
        adventure: 80,
        nature: 95
      }
    },
    {
      owner_id: user.id,
      name: 'Urban Loft Downtown',
      description: 'Modern loft in the heart of the city',
      about_space: 'Stylish urban loft with rooftop terrace, walking distance to restaurants, shops, and nightlife.',
      price_per_night: 180,
      capacity: 4,
      bedrooms: 2,
      beds: 2,
      baths: 2,
      address: '789 City Center, Metro District',
      is_published: true,
      is_active: true,
      latitude: -1.2821,
      longitude: 36.8119,
      experience_tags: ['urban', 'modern', 'city-life'],
      outcomes: {
        culture: 85,
        nightlife: 90,
        convenience: 95
      }
    }
  ];

  for (const roomData of rooms) {
    const room = await prisma.room.create({
      data: {
        ...roomData,
        images: {
          create: [
            {
              image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
              is_primary: true
            },
            {
              image_url: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800',
              is_primary: false
            }
          ]
        }
      }
    });
    console.log('Created room:', room.name);
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
