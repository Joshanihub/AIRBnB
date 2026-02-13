import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function create1KESRoom() {
  try {
    const room = await prisma.room.create({
      data: {
        owner_id: 1,
        name: '1 KES Test Room - Fixed Price',
        description: 'A simple test room that costs exactly 1 KES total - no fees, no tricks',
        price_per_night: 1, // 1 KES per night
        cleaning_fee: 0, // No cleaning fee
        currency: 'KES',
        capacity: 10, // Can handle many guests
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
    
    console.log('✅ 1 KES Test room created:', room);
    console.log('🏠 Room ID:', room.id);
    console.log('💰 Price:', room.price_per_night, room.currency);
    console.log('🧹 Cleaning Fee:', room.cleaning_fee, room.currency);
    console.log('👥 Capacity:', room.capacity, 'guests');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

create1KESRoom();
