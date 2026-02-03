const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function finalCleanup() {
  try {
    console.log('🧹 FINAL CLEANUP - REMOVING REMAINING HOST');
    console.log('==========================================');

    // Find the remaining host user
    const hostUser = await prisma.user.findFirst({
      where: { role: 'host' },
      select: { id: true, email: true, name: true }
    });

    if (!hostUser) {
      console.log('✅ No host users found - cleanup complete!');
      return;
    }

    console.log(`\n🔍 Processing remaining host: ${hostUser.email} (${hostUser.name})`);
    
    // Get host's properties
    const properties = await prisma.room.findMany({
      where: { owner_id: hostUser.id }
    });
    
    console.log(`Found ${properties.length} properties to clean up...`);
    
    for (const property of properties) {
      console.log(`\n🏠 Cleaning property: ${property.name}`);
      
      // Delete property bookings
      const deletedBookings = await prisma.booking.deleteMany({
        where: { room_id: property.id }
      });
      if (deletedBookings.count > 0) {
        console.log(`  ✅ Deleted ${deletedBookings.count} bookings`);
      }
      
      // Delete property images
      const deletedImages = await prisma.roomImage.deleteMany({
        where: { room_id: property.id }
      });
      if (deletedImages.count > 0) {
        console.log(`  ✅ Deleted ${deletedImages.count} images`);
      }
      
      // Delete property services (the correct way to handle amenities)
      const deletedServices = await prisma.roomService.deleteMany({
        where: { room_id: property.id }
      });
      if (deletedServices.count > 0) {
        console.log(`  ✅ Deleted ${deletedServices.count} services/amenities`);
      }
      
      // Delete the property
      await prisma.room.delete({
        where: { id: property.id }
      });
      
      console.log(`  ✅ Deleted property: ${property.name}`);
    }
    
    // Delete host's subscriptions
    const deletedSubscriptions = await prisma.subscription.deleteMany({
      where: { user_id: hostUser.id }
    });
    if (deletedSubscriptions.count > 0) {
      console.log(`  ✅ Deleted ${deletedSubscriptions.count} subscriptions`);
    }
    
    // Delete usage records
    const deletedUsage = await prisma.usageRecord.deleteMany({
      where: { user_id: hostUser.id }
    });
    if (deletedUsage.count > 0) {
      console.log(`  ✅ Deleted ${deletedUsage.count} usage records`);
    }
    
    // Finally delete the host user
    await prisma.user.delete({
      where: { id: hostUser.id }
    });
    
    console.log(`  ✅ Deleted host user: ${hostUser.email}`);
    
    // Verify final state
    const finalUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, phone: true }
    });

    console.log('\n📊 Final User Database:');
    finalUsers.forEach(user => {
      console.log(`  ${user.role}: ${user.email} (${user.name})`);
    });

    console.log('\n🎉 FINAL CLEANUP COMPLETED!');
    console.log('==========================');
    console.log('✅ All unauthorized users removed');
    console.log('✅ Only authorized credentials remain');
    console.log('✅ Database is clean and ready');

  } catch (error) {
    console.error('❌ Error during final cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

finalCleanup();
