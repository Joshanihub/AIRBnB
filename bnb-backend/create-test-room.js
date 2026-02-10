const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createTestRoom() {
  try {
    const room = await prisma.room.create({
      data: {
        title: 'Test Room for Payment',
        description: 'A beautiful test room for payment testing',
        location: 'Nairobi, Kenya',
        price: 1000,
        currency: 'KES',
        capacity: 2,
        amenities: ['WiFi', 'Parking', 'AC'],
        images: ['https://example.com/room1.jpg'],
        category: 'apartment',
        bedrooms: 1,
        bathrooms: 1,
        is_available: true,
        host_id: 1, // Assuming host with ID 1 exists
        base_price: 1000,
        price_per_night: 1000,
        rating: 4.5,
        reviews_count: 0,
        max_guests: 2,
        size_sqm: 25,
        instant_bookable: true,
        cancellation_policy: 'flexible',
        check_in_time: '15:00',
        check_out_time: '11:00',
        minimum_stay: 1,
        maximum_stay: 30,
        security_deposit: 0,
        cleaning_fee: 0,
        service_fee: 0,
        taxes: 0,
        discount_weekly: 0,
        discount_monthly: 0,
        coordinates: { lat: -1.2921, lng: 36.8219 },
        address: 'Nairobi, Kenya',
        city: 'Nairobi',
        country: 'Kenya',
        postal_code: '00100',
        neighborhood: 'CBD',
        property_type: 'apartment',
        room_type: 'entire_home',
        amenities_list: ['WiFi', 'Parking', 'AC'],
        house_rules: ['No smoking', 'No pets'],
        photos: ['https://example.com/room1.jpg'],
        availability_calendar: {},
        pricing_rules: {},
        status: 'active',
        featured: false,
        verified: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    });
    
    console.log('✅ Test room created:', room);
    console.log('🏠 Room ID:', room.id);
    console.log('📍 Location:', room.location);
    console.log('💰 Price:', room.price, room.currency);
    
  } catch (error) {
    console.error('❌ Error creating room:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestRoom();
