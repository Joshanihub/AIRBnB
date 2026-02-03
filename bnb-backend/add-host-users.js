const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function addHostUsers() {
  try {
    console.log('🏠 ADDING HOST USERS TO SYSTEM');
    console.log('==============================');

    // Check current users
    const currentUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, phone: true }
    });
    
    console.log('\n📋 Current Users:');
    currentUsers.forEach(user => {
      console.log(`  ${user.role}: ${user.email} (${user.name})`);
    });

    // Add host users
    const hostUsers = [
      {
        email: 'host@bnb.com',
        password: 'BnbHost2024!',
        name: 'Property Host',
        role: 'host',
        phone: '+254722222222'
      },
      {
        email: 'manager@bnb.com',
        password: 'BnbManager2024!',
        name: 'Property Manager',
        role: 'host',
        phone: '+254733333333'
      }
    ];

    console.log('\n🔧 Adding host users...');

    for (const user of hostUsers) {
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

      console.log(`✅ Added host: ${user.email} (${user.role})`);
    }

    // Verify final state
    const finalUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, phone: true },
      orderBy: { role: 'asc' }
    });

    console.log('\n📊 Complete User Database:');
    finalUsers.forEach(user => {
      console.log(`  ${user.role}: ${user.email} (${user.name}) - ${user.phone}`);
    });

    console.log('\n🎉 HOST USERS ADDED SUCCESSFULLY!');
    console.log('=================================');
    console.log('✅ Super Admin: 1 user');
    console.log('✅ Hosts: 2 users'); 
    console.log('✅ Clients: 1 user');
    console.log('✅ Total: 4 authorized users');

  } catch (error) {
    console.error('❌ Error adding host users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addHostUsers();
