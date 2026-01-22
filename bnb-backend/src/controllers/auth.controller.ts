import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient, Role } from '@prisma/client';
import { generateToken } from '../utils/jwt';
import logger from '../utils/logger';
import { z } from 'zod';

const prisma = new PrismaClient();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().min(10),
  name: z.string().min(2),
  role: z.nativeEnum(Role).optional(),
  business_name: z.string().optional(),
});

export const signup = async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body);
    
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { phone: validatedData.phone }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email or phone already exists' });
    }

    const passwordHash = await bcrypt.hash(validatedData.password, 10);

    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        phone: validatedData.phone,
        name: validatedData.name,
        password_hash: passwordHash,
        role: validatedData.role || Role.client,
        business_name: validatedData.business_name,
      }
    });

    const token = generateToken({ id: user.id, role: user.role, email: user.email });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        business_name: user.business_name
      }
    });
  } catch (error: any) {
    logger.error(`Signup Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.password_hash) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken({ id: user.id, role: user.role, email: user.email });

    // Login Alert (Logic stub)
    logger.info(`Login detected: User ${user.id} from ${req.ip}`);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        business_name: user.business_name
      }
    });
  } catch (error: any) {
    logger.error(`Login Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const requestOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    // Check if user exists with this phone
    const user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      return res.status(404).json({ message: 'User not found with this phone number' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Upsert OTP (update if exists, create if not)
    await prisma.phoneOTP.upsert({
      where: { phone },
      update: { otp, expires_at: expiresAt },
      create: { phone, otp, expires_at: expiresAt }
    });

    // In production: Send OTP via SMS here
    logger.info(`OTP for ${phone}: ${otp}`);

    res.json({ message: 'OTP sent successfully' });
  } catch (error: any) {
    logger.error(`Request OTP Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    const otpRecord = await prisma.phoneOTP.findUnique({ where: { phone } });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired OTP' });
    }

    // Get user
    const user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete used OTP
    await prisma.phoneOTP.delete({ where: { phone } });

    const token = generateToken({ id: user.id, role: user.role, email: user.email });

    logger.info(`OTP Login: User ${user.id} from ${req.ip}`);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        business_name: user.business_name
      }
    });
  } catch (error: any) {
    logger.error(`Verify OTP Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const googleSignup = async (req: Request, res: Response) => {
  try {
    const { google_id, email, name, profile_picture_url, role } = req.body;

    if (!google_id || !email || !name) {
      return res.status(400).json({ message: 'Google ID, email, and name are required' });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { google_id },
          { email }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this Google account or email already exists' });
    }

    const user = await prisma.user.create({
      data: {
        google_id,
        email,
        name,
        profile_picture_url,
        role: role || Role.client,
      }
    });

    const token = generateToken({ id: user.id, role: user.role, email: user.email });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        profile_picture_url: user.profile_picture_url
      }
    });
  } catch (error: any) {
    logger.error(`Google Signup Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { google_id } = req.body;

    if (!google_id) {
      return res.status(400).json({ message: 'Google ID is required' });
    }

    const user = await prisma.user.findUnique({ where: { google_id } });

    if (!user) {
      return res.status(404).json({ message: 'User not found with this Google account' });
    }

    const token = generateToken({ id: user.id, role: user.role, email: user.email });

    logger.info(`Google Login: User ${user.id} from ${req.ip}`);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        profile_picture_url: user.profile_picture_url
      }
    });
  } catch (error: any) {
    logger.error(`Google Login Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};
