import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import helmet from 'helmet';

// Rate Limiting for Auth/Payment Endpoints
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs
  message: { message: "Security threshold reached. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests from this IP" },
});

// CSP Configuration
export const contentSecurityPolicy = helmet.contentSecurityPolicy({
  useDefaults: true,
  directives: {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    "img-src": ["'self'", "data:", "https://images.unsplash.com", "*.s3.amazonaws.com"],
    "connect-src": ["'self'", "*.safaricom.co.ke", "https://api.africastalking.com"],
  },
});
