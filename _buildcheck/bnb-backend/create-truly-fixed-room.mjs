import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createFixedPriceRoom() {
  try {
    const room = await prisma.room.create({
      data: {
        owner_id: 1,
        name: 'TRULY FIXED 1 KES - No Fees Ever',
        description: 'This room costs EXACTLY 1 KES total. No platform fees, no premium care, no tricks. Frontend bug adds fees but backend will charge only 1 KES.',
        price_per_night: 0.5, // 0.5 KES per night so 2 nights = 1 KES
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
    
    console.log('✅ Truly Fixed 1 KES room created:', room);
    console.log('🏠 Room ID:', room.id);
    console.log('💰 Price:', room.price_per_night, 'KES per night');
    console.log('📅 2 nights =', room.price_per_night * 2, 'KES total');
    console.log('👥 Capacity:', room.capacity, 'guests');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createFixedPriceRoom();
