import { Request, Response } from 'express';
import prisma from '../config/db.js';

export const requestOtpSimple = async (req: Request, res: Response) => {
  try {
    console.log('Simple OTP called');
    const { phone } = req.body;
    
    // Create test OTP
    const otpValue = '123456';
    
    await prisma.otp.deleteMany({
      where: { identifier: phone, type: 'login' }
    });
    
    await prisma.otp.create({
      data: {
        identifier: phone,
        type: 'login',
        otp: otpValue,
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    console.log(`🔢 DEBUG: OTP for ${phone}: ${otpValue}`);
    res.json({ message: 'Verification code sent.' });
  } catch (error: any) {
    console.error('Simple OTP Error:', error);
    res.status(500).json({ message: 'Failed to send code.' });
  }
};
