const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function migrateData() {
  try {
    console.log('Starting data migration...');

    // Update existing admin users to super_admin
    const adminUsers = await prisma.user.updateMany({
      where: { role: 'admin' },
      data: { role: 'super_admin' }
    });
    console.log(`Updated ${adminUsers.count} admin users to super_admin`);

    // Update existing CLIENT plans to HOST
    const clientPlans = await prisma.plan.updateMany({
      where: { type: 'CLIENT' },
      data: { type: 'HOST' }
    });
    console.log(`Updated ${clientPlans.count} CLIENT plans to HOST`);

    // Update existing ADMIN plans to SUPER_ADMIN
    const adminPlans = await prisma.plan.updateMany({
      where: { type: 'ADMIN' },
      data: { type: 'SUPER_ADMIN' }
    });
    console.log(`Updated ${adminPlans.count} ADMIN plans to SUPER_ADMIN`);

    console.log('Data migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrateData();
