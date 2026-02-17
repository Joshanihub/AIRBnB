import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Request, Response, NextFunction } from 'express';

// Rate limiting configurations
export const rateLimitConfigs = {
  // General API rate limit
  general: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per window
    message: {
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Authentication endpoints (stricter)
  auth: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 auth attempts per window
    message: {
      error: 'Too many authentication attempts, please try again later.',
      retryAfter: '15 minutes'
    },
    skipSuccessfulRequests: true,
  }),

  // Super admin endpoints (very strict)
  superAdmin: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 3, // Limit each IP to 3 super admin attempts per window
    message: {
      error: 'Super admin access temporarily blocked due to too many attempts.',
      retryAfter: '15 minutes'
    },
    skipSuccessfulRequests: true,
  }),

  // Payment endpoints (moderate)
  payments: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // Limit each IP to 20 payment requests per window
    message: {
      error: 'Too many payment requests, please try again later.',
      retryAfter: '15 minutes'
    },
  }),

  // File upload endpoints (strict)
  uploads: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 uploads per window
    message: {
      error: 'Too many upload requests, please try again later.',
      retryAfter: '15 minutes'
    },
  }),
};

// Security headers configuration
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "res.cloudinary.com"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.mapbox.com", "https://maps.googleapis.com"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      manifestSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
});

// Input validation helpers
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

// SQL injection prevention
export const sanitizeSqlInput = (input: string): string => {
  return input
    .replace(/['"\\]/g, '')
    .replace(/--/g, '')
    .replace(/;/g, '')
    .trim();
};

// XSS prevention
export const preventXSS = (req: Request, res: Response, next: NextFunction) => {
  const sanitizeBody = (obj: any): any => {
    if (typeof obj === 'string') {
      return sanitizeInput(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitizeBody);
    }
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          sanitized[key] = sanitizeBody(obj[key]);
        }
      }
      return sanitized;
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitizeBody(req.body);
  }
  if (req.query) {
    req.query = sanitizeBody(req.query);
  }
  if (req.params) {
    req.params = sanitizeBody(req.params);
  }

  next();
};

// CORS configuration
export const corsOptions = {
  origin: (origin: string | undefined, callback: Function) => {
    const allowedOrigins = [
      'https://your-domain.vercel.app',
      'https://your-backend.railway.app',
      'http://localhost:3000',
      'http://localhost:5000',
    ];

    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

// Security middleware
export const securityMiddleware = [
  securityHeaders,
  preventXSS,
];

// Password strength validation
export const validatePasswordStrength = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// API key validation
export const validateApiKey = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] as string;
  const validApiKey = process.env.API_KEY;

  if (!validApiKey) {
    return next(); // Skip if no API key configured
  }

  if (!apiKey || apiKey !== validApiKey) {
    return res.status(401).json({
      error: 'Invalid API key',
      message: 'A valid API key is required to access this endpoint',
    });
  }

  next();
};

// Request logging for security
export const securityLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      suspicious: duration > 5000 || res.statusCode >= 400,
    };

    if (logData.suspicious) {
      console.warn('🚨 Suspicious request detected:', logData);
    }
  });

  next();
};

// IP blocking for repeated failures
const failedAttempts = new Map<string, { count: number; lastAttempt: number }>();

export const blockSuspiciousIPs = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip;
  const now = Date.now();
  const attempts = failedAttempts.get(ip);

  if (attempts) {
    const timeSinceLastAttempt = now - attempts.lastAttempt;
    
    // Reset if last attempt was more than an hour ago
    if (timeSinceLastAttempt > 60 * 60 * 1000) {
      failedAttempts.delete(ip);
      return next();
    }

    // Block if too many failed attempts
    if (attempts.count >= 10) {
      return res.status(429).json({
        error: 'IP temporarily blocked',
        message: 'Too many failed attempts. Please try again later.',
        retryAfter: '1 hour',
      });
    }
  }

  next();
};

export const recordFailedAttempt = (req: Request) => {
  const ip = req.ip;
  const now = Date.now();
  const attempts = failedAttempts.get(ip);

  if (attempts) {
    attempts.count++;
    attempts.lastAttempt = now;
  } else {
    failedAttempts.set(ip, { count: 1, lastAttempt: now });
  }
};
