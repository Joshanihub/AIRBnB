const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkExistingUsers() {
  try {
    console.log('🔍 Checking existing users in database...\n');
    
    const users = await prisma.user.findMany({
      select: {
        email: true,
        name: true,
        phone: true,
        role: true,
        created_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    if (users.length === 0) {
      console.log('❌ No users found in database');
    } else {
      console.log(`📋 Found ${users.length} users:\n`);
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name} (${user.role})`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Phone: ${user.phone || 'Not set'}`);
        console.log(`   Created: ${user.created_at.toLocaleString()}\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error checking users:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkExistingUsers();
