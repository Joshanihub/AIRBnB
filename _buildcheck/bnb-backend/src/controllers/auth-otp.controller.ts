import { Request, Response } from 'express';
import prisma from '../config/db.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';

const MASTER_PHONES = ['254700000001', '254700000003', '254700000004', '254788888888', '254799999999', '254700000000', '254711111111', '254711000001', '254722000002'];
const BYPASS_OTP = '123456';

const tokenResponse = async (res: Response, user: any, deviceInfo?: string) => {
  const accessToken = generateAccessToken({ id: user.id, role: user.role, email: user.email });
  const refreshToken = generateRefreshToken({ id: user.id });

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      user_id: user.id,
      device_info: deviceInfo,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }
  });

  return res.json({
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      profile_picture_url: user.profile_picture_url,
      business_name: user.business_name,
      trust_score: user.trust_score,
      is_verified: user.is_verified,
      loyalty_points: user.loyalty_points
    }
  });
};

export const requestOtp = async (req: Request, res: Response) => {
  try {
    console.log('OTP endpoint called');
    const { phone } = req.body;
    
    // Master bypass
    if (MASTER_PHONES.includes(phone)) {
      return res.json({ message: 'Verification code sent (Master Bypass).' });
    }
    
    // Check if user exists
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      return res.status(404).json({ message: 'Account not found. Please register first.' });
    }
    
    // Create OTP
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
    console.error('OTP Error:', error);
    res.status(500).json({ message: 'Failed to send code.' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    
    // Master bypass
    if (MASTER_PHONES.includes(phone) && otp === BYPASS_OTP) {
      const user = await prisma.user.findUnique({ where: { phone } });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() }
        });
        return tokenResponse(res, user, req.headers['user-agent']);
      }
    }
    
    // Verify OTP
    const otpRecord = await prisma.otp.findFirst({
      where: { identifier: phone, type: 'login' }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired code.' });
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await prisma.otp.deleteMany({ where: { identifier: phone, type: 'login' } });
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });
    
    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({ message: 'Failed to verify code.' });
  }
};
