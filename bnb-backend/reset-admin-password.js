const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function resetAdminPassword() {
  try {
    const hashedPassword = await bcrypt.hash('SuperAdmin123!', 10);
    
    await prisma.user.update({
      where: { email: 'admin@bnb.test' },
      data: { password_hash: hashedPassword }
    });
    
    console.log('✅ Super admin password reset successfully');
    console.log('   Email: admin@bnb.test');
    console.log('   Password: SuperAdmin123!');
    
  } catch (error) {
    console.error('❌ Error resetting password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetAdminPassword();
