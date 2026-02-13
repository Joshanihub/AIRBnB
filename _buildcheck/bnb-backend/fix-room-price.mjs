import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function updateRoomPrice() {
  try {
    const room = await prisma.room.update({
      where: { id: 5 },
      data: { 
        price_per_night: 0.5, // 0.5 KES per night
        currency: 'KES'
      }
    });
    
    console.log('✅ Room price updated:', room);
    console.log('💰 New price:', room.price_per_night, room.currency);
    console.log('📅 2 nights =', room.price_per_night * 2, 'KES total');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateRoomPrice();
