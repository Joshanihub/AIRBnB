const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createTestUsers() {
  try {
    // Create Host User
    const existingHost = await prisma.user.findFirst({
      where: { email: 'host@testbnb.com' }
    });

    let host;
    if (!existingHost) {
      const hashedPassword = await bcrypt.hash('HostTest123!', 10);
      
      host = await prisma.user.create({
        data: {
          name: 'Test Property Owner',
          email: 'host@testbnb.com',
          password_hash: hashedPassword,
          role: 'host',
          business_name: 'Test Vacation Rentals',
          business_phone: '+254712345678',
          bank_account_number: '1234567890',
          payout_preference: 'mpesa',
          is_verified: true,
          host_approved: true,
          preferred_language: 'en',
          preferred_currency: 'USD'
        }
      });
      console.log('✅ Host created:', host.email);
    } else {
      host = existingHost;
      console.log('✅ Host already exists:', host.email);
    }

    // Create Client User
    const existingClient = await prisma.user.findFirst({
      where: { email: 'guest@testbnb.com' }
    });

    let client;
    if (!existingClient) {
      const hashedPassword = await bcrypt.hash('GuestTest123!', 10);
      
      client = await prisma.user.create({
        data: {
          name: 'Test Guest User',
          email: 'guest@testbnb.com',
          password_hash: hashedPassword,
          role: 'client',
          phone: '+254798765432',
          is_verified: true,
          preferred_language: 'en',
          preferred_currency: 'USD'
        }
      });
      console.log('✅ Client created:', client.email);
    } else {
      client = existingClient;
      console.log('✅ Client already exists:', client.email);
    }

    // Create Test User (clearly marked)
    const existingTestUser = await prisma.user.findFirst({
      where: { email: 'testuser@testbnb.com' }
    });

    if (!existingTestUser) {
      const hashedPassword = await bcrypt.hash('TestUser123!', 10);
      
      const testUser = await prisma.user.create({
        data: {
          name: 'TEST USER (Removable)',
          email: 'testuser@testbnb.com',
          password_hash: hashedPassword,
          role: 'client',
          phone: '+254700000001',
          is_verified: true,
          preferred_language: 'en',
          preferred_currency: 'USD',
          test_session_id: 'TEST_USER_ACCOUNT'
        }
      });
      console.log('✅ Test user created:', testUser.email);
    } else {
      console.log('✅ Test user already exists:', existingTestUser.email);
    }

    console.log('\n📋 WORKING CREDENTIALS CREATED:');
    console.log('=====================================');
    console.log('🔑 SUPER ADMIN:');
    console.log('   Email: admin@bnbplatform.com');
    console.log('   Password: SuperAdmin123!');
    console.log('   Role: super_admin');
    console.log('');
    console.log('🏠 HOST:');
    console.log('   Email: host@testbnb.com');
    console.log('   Password: HostTest123!');
    console.log('   Role: host');
    console.log('');
    console.log('👤 GUEST:');
    console.log('   Email: guest@testbnb.com');
    console.log('   Password: GuestTest123!');
    console.log('   Role: client');
    console.log('');
    console.log('🧪 TEST USER (Removable):');
    console.log('   Email: testuser@testbnb.com');
    console.log('   Password: TestUser123!');
    console.log('   Role: client');

  } catch (error) {
    console.error('❌ Error creating test users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUsers();
