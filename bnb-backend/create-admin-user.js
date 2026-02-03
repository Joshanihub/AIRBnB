const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createAdminUser() {
  try {
    console.log('🔧 Creating admin user...');

    const passwordHash = await bcrypt.hash('admin123456', 10);

    const user = await prisma.user.upsert({
      where: { email: 'admin@bnb.test' },
      update: {},
      create: {
        email: 'admin@bnb.test',
        name: 'Admin User',
        password_hash: passwordHash,
        phone: '+254700000000',
        role: 'admin',
        is_verified: true,
        trust_score: 5.0
      }
    });

    console.log('✅ Admin user created/updated:', user.email);
    console.log('🔑 Admin login credentials:');
    console.log('   Email: admin@bnb.test');
    console.log('   Password: admin123456');
    console.log('   Phone: +254700000000');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createAdminUser();
