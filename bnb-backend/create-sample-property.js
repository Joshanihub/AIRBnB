const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSampleProperty() {
  try {
    // Get the host user
    const host = await prisma.user.findFirst({
      where: { role: 'host' }
    });

    if (!host) {
      console.log('❌ No host found. Please create a host user first.');
      return;
    }

    // Check if property already exists
    const existingProperty = await prisma.room.findFirst({
      where: { owner_id: host.id }
    });

    if (existingProperty) {
      console.log('✅ Sample property already exists:', existingProperty.name);
      return existingProperty;
    }

    // Create sample property
    const property = await prisma.room.create({
      data: {
        owner_id: host.id,
        name: 'Luxury Beach Villa - Diani',
        description: 'Experience paradise in this stunning beachfront villa with panoramic ocean views, private pool, and direct beach access.',
        about_space: 'This luxurious 4-bedroom villa offers the perfect blend of modern comfort and tropical elegance. Wake up to breathtaking sunrises over the Indian Ocean, enjoy your morning coffee on the private terrace, and spend your days lounging by the infinity pool or exploring the pristine white sand beaches just steps away.',
        price_per_night: 250,
        currency: 'USD',
        capacity: 8,
        bedrooms: 4,
        beds: 4,
        baths: 3,
        is_active: true,
        is_published: true,
        published_at: new Date(),
        latitude: -4.2767,
        longitude: 39.5945,
        address: 'Diani Beach Road, Diani, Kenya',
        self_check_in: true,
        cancellation_policy: 'Free cancellation up to 24 hours before check-in. 50% refund for cancellations made less than 24 hours before check-in.',
        avg_rating: 4.8,
        review_count: 12,
        outcomes: {
          primary: 'beach_relaxation',
          secondary: ['luxury', 'family_friendly', 'romantic_getaway']
        },
        experience_tags: ['beachfront', 'luxury', 'pool', 'ocean_view', 'family_friendly'],
        smart_pricing_enabled: true,
        base_price: 200,
        min_price: 150,
        max_price: 400
      }
    });

    console.log('✅ Sample property created:', property.name);

    // Add property images
    const images = [
      {
        room_id: property.id,
        image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
        is_primary: true
      },
      {
        room_id: property.id,
        image_url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&h=600&fit=crop',
        is_primary: false
      },
      {
        room_id: property.id,
        image_url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
        is_primary: false
      },
      {
        room_id: property.id,
        image_url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
        is_primary: false
      }
    ];

    for (const image of images) {
      await prisma.roomImage.create({ data: image });
    }

    console.log('✅ Property images added');

    // Add amenities
    const amenities = [
      'WiFi', 'Air Conditioning', 'Kitchen', 'Free Parking', 'Pool', 'Beach Access',
      'TV', 'Washer', 'Essentials', 'Hot Water', 'Workspace', 'BBQ Grill',
      'Outdoor Dining', 'Lounge Area', 'Beach Chairs', 'Towels', 'Bed Linens'
    ];

    for (const amenityName of amenities) {
      let amenity = await prisma.roomAmenity.findFirst({
        where: { name: amenityName }
      });

      if (!amenity) {
        amenity = await prisma.roomAmenity.create({
          data: { name: amenityName }
        });
      }

      await prisma.roomService.create({
        data: {
          room_id: property.id,
          service_id: amenity.id
        }
      });
    }

    console.log('✅ Property amenities added');

    // Create outcome categories
    const outcomeCategories = [
      { name: 'beach_relaxation', label: 'Beach & Relaxation', icon: '🏖️', is_premium: false },
      { name: 'adventure', label: 'Adventure & Sports', icon: '🏄', is_premium: true },
      { name: 'cultural', label: 'Cultural Experiences', icon: '🏛️', is_premium: false },
      { name: 'wildlife', label: 'Wildlife & Safari', icon: '🦁', is_premium: true },
      { name: 'luxury', label: 'Luxury & Comfort', icon: '💎', is_premium: true },
      { name: 'family_friendly', label: 'Family Friendly', icon: '👨‍👩‍👧‍👦', is_premium: false },
      { name: 'romantic_getaway', label: 'Romantic Getaway', icon: '💕', is_premium: false },
      { name: 'business_travel', label: 'Business Travel', icon: '💼', is_premium: false }
    ];

    for (const category of outcomeCategories) {
      await prisma.outcomeCategory.upsert({
        where: { name: category.name },
        update: category,
        create: category
      });
    }

    console.log('✅ Outcome categories created/updated');

    console.log('\n🏠 SAMPLE PROPERTY CREATED:');
    console.log('=====================================');
    console.log('📍 Property:', property.name);
    console.log('🏷️  Price: $', property.price_per_night, '/night');
    console.log('👥 Capacity:', property.capacity, 'guests');
    console.log('🛏️  ', property.bedrooms, 'bedrooms, ', property.baths, 'baths');
    console.log('📸 Images:', images.length, 'photos');
    console.log('🎯 Amenities:', amenities.length, 'amenities');
    console.log('🆔 Property ID:', property.id);

    return property;

  } catch (error) {
    console.error('❌ Error creating sample property:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleProperty();
