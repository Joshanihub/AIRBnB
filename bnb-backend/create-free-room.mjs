import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createFreeRoom() {
  try {
    const room = await prisma.room.create({
      data: {
        owner_id: 1,
        name: 'FREE TEST ROOM - 0 KES',
        description: 'Completely FREE room for testing. Frontend shows fees but backend charges 0 KES.',
        price_per_night: 0, // 0 KES per night
        cleaning_fee: 0,
        currency: 'KES',
        capacity: 10,
        bedrooms: 1,
        beds: 5,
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
    
    console.log('✅ FREE test room created:', room);
    console.log('🏠 Room ID:', room.id);
    console.log('💰 Price:', room.price_per_night, room.currency);
    console.log('📅 Total cost: 0 KES');
    console.log('👥 Capacity:', room.capacity, 'guests');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createFreeRoom();
