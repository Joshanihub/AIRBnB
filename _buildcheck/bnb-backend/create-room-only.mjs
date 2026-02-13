import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createTestRoom() {
  try {
    // Create room for user ID 1 (created above)
    const room = await prisma.room.create({
      data: {
        owner_id: 1,
        name: 'Test Room for Payment',
        description: 'A beautiful test room for payment testing',
        price_per_night: 1000,
        currency: 'KES',
        capacity: 2,
        bedrooms: 1,
        beds: 1,
        baths: 1,
        is_active: true,
        is_published: true,
        published_at: new Date(),
        location: 'Nairobi, Kenya',
        category: 'STAY',
        latitude: -1.2921,
        longitude: 36.8219,
        address: 'Nairobi, Kenya',
        created_at: new Date()
      }
    });
    
    console.log('✅ Test room created:', room);
    console.log('🏠 Room ID:', room.id);
    console.log('📍 Location:', room.location);
    console.log('💰 Price:', room.price_per_night, room.currency);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestRoom();
