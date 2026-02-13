import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createTestUsers() {
  try {
    console.log('Creating test users...');

    // Test users data
    const testUsers = [
      {
        email: 'client.dev@bnb.app',
        password: 'Client@12345',
        name: 'Test Client',
        role: 'CLIENT',
        auth_provider: 'EMAIL'
      },
      {
        email: 'host.dev@bnb.app',
        password: 'Host@12345',
        name: 'Test Host',
        role: 'HOST',
        auth_provider: 'EMAIL'
      },
      {
        email: 'admin@bnb.app',
        password: 'Admin@12345',
        name: 'Super Admin',
        role: 'SUPER_ADMIN',
        auth_provider: 'EMAIL'
      }
    ];

    // Phone users
    const phoneUsers = [
      {
        phone: '254711000001',
        name: 'Test Client Phone',
        role: 'CLIENT',
        auth_provider: 'PHONE'
      },
      {
        phone: '254722000002',
        name: 'Test Host Phone',
        role: 'HOST',
        auth_provider: 'PHONE'
      }
    ];

    // Create email users
    for (const userData of testUsers) {
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });

      if (!existingUser) {
        const passwordHash = await bcrypt.hash(userData.password, 10);
        const user = await prisma.user.create({
          data: {
            email: userData.email,
            name: userData.name,
            passwordHash: passwordHash,
            role: userData.role,
            auth_provider: userData.auth_provider
          }
        });
        console.log(`✅ Created email user: ${userData.email} (ID: ${user.id})`);
      } else {
        console.log(`⚠️  Email user already exists: ${userData.email}`);
      }
    }

    // Create phone users
    for (const userData of phoneUsers) {
      const existingUser = await prisma.user.findUnique({
        where: { phone: userData.phone }
      });

      if (!existingUser) {
        const user = await prisma.user.create({
          data: {
            phone: userData.phone,
            name: userData.name,
            role: userData.role,
            auth_provider: userData.auth_provider
          }
        });
        console.log(`✅ Created phone user: ${userData.phone} (ID: ${user.id})`);
      } else {
        console.log(`⚠️  Phone user already exists: ${userData.phone}`);
      }
    }

    console.log('\n🎉 Test users creation complete!');
    
    // Verify users
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        auth_provider: true,
        is_active: true
      }
    });

    console.log('\n=== ALL USERS IN DATABASE ===');
    console.log(JSON.stringify(allUsers, null, 2));

  } catch (error) {
    console.error('Error creating test users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUsers();
