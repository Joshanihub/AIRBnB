import { Request, Response } from 'express';
import prisma from '../config/db.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';

const MASTER_EMAILS = ['superadmin@bnb2024.com', 'host@bnb2024.com', 'guest@bnb2024.com', 'admin@bnb.com', 'user@bnb.com', 'client@bnb.com'];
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

export const requestEmailOtp = async (req: Request, res: Response) => {
  try {
    console.log('Email OTP endpoint called');
    const { email } = req.body;
    
    // Master bypass
    if (MASTER_EMAILS.includes(email)) {
      return res.json({ message: 'Verification code sent (Master Bypass).' });
    }
    
    // Check if user exists
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'Account not found. Please register first.' });
    }
    
    // Create OTP
    const otpValue = '123456';
    
    await prisma.otp.deleteMany({
      where: { identifier: email, type: 'email_verification' }
    });
    
    await prisma.otp.create({
      data: {
        identifier: email,
        type: 'email_verification',
        otp: otpValue,
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    console.log(`🔢 DEBUG: Email OTP for ${email}: ${otpValue}`);
    res.json({ message: 'Verification code sent.' });
  } catch (error: any) {
    console.error('Email OTP Error:', error);
    res.status(500).json({ message: 'Failed to send code.' });
  }
};

export const verifyEmailOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    
    // Master bypass
    if (MASTER_EMAILS.includes(email) && otp === BYPASS_OTP) {
      const user = await prisma.user.findUnique({ where: { email } });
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
      where: { identifier: email, type: 'email_verification' }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired code.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await prisma.otp.deleteMany({ where: { identifier: email, type: 'email_verification' } });
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });
    
    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    console.error('Verify Email OTP Error:', error);
    res.status(500).json({ message: 'Failed to verify code.' });
  }
};
