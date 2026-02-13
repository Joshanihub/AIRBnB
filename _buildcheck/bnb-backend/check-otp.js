import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkOtp() {
  try {
    const otps = await prisma.otp.findMany({
      where: { identifier: '254711000001' },
      orderBy: { created_at: 'desc' },
      take: 1
    });
    
    console.log('Latest OTP for 254711000001:', otps[0]);
    
    if (otps.length > 0) {
      console.log('OTP Value:', otps[0].otp);
      console.log('Expires:', otps[0].expires_at);
      console.log('Type:', otps[0].type);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkOtp();
