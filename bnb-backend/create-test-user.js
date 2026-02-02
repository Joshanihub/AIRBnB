const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    console.log('🔧 Creating test user...');
    
    const passwordHash = await bcrypt.hash('password123', 10);
    
    const user = await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        email: 'test@example.com',
        name: 'Test User',
        password_hash: passwordHash,
        phone: '+254712345678',
        role: 'client'
      }
    });
    
    console.log('✅ Test user created/updated:', user.email);
    console.log('📱 Mobile login credentials:');
    console.log('   Email: test@example.com');
    console.log('   Password: password123');
    console.log('   Phone: +254712345678');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();
