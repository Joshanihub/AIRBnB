import { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import { PrismaClient, Role, OtpType } from '@prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import logger from '../utils/logger';
import { z } from 'zod';
import communicationService from '../services/communication.service';
import prisma from '../config/db';
import { OAuth2Client } from 'google-auth-library';
import { TrustService } from '../services/trust.service';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional(),
  name: z.string().min(2),
  role: z.nativeEnum(Role).optional(),
  business_name: z.string().optional(),
  security_question: z.string().optional(),
  security_answer: z.string().optional(),
});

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

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000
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

export const signup = async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body);
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email: validatedData.email }, { phone: validatedData.phone || 'N/A' }] }
    });

    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const passwordHash = await bcrypt.hash(validatedData.password, 10);
    const securityAnswerHash = validatedData.security_answer ? await bcrypt.hash(validatedData.security_answer, 10) : undefined;

    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        phone: validatedData.phone,
        name: validatedData.name,
        password_hash: passwordHash,
        role: validatedData.role || Role.client,
        business_name: validatedData.business_name,
        security_question: validatedData.security_question,
        security_answer_hash: securityAnswerHash,
      }
    });

    // Recalculate trust for new user
    await TrustService.recalculateUserTrustScore(user.id);

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Update last login
    await prisma.user.update({
        where: { id: user.id },
        data: { last_login: new Date() }
    });

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getMe = async (req: Request, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: (req as any).user.id }
        });
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProfile = async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const { name, email, phone, preferred_language, preferred_currency } = req.body;

    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: { name, email, phone, preferred_language }
        });

        // 1️⃣ TRUST AS A PRODUCT: Verification update might trigger recalculation
        await TrustService.recalculateUserTrustScore(userId);

        res.json({ message: "Profile updated", user });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
}

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body;

    // For testing/development
    if (!idToken && process.env.NODE_ENV !== 'production') {
      const { email, name, google_id, profile_picture_url } = req.body;
      let user = await prisma.user.findUnique({ where: { google_id } });
      if (!user) {
        user = await prisma.user.upsert({
          where: { email: email || '' },
          update: { google_id, profile_picture_url },
          create: { google_id, email, name, profile_picture_url, role: Role.client }
        });
      }
      return tokenResponse(res, user, req.headers['user-agent']);
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) return res.status(400).json({ message: 'Invalid Google token' });

    const { sub: google_id, email, name, picture: profile_picture_url } = payload;

    let user = await prisma.user.findUnique({ where: { google_id } });

    if (!user) {
      user = await prisma.user.upsert({
        where: { email: email || '' },
        update: { google_id, profile_picture_url },
        create: { google_id, email, name, profile_picture_url, role: Role.client }
      });
    }

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    logger.error('Google Auth Error:', error);
    res.status(500).json({ message: 'Google authentication failed' });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) return res.status(401).json({ message: 'Refresh token required' });

  try {
    verifyRefreshToken(token);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!storedToken || storedToken.expires_at < new Date()) {
      return res.status(401).json({ message: 'Token expired or invalid' });
    }

    const accessToken = generateAccessToken({
      id: storedToken.user.id,
      role: storedToken.user.role,
      email: storedToken.user.email
    });

    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};

export const logout = async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (token) await prisma.refreshToken.deleteMany({ where: { token } });
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
};

export const requestOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
    await prisma.otp.upsert({
      where: { identifier_type: { identifier: phone, type: OtpType.login } },
      update: { otp: otpValue, expires_at: new Date(Date.now() + 5 * 60 * 1000) },
      create: { identifier: phone, type: OtpType.login, otp: otpValue, expires_at: new Date(Date.now() + 5 * 60 * 1000) }
    });

    await communicationService.sendSMS(phone, `Your code: ${otpValue}`);
    res.json({ message: 'OTP sent' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    const otpRecord = await prisma.otp.findUnique({
      where: { identifier_type: { identifier: phone, type: OtpType.login } }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid OTP' });
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await prisma.otp.delete({ where: { identifier_type: { identifier: phone, type: OtpType.login } } });
    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
