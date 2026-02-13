import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function createTestUser() {
  try {
    const hashedPassword = await bcrypt.hash('Test@123456', 10);
    
    const user = await prisma.user.create({
      data: {
        email: 'testhost@bnb.app',
        name: 'Test Host',
        passwordHash: hashedPassword,
        role: 'HOST',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    });
    
    console.log('✅ Test user created:', user);
    console.log('👤 User ID:', user.id);
    console.log('📧 Email:', user.email);
    console.log('👑 Role:', user.role);
    
    // Now create a room for this user
    const room = await prisma.room.create({
      data: {
        owner_id: user.id,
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

createTestUser();
