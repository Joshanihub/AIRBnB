import prisma from './src/config/db';

async function testDB() {
  try {
    const count = await prisma.user.count();
    console.log('Users in DB:', count);
    
    const admin = await prisma.user.findFirst({
      where: { role: 'super_admin' }
    });
    console.log('Admin user:', admin?.email);
  } catch (error: any) {
    console.error('DB Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testDB();
