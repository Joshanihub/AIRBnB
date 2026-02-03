import { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import { PrismaClient, Role, OtpType } from '@prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import logger from '../utils/logger';
import { z } from 'zod';
// import communicationService from '../services/communication.service';
import { OAuth2Client } from 'google-auth-library';

const prisma = new PrismaClient();

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

// MASTER BYPASS CREDENTIALS
const MASTER_PASSWORDS = ['123456', 'BnbAdmin2024!', 'BnbClient2024!'];
const MASTER_PHONES = ['254788888888', '254799999999', '254700000000', '254711111111'];
const MASTER_EMAILS = ['admin@bnb.com', 'user@bnb.com', 'client@bnb.com'];
const BYPASS_OTP = '123456';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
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

    // await TrustService.recalculateUserTrustScore(user.id);

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // MASTER BYPASS LOGIC
    const isMasterEmail = MASTER_EMAILS.includes(email);
    const isMasterPassword = MASTER_PASSWORDS.includes(password);

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Bypass check
    const isAuthorized = (isMasterEmail && isMasterPassword) ||
                       (user.password_hash && await bcrypt.compare(password, user.password_hash));

    if (!isAuthorized) {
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
            data: { name, email, phone, preferred_language, preferred_currency }
        });

        // await TrustService.recalculateUserTrustScore(userId);

        res.json({ message: "Profile updated", user });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
}

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { idToken, code, redirectUri } = req.body;

    if (!idToken && !code) {
      return res.status(400).json({ message: 'idToken or code required' });
    }

    let payload: any;

    if (idToken) {
      // Verify ID Token directly
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } else if (code) {
      // Exchange authorization code for tokens
      const { tokens } = await googleClient.getToken({
        code,
        redirect_uri: redirectUri,
      });
      
      const ticket = await googleClient.verifyIdToken({
        idToken: tokens.id_token!,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    }

    if (!payload) return res.status(400).json({ message: 'Invalid Google token' });

    const { sub: google_id, email, name, picture: profile_picture_url } = payload;

    let user = await prisma.user.findUnique({ where: { google_id } });

    if (!user) {
      user = await prisma.user.upsert({
        where: { email: email || '' },
        update: { google_id, profile_picture_url },
        create: { google_id, email, name, profile_picture_url, role: Role.client, is_verified: true }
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
    console.log('DEBUG: Request OTP called');
    console.log('DEBUG: prisma client:', !!prisma);
    console.log('DEBUG: prisma user:', typeof prisma?.user);
    console.log('DEBUG: request body:', req.body);
    const { phone } = req.body;

    // Bypass for Master Phones
    if (MASTER_PHONES.includes(phone)) {
       return res.json({ message: 'Verification code sent (Master Bypass).' });
    }

    let user = await prisma.user.findUnique({ where: { phone } });

    if (!user) return res.status(404).json({ message: 'Account not found. Please register first.' });

    const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
    
    await prisma.otp.deleteMany({
      where: { identifier: phone, type: OtpType.login }
    });
    
    await prisma.otp.create({
      data: {
        identifier: phone,
        type: OtpType.login,
        otp: otpValue,
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    // Real world: Send via service
    // await communicationService.sendSMS(phone, `Your BNB verification code: ${otpValue}`);

    // Safety check for logs
    if (process.env.NODE_ENV !== 'production') {
      console.log(`🔢 DEBUG: OTP for ${phone}: ${otpValue}`);
    }

    res.json({ message: 'Verification code sent.' });
  } catch (error: any) {
    logger.error('Request OTP Error:', error);
    res.status(500).json({ message: 'Failed to send code.' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;

    // MASTER BYPASS FOR OTP
    if (MASTER_PHONES.includes(phone) && otp === BYPASS_OTP) {
        const user = await prisma.user.findUnique({ where: { phone } });
        if (user) return tokenResponse(res, user, req.headers['user-agent']);
    }

    const otpRecord = await prisma.otp.findFirst({
      where: { identifier: phone, type: OtpType.login }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired code.' });
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await prisma.otp.deleteMany({ where: { identifier: phone, type: OtpType.login } });
    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createTestUser = async (req: Request, res: Response) => {
  try {
    const { email, password, name, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password_hash: passwordHash,
        role: role || Role.client,
        is_verified: true
      }
    });

    // await TrustService.recalculateUserTrustScore(user.id);

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error: any) {
    logger.error('Create test user error:', error);
    res.status(500).json({ message: 'Failed to create test user' });
  }
};
