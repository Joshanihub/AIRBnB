import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function seedSampleProperties() {
  try {
    console.log('🌱 Starting to seed sample properties...');

    // Create sample hosts if they don't exist
    const host1 = await prisma.user.upsert({
      where: { email: 'host1@bnb.com' },
      update: {},
      create: {
        email: 'host1@bnb.com',
        name: 'Sarah Johnson',
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'HOST',
        is_superhost: true,
        trust_score: 95.5,
        is_verified: true,
        host_approved: true,
        host_approved_at: new Date(),
        preferred_currency: 'USD',
        preferred_language: 'en'
      }
    });

    const host2 = await prisma.user.upsert({
      where: { email: 'host2@bnb.com' },
      update: {},
      create: {
        email: 'host2@bnb.com',
        name: 'Michael Chen',
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'HOST',
        is_superhost: false,
        trust_score: 88.2,
        is_verified: true,
        host_approved: true,
        host_approved_at: new Date(),
        preferred_currency: 'USD',
        preferred_language: 'en'
      }
    });

    const host3 = await prisma.user.upsert({
      where: { email: 'host3@bnb.com' },
      update: {},
      create: {
        email: 'host3@bnb.com',
        name: 'Emma Williams',
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'HOST',
        is_superhost: true,
        trust_score: 92.8,
        is_verified: true,
        host_approved: true,
        host_approved_at: new Date(),
        preferred_currency: 'USD',
        preferred_language: 'en'
      }
    });

    console.log('✅ Created sample hosts');

    // Create amenities
    const amenities = await Promise.all([
      'WiFi', 'Air Conditioning', 'Kitchen', 'Parking', 'Pool', 'Gym', 
      'TV', 'Washer', 'Balcony', 'Heating', 'Workspace', 'Free Parking'
    ].map(name => 
      prisma.roomAmenity.upsert({
        where: { name },
        update: {},
        create: { name }
      })
    ));

    console.log('✅ Created amenities');

    // Create sample rooms/properties
    const sampleRooms = [
      {
        name: 'Luxury Downtown Apartment with City Views',
        description: 'Modern apartment in the heart of downtown with stunning city views. Walking distance to restaurants, shopping, and entertainment.',
        about_space: 'This beautifully designed apartment features floor-to-ceiling windows, a fully equipped kitchen, and a spacious living area perfect for entertaining.',
        address: '123 Main Street, New York, NY 10001',
        latitude: 40.7128,
        longitude: -74.0060,
        price_per_night: 250,
        capacity: 4,
        bedrooms: 2,
        beds: 2,
        baths: 2,
        self_check_in: true,
        is_published: true,
        is_active: true,
        is_spotlight: true,
        avg_rating: 4.8,
        review_count: 12,
        owner_id: host1.id
      },
      {
        name: 'Cozy Beach House - Ocean Front',
        description: 'Beautiful beachfront house with direct ocean access. Perfect for families and couples looking for a relaxing getaway.',
        about_space: 'Wake up to ocean views from every room. This beach house features a private beach access, outdoor shower, and large deck for sunset watching.',
        address: '456 Ocean Drive, Miami Beach, FL 33139',
        latitude: 25.7907,
        longitude: -80.1300,
        price_per_night: 350,
        capacity: 6,
        bedrooms: 3,
        beds: 3,
        baths: 2,
        self_check_in: true,
        is_published: true,
        is_active: true,
        is_spotlight: false,
        avg_rating: 4.9,
        review_count: 18,
        owner_id: host2.id
      },
      {
        name: 'Mountain Retreat - Ski In/Ski Out',
        description: 'Stunning mountain retreat with ski-in/ski-out access. Perfect for winter sports enthusiasts and summer hikers.',
        about_space: 'This luxury mountain home features a fireplace, hot tub, and panoramic mountain views. Ski directly from the back door in winter.',
        address: '789 Mountain Road, Aspen, CO 81611',
        latitude: 39.1911,
        longitude: -106.8175,
        price_per_night: 450,
        capacity: 8,
        bedrooms: 4,
        beds: 4,
        baths: 3,
        self_check_in: false,
        is_published: true,
        is_active: true,
        is_spotlight: true,
        avg_rating: 4.7,
        review_count: 23,
        owner_id: host3.id
      },
      {
        name: 'Private Room in Historic Home',
        description: 'Private room in a beautifully restored historic home. Shared common areas with full kitchen access.',
        about_space: 'Stay in a piece of history! This restored 1890s home features original hardwood floors, high ceilings, and period furnishings.',
        address: '321 Heritage Lane, Charleston, SC 29401',
        latitude: 32.7765,
        longitude: -79.9311,
        price_per_night: 120,
        capacity: 2,
        bedrooms: 1,
        beds: 1,
        baths: 1,
        self_check_in: true,
        is_published: true,
        is_active: true,
        is_spotlight: false,
        avg_rating: 4.6,
        review_count: 8,
        owner_id: host1.id
      },
      {
        name: 'Modern Loft - Arts District',
        description: 'Industrial-chic loft in the arts district. Exposed brick, high ceilings, and modern amenities.',
        about_space: 'This converted warehouse features original brick walls, concrete floors, and modern stainless steel appliances. Walking distance to galleries and restaurants.',
        address: '555 Art Street, Los Angeles, CA 90013',
        latitude: 34.0522,
        longitude: -118.2437,
        price_per_night: 180,
        capacity: 3,
        bedrooms: 1,
        beds: 1,
        baths: 1,
        self_check_in: true,
        is_published: true,
        is_active: true,
        is_spotlight: false,
        avg_rating: 4.5,
        review_count: 15,
        owner_id: host2.id
      }
    ];

    const createdRooms = [];
    for (const roomData of sampleRooms) {
      const room = await prisma.room.create({
        data: roomData
      });
      createdRooms.push(room);

      // Add images for each room
      const images = [
        { image_url: `https://picsum.photos/seed/room${room.id}-1/800/600.jpg`, is_primary: true },
        { image_url: `https://picsum.photos/seed/room${room.id}-2/800/600.jpg`, is_primary: false },
        { image_url: `https://picsum.photos/seed/room${room.id}-3/800/600.jpg`, is_primary: false },
        { image_url: `https://picsum.photos/seed/room${room.id}-4/800/600.jpg`, is_primary: false }
      ];

      await Promise.all(
        images.map(img => 
          prisma.roomImage.create({
            data: {
              room_id: room.id,
              image_url: img.image_url,
              is_primary: img.is_primary
            }
          })
        )
      );

      // Add amenities to rooms
      const roomAmenities = amenities.slice(0, Math.floor(Math.random() * 6) + 4); // 4-9 amenities per room
      await Promise.all(
        roomAmenities.map(amenity =>
          prisma.roomService.create({
            data: {
              room_id: room.id,
              service_id: amenity.id
            }
          })
        )
      );
    }

    console.log(`✅ Created ${createdRooms.length} sample properties`);

    // Create a super admin user
    const superAdmin = await prisma.user.upsert({
      where: { email: 'admin@bnb.com' },
      update: {},
      create: {
        email: 'admin@bnb.com',
        name: 'Super Admin',
        passwordHash: await bcrypt.hash('admin123', 10),
        role: 'SUPER_ADMIN',
        is_superhost: false,
        trust_score: 100,
        is_verified: true,
        preferred_currency: 'USD',
        preferred_language: 'en'
      }
    });

    console.log('✅ Created super admin user');

    console.log('\n🎉 Sample data seeded successfully!');
    console.log('\n📧 Login credentials:');
    console.log('Super Admin: admin@bnb.com / admin123');
    console.log('Host 1: host1@bnb.com / password123');
    console.log('Host 2: host2@bnb.com / password123');
    console.log('Host 3: host3@bnb.com / password123');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedSampleProperties();
