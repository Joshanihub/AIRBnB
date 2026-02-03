import { Request, Response } from 'express';

export const testEndpoint = async (req: Request, res: Response) => {
  try {
    console.log('Test endpoint called successfully');
    res.json({ message: 'Test endpoint works', phone: req.body.phone });
  } catch (error: any) {
    console.error('Test endpoint error:', error);
    res.status(500).json({ message: 'Test endpoint failed' });
  }
};
