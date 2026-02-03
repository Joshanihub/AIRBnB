const { PrismaClient, OtpType } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugOtp() {
  try {
    console.log('Testing prisma client...');
    
    // Test basic connection
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);
    
    // Test the exact query from auth controller
    const phone = '254788888888';
    let user = await prisma.user.findUnique({ where: { phone } });
    console.log('Found user:', user);
    
    // Test OTP operations
    await prisma.otp.deleteMany({
      where: { identifier: phone, type: OtpType.login }
    });
    
    const otpValue = '123456';
    const otpRecord = await prisma.otp.create({
      data: {
        identifier: phone,
        type: OtpType.login,
        otp: otpValue,
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });
    console.log('OTP created:', otpRecord);
    
    // Clean up
    await prisma.otp.delete({ where: { id: otpRecord.id } });
    console.log('OTP deleted');
    
  } catch (error) {
    console.error('Debug error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugOtp();
