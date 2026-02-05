import { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import { PrismaClient, Role, AuthProvider, OtpType } from '@prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import logger from '../utils/logger.js';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';

const prisma = new PrismaClient();

// Initialize Google OAuth2 client
const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.BACKEND_URL
);

const signupSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
  password: z.string().min(6).optional(),
  name: z.string().min(2),
  role: z.nativeEnum(Role).default(Role.CLIENT),
  auth_provider: z.nativeEnum(AuthProvider).default(AuthProvider.EMAIL),
});

type SignupData = {
  email?: string;
  phone?: string;
  password?: string;
  name: string;
  role: Role;
  auth_provider: AuthProvider;
};

const tokenResponse = async (res: Response, user: any, deviceInfo?: string) => {
  const accessToken = generateAccessToken({ id: user.id, role: user.role, email: user.email });
  const refreshToken = generateRefreshToken({ id: user.id });

  // Clean up existing refresh tokens for this user
  await prisma.refreshToken.deleteMany({
    where: { user_id: user.id }
  });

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
      phone: user.phone,
      name: user.name,
      role: user.role,
      auth_provider: user.auth_provider,
      profile_picture_url: user.profile_picture_url
    }
  });
};

export const signup = async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body) as SignupData;

    // Check if user exists by email or phone
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          validatedData.email ? { email: validatedData.email } : {},
          validatedData.phone ? { phone: validatedData.phone } : {}
        ].filter(condition => Object.keys(condition).length > 0)
      }
    });

    if (existingUser) return res.status(400).json({ message: 'User with this email or phone already exists' });

    const passwordHash = validatedData.password ? await bcrypt.hash(validatedData.password, 10) : undefined;

    const user = await prisma.user.create({
      data: {
        email: validatedData.email ?? null,
        phone: validatedData.phone ?? null,
        name: validatedData.name,
        password_hash: passwordHash ?? null,
        role: validatedData.role
      }
    });

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.password_hash) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    await prisma.user.update({
        where: { id: user.id },
        data: { last_login: new Date() }
    });

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    logger.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const requestOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: 'Phone number required' });

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user || !user.is_active) {
        return res.status(404).json({ message: 'Account not found or inactive.' });
    }

    const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
    
    await prisma.otp.upsert({
      where: { identifier_type: { identifier: phone, type: OtpType.login } },
      update: { otp: otpValue, expires_at: new Date(Date.now() + 5 * 60 * 1000) },
      create: {
        identifier: phone,
        type: OtpType.login,
        otp: otpValue,
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    console.log(`🔢 DEBUG: OTP for ${phone}: ${otpValue}`);
    res.json({ message: 'Verification code sent.' });
  } catch (error: any) {
    logger.error('Request OTP Error:', error);
    res.status(500).json({ message: 'Failed to send code.' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;

    const otpRecord = await prisma.otp.findUnique({
      where: { identifier_type: { identifier: phone, type: OtpType.login } }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired code.' });
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await prisma.otp.delete({ where: { id: otpRecord.id } });

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (token) await prisma.refreshToken.deleteMany({ where: { token } });
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
};

export const getMe = async (req: Request, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: (req as any).user.id }
        });

        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ user });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { id_token, code, redirectUri } = req.body;
    
    let payload: any;
    
    if (id_token) {
      // Verify the Google ID token (web flow)
      const ticket = await googleClient.verifyIdToken({
        idToken: id_token,
        audience: process.env.GOOGLE_CLIENT_ID
      });
      payload = ticket.getPayload();
    } else if (code && redirectUri) {
      // Exchange authorization code for tokens (mobile flow)
      const response = await googleClient.getToken({
        code,
        redirect_uri: redirectUri,
        scope: 'openid profile email'
      });
      
      const idToken = response.tokens.id_token;
      if (!idToken) {
        return res.status(400).json({ message: 'Failed to obtain ID token from authorization code' });
      }
      
      const ticket = await googleClient.verifyIdToken({
        idToken: idToken,
        audience: process.env.GOOGLE_CLIENT_ID
      });
      payload = ticket.getPayload();
    } else {
      return res.status(400).json({ message: 'ID token or authorization code required' });
    }

    if (!payload || !payload.email || !payload.name) {
      return res.status(400).json({ message: 'Invalid token payload' });
    }

    const { email, name, picture: profilePictureUrl } = payload;

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name,
          auth_provider: AuthProvider.GOOGLE,
          role: Role.CLIENT,
          profile_picture_url: profilePictureUrl || null
        }
      });
    } else if (user.auth_provider !== AuthProvider.GOOGLE) {
      return res.status(400).json({ message: 'Account exists with different provider' });
    } else {
      // Update profile picture if it has changed
      await prisma.user.update({
        where: { id: user.id },
        data: { 
          last_login: new Date(),
          profile_picture_url: profilePictureUrl || user.profile_picture_url
        }
      });
    }

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    logger.error('Google login error:', error);
    res.status(500).json({ message: 'Failed to authenticate with Google' });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });

    const payload = verifyRefreshToken(token);
    if (!payload) return res.status(401).json({ message: 'Invalid refresh token' });

    const refreshTokenRecord = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!refreshTokenRecord || refreshTokenRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Refresh token expired' });
    }

    const user = refreshTokenRecord.user;
    const accessToken = generateAccessToken({ id: user.id, role: user.role, email: user.email || undefined });

    res.json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        auth_provider: user.auth_provider,
        profile_picture_url: user.profile_picture_url
      }
    });
  } catch (error: any) {
    logger.error('Refresh token error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { name, email, phone } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        auth_provider: user.auth_provider,
        profile_picture_url: user.profile_picture_url
      }
    });
  } catch (error: any) {
    logger.error('Update profile error:', error);
    res.status(500).json({ message: error.message });
  }
};
