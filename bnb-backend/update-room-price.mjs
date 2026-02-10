import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function updateRoomPrice() {
  try {
    const room = await prisma.room.update({
      where: { id: 2 },
      data: { 
        price_per_night: 10, // 10 KES instead of 1000
        currency: 'KES'
      }
    });
    
    console.log('✅ Room price updated:', room);
    console.log('💰 New price:', room.price_per_night, room.currency);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateRoomPrice();
