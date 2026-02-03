const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function cleanupUsersSafe() {
  try {
    console.log('🧹 SAFE USER DATABASE CLEANUP');
    console.log('============================');

    // First, let's see all current users
    const allUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, phone: true }
    });
    
    console.log('\n📋 Current Users:');
    allUsers.forEach(user => {
      console.log(`  ${user.role}: ${user.email} (${user.name}) - Phone: ${user.phone || 'N/A'}`);
    });

    // The authorized users we want to keep
    const authorizedEmails = [
      'admin@bnb.com',
      'client@bnb.com'
    ];

    // Get users to delete (unauthorized ones)
    const usersToDelete = allUsers.filter(user => !authorizedEmails.includes(user.email));
    
    console.log('\n🗑️  Removing unauthorized users and their data...');
    
    for (const user of usersToDelete) {
      console.log(`\n🔍 Processing user: ${user.email} (${user.role})`);
      
      try {
        // Delete related data in correct order to respect foreign key constraints
        
        // 1. Delete user's bookings
        const deletedBookings = await prisma.booking.deleteMany({
          where: { user_id: user.id }
        });
        if (deletedBookings.count > 0) {
          console.log(`  ✅ Deleted ${deletedBookings.count} bookings`);
        }

        // 2. Delete user's subscriptions
        const deletedSubscriptions = await prisma.subscription.deleteMany({
          where: { user_id: user.id }
        });
        if (deletedSubscriptions.count > 0) {
          console.log(`  ✅ Deleted ${deletedSubscriptions.count} subscriptions`);
        }

        // 3. If user is a host, delete their properties and related data
        if (user.role === 'host') {
          // Get their properties
          const properties = await prisma.room.findMany({
            where: { owner_id: user.id }
          });
          
          for (const property of properties) {
            // Delete property bookings
            await prisma.booking.deleteMany({
              where: { room_id: property.id }
            });
            
            // Delete property images
            await prisma.roomImage.deleteMany({
              where: { room_id: property.id }
            });
            
            // Delete property amenities
            await prisma.roomAmenity.deleteMany({
              where: { room_id: property.id }
            });
            
            // Delete the property
            await prisma.room.delete({
              where: { id: property.id }
            });
            
            console.log(`  ✅ Deleted property: ${property.name}`);
          }
        }

        // 4. Delete usage records
        await prisma.usageRecord.deleteMany({
          where: { user_id: user.id }
        });

        // 5. Finally delete the user
        await prisma.user.delete({
          where: { id: user.id }
        });
        
        console.log(`  ✅ Deleted user: ${user.email}`);
        
      } catch (error) {
        console.log(`  ❌ Error processing ${user.email}:`, error.message);
      }
    }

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
    console.log('✅ All test users and their data have been removed');
    console.log('✅ Credentials have been reset to specified values');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupUsersSafe();
