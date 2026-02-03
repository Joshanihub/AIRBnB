const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    // Check if super admin already exists
    const existingSuperAdmin = await prisma.user.findFirst({
      where: { role: 'super_admin' }
    });

    if (existingSuperAdmin) {
      console.log('✅ Super admin already exists:', existingSuperAdmin.email);
      return;
    }

    // Create super admin user
    const hashedPassword = await bcrypt.hash('SuperAdmin123!', 10);

    const superAdmin = await prisma.user.create({
      data: {
        name: 'Platform Super Admin',
        email: 'admin@bnbplatform.com',
        password_hash: hashedPassword,
        role: 'super_admin',
        is_verified: true,
        host_approved: true, // Super admins are automatically approved
        preferred_language: 'en',
        preferred_currency: 'USD'
      }
    });

    console.log('✅ Super admin created successfully:');
    console.log('   Email:', superAdmin.email);
    console.log('   Password: SuperAdmin123!');
    console.log('   Role:', superAdmin.role);
    console.log('   ID:', superAdmin.id);

  } catch (error) {
    console.error('❌ Error creating super admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();
