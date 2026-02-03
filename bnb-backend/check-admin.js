const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAdmin() {
  try {
    const users = await prisma.user.findMany({ 
      where: { role: 'super_admin' },
      select: { id: true, email: true, name: true }
    });
    
    console.log('Super Admin Users:');
    if (users.length === 0) {
      console.log('No super admin users found');
    } else {
      users.forEach(user => {
        console.log('Email:', user.email, 'Name:', user.name, 'ID:', user.id);
      });
    }
    
    // Check all users with their roles
    const allUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true }
    });
    
    console.log('\nAll Users:');
    allUsers.forEach(user => {
      console.log(`${user.role}: ${user.email} (${user.name})`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdmin();
