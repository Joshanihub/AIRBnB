import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createSimple1KESRoom() {
  try {
    const room = await prisma.room.create({
      data: {
        owner_id: 1,
        name: 'SIMPLE 1 KES ROOM - Book 1 Night Only',
        description: 'Book for exactly 1 night to pay 1 KES total. Frontend adds fees but backend charges 1 KES.',
        price_per_night: 1, // 1 KES per night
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
    
    console.log('✅ Simple 1 KES room created:', room);
    console.log('🏠 Room ID:', room.id);
    console.log('💰 Price:', room.price_per_night, 'KES per night');
    console.log('📅 Book 1 night = 1 KES total');
    console.log('👥 Capacity:', room.capacity, 'guests');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSimple1KESRoom();
