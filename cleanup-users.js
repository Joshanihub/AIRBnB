const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function cleanupUsers() {
  try {
    console.log('🧹 CLEANING UP USER DATABASE');
    console.log('============================');

    // First, let's see all current users
    const allUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, phone: true }
    });
    
    console.log('\n📋 Current Users:');
    allUsers.forEach(user => {
      console.log(`  ${user.role}: ${user.email} (${user.name}) - Phone: ${user.phone || 'N/A'}`);
    });

    // Delete all users except the ones we want to keep
    const authorizedEmails = [
      'admin@bnb.com',
      'client@bnb.com'
    ];

    console.log('\n🗑️  Removing unauthorized users...');
    
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        email: {
          notIn: authorizedEmails
        }
      }
    });

    console.log(`✅ Deleted ${deletedUsers.count} unauthorized users`);

    // Now create/update the authorized users with correct credentials
    const authorizedUsers = [
      {
        email: 'admin@bnb.com',
        password: 'BnbAdmin2024!',
        name: 'Platform Administrator',
        role: 'super_admin',
        phone: '+254700000000'
      },
      {
        email: 'client@bnb.com', 
        password: 'BnbClient2024!',
        name: 'Client User',
        role: 'client',
        phone: '+254711111111'
      }
    ];

    console.log('\n🔧 Setting up authorized users...');

    for (const user of authorizedUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      
      await prisma.user.upsert({
        where: { email: user.email },
        update: {
          password_hash: hashedPassword,
          name: user.name,
          role: user.role,
          phone: user.phone,
          is_verified: true
        },
        create: {
          email: user.email,
          password_hash: hashedPassword,
          name: user.name,
          role: user.role,
          phone: user.phone,
          is_verified: true
        }
      });

      console.log(`✅ Configured: ${user.email} (${user.role})`);
    }

    // Verify the final state
    const finalUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, phone: true }
    });

    console.log('\n📊 Final User Database:');
    finalUsers.forEach(user => {
      console.log(`  ${user.role}: ${user.email} (${user.name})`);
    });

    console.log('\n🎉 USER CLEANUP COMPLETED!');
    console.log('========================');
    console.log('✅ Only authorized users remain in system');
    console.log('✅ All test users have been removed');
    console.log('✅ Credentials have been reset to specified values');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupUsers();
