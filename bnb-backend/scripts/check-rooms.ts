import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkRooms() {
  try {
    const rooms = await prisma.room.findMany({ 
      select: { id: true, name: true } 
    });
    console.log('Available rooms:', rooms);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkRooms();
