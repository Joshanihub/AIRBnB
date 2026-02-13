import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        auth_provider: true,
        is_active: true,
        createdAt: true
      }
    });
    
    console.log('=== EXISTING USERS ===');
    console.log(JSON.stringify(users, null, 2));
    console.log('\nTotal users:', users.length);
    
    // Check for specific test users
    const testEmails = ['client.dev@bnb.app', 'host.dev@bnb.app', 'admin@bnb.app'];
    const testPhones = ['254711000001', '254722000002'];
    
    console.log('\n=== TEST USER STATUS ===');
    testEmails.forEach(email => {
      const user = users.find(u => u.email === email);
      console.log(`${email}: ${user ? 'EXISTS' : 'MISSING'}`);
    });
    
    testPhones.forEach(phone => {
      const user = users.find(u => u.phone === phone);
      console.log(`${phone}: ${user ? 'EXISTS' : 'MISSING'}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
