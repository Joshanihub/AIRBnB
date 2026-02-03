const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createFreshUsers() {
  try {
    console.log('🔧 Creating fresh working users...');

    // Generate fresh passwords
    const freshCredentials = [
      {
        name: 'Super Admin',
        email: 'superadmin@bnb2024.com',
        password: 'SuperAdmin2024!',
        role: 'super_admin',
        phone: '+254700000001'
      },
      {
        name: 'Property Host',
        email: 'host@bnb2024.com',
        password: 'Host2024!',
        role: 'host',
        phone: '+254700000003',
        business_name: 'Premium Properties',
        business_phone: '+254700000003',
        bank_account_number: '1234567890123456',
        payout_preference: 'mpesa'
      },
      {
        name: 'Guest User',
        email: 'guest@bnb2024.com',
        password: 'Guest2024!',
        role: 'client',
        phone: '+254700000004'
      }
    ];

    for (const user of freshCredentials) {
      try {
        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
          where: { email: user.email }
        });

        if (existingUser) {
          console.log(`⚠️  User already exists: ${user.email}`);
          continue;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(user.password, 10);

        // Create user data object
        const userData = {
          name: user.name,
          email: user.email,
          password_hash: hashedPassword,
          role: user.role,
          phone: user.phone,
          is_verified: true,
          preferred_language: 'en',
          preferred_currency: 'USD'
        };

        // Add host-specific fields
        if (user.role === 'host') {
          userData.business_name = user.business_name;
          userData.business_phone = user.business_phone;
          userData.bank_account_number = user.bank_account_number;
          userData.payout_preference = user.payout_preference;
          userData.host_approved = true;
        }

        // Add super admin specific fields
        if (user.role === 'super_admin') {
          userData.host_approved = true;
        }

        const newUser = await prisma.user.create({
          data: userData
        });

        console.log(`✅ Created: ${newUser.email} (${newUser.role})`);
        
      } catch (error) {
        console.error(`❌ Error creating ${user.email}:`, error.message);
      }
    }

    console.log('\n🎉 NEW WORKING CREDENTIALS:');
    console.log('=====================================');
    
    for (const user of freshCredentials) {
      const roleEmoji = {
        'super_admin': '🔑',
        'host': '🏠',
        'client': '👤'
      };
      
      console.log(`${roleEmoji[user.role]} ${user.role.toUpperCase()}:`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${user.password}`);
      console.log(`   Phone: ${user.phone}`);
      console.log('');
    }

  } catch (error) {
    console.error('❌ Error creating fresh users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createFreshUsers();
