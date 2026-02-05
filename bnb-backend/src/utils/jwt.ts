import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET as string;
const REFRESH_SECRET = process.env.REFRESH_SECRET as string;

export interface JWTPayload {
  id: number;
  role: Role;
  email?: string;
  authProvider?: string;
}

export const generateAccessToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' }); // Short-lived
};

export const generateRefreshToken = (payload: { id: number }): string => {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '30d' }); // Long-lived
};

export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
};

export const verifyRefreshToken = (token: string): { id: number } => {
  return jwt.verify(token, REFRESH_SECRET) as { id: number };
};
