const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function cleanupOldUsers() {
  try {
    console.log('🧹 Cleaning up old non-working users...');

    // List of old non-working emails to delete
    const oldEmails = [
      'admin@bnb.com',
      'client@bnb.com', 
      'admin@bnb.test',
      'host@testbnb.com',
      'guest@testbnb.com',
      'host@bnb.com',
      'manager@bnb.com',
      'admin@example.com'
    ];

    let deletedCount = 0;
    
    for (const email of oldEmails) {
      try {
        const deletedUser = await prisma.user.deleteMany({
          where: { email: email }
        });
        
        if (deletedUser.count > 0) {
          console.log(`❌ Deleted: ${email}`);
          deletedCount++;
        }
      } catch (error) {
        console.log(`⚠️  User not found or already deleted: ${email}`);
      }
    }

    console.log(`\n✅ Cleanup complete! Deleted ${deletedCount} old users.`);
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupOldUsers();
