const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testConnection() {
  try {
    const count = await prisma.user.count();
    console.log('Database connection successful. User count:', count);
    
    // Test creating an OTP
    const testOtp = await prisma.otp.create({
      data: {
        identifier: 'test-phone',
        type: 'login',
        otp: '123456',
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });
    console.log('OTP created successfully:', testOtp);
    
    // Clean up
    await prisma.otp.delete({ where: { id: testOtp.id } });
    console.log('Test OTP deleted');
    
  } catch (error) {
    console.error('Database error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
