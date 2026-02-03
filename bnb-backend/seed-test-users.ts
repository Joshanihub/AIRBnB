import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedTestUsers() {
  try {
    console.log('🌱 Seeding test users...');

    // Admin user
    const adminPassword = await bcrypt.hash('admin123456', 10);
    const admin = await prisma.user.upsert({
      where: { email: 'admin@bnb.test' },
      update: {},
      create: {
        email: 'admin@bnb.test',
        password_hash: adminPassword,
        phone: '+254700000001',
        name: 'Admin User',
        role: 'super_admin',
        is_verified: true,
        trust_score: 100,
      },
    });

    console.log('✅ Created admin user:', admin.email);

    // Test clients
    const clients = [
      {
        email: 'client1@bnb.test',
        password: 'client123456',
        phone: '+254700000002',
        name: 'Test Client 1',
      },
      {
        email: 'client2@bnb.test',
        password: 'client123456',
        phone: '+254700000003',
        name: 'Test Client 2',
      },
      {
        email: 'demo@bnb.test',
        password: 'demo123456',
        phone: '+254700000004',
        name: 'Demo User',
      },
    ];

    for (const client of clients) {
      const hashedPassword = await bcrypt.hash(client.password, 10);
      const user = await prisma.user.upsert({
        where: { email: client.email },
        update: {},
        create: {
          email: client.email,
          password_hash: hashedPassword,
          phone: client.phone,
          name: client.name,
          role: 'client',
          is_verified: true,
          trust_score: 85,
        },
      });
      console.log('✅ Created client user:', user.email);
    }

    // Google development user (no password, Google auth only)
    const googleUser = await prisma.user.upsert({
      where: { email: 'dev.user@gmail.com' },
      update: {},
      create: {
        email: 'dev.user@gmail.com',
        google_id: 'dev_google_id_12345',
        name: 'Development User',
        role: 'client',
        is_verified: true,
        trust_score: 90,
        profile_picture_url: 'https://ui-avatars.com/api/?name=Dev+User&background=random',
      },
    });

    console.log('✅ Created Google development user:', googleUser.email);

    console.log('🎉 Test users seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('Admin: admin@bnb.test / admin123456');
    console.log('Client 1: client1@bnb.test / client123456');
    console.log('Client 2: client2@bnb.test / client123456');
    console.log('Demo: demo@bnb.test / demo123456');
    console.log('Google: dev.user@gmail.com (Google OAuth only)');

  } catch (error) {
    console.error('❌ Error seeding test users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedTestUsers();
