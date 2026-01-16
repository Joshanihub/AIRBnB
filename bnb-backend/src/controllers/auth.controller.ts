import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient, Role } from '@prisma/client';
import { generateToken } from '../utils/jwt';
import logger from '../utils/logger';
import { z } from 'zod';

const prisma = new PrismaClient();

const signupSchema = z.zod.object({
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
