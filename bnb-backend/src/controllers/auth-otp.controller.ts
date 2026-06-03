import { Request, Response } from 'express';

export const requestOtp = async (_req: Request, res: Response) => {
  res.status(410).json({
    message: 'Phone OTP has moved to Supabase Auth. Use supabase.auth.signInWithOtp({ phone }).',
  });
};

export const verifyOtp = async (_req: Request, res: Response) => {
  res.status(410).json({
    message: 'Phone OTP verification has moved to Supabase Auth. Use supabase.auth.verifyOtp().',
  });
};

