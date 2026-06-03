import { Request, Response } from 'express';

export const requestEmailOtp = async (_req: Request, res: Response) => {
  res.status(410).json({
    message: 'Email OTP has moved to Supabase Auth. Use supabase.auth.signInWithOtp({ email }).',
  });
};

export const verifyEmailOtp = async (_req: Request, res: Response) => {
  res.status(410).json({
    message: 'Email OTP verification has moved to Supabase Auth. Use supabase.auth.verifyOtp().',
  });
};

