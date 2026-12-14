/**
 * CSRF Protection Middleware
 * 
 * Implements Double Submit Cookie pattern for CSRF protection:
 * - Client receives a CSRF token in a readable cookie
 * - Client must send that token back in a custom header
 * - Server validates the header matches the cookie
 * 
 * This protects cookie-authenticated requests from CSRF attacks while:
 * - Working with HttpOnly refresh token cookies
 * - Not breaking Google OAuth callbacks (GET requests exempt)
 * - Not requiring server-side session storage
 * - Supporting bearer-token API requests without trusting platform headers
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import logger from '../utils/logger.js';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';
const COOKIE_AUTH_ENDPOINTS = new Set([
  'POST /login',
  'POST /signup',
  'POST /refresh-token',
  'POST /logout',
  'POST /forgot-password',
  'POST /reset-password',
]);

/**
 * Generate a cryptographically secure CSRF token
 */
function generateCsrfToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('base64url');
}

/**
 * Middleware to generate and set CSRF token cookie
 * Should be applied early in the middleware chain
 */
export function setCsrfToken(req: Request, res: Response, next: NextFunction): void {
  // Check if CSRF token already exists in cookie
  let csrfToken = req.cookies?.[CSRF_COOKIE_NAME];

  // Generate new token if missing or invalid
  if (!csrfToken || typeof csrfToken !== 'string' || csrfToken.length < 20) {
    csrfToken = generateCsrfToken();
  }

  // Set CSRF token as a readable cookie (NOT httpOnly so client can read it)
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,  // Client must be able to read this
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    path: '/'
  });

  // Attach token to response locals for access in subsequent middleware
  res.locals.csrfToken = csrfToken;

  next();
}

/**
 * Middleware to validate CSRF token on state-changing requests
 * Should be applied to authenticated routes that modify state
 */
export function validateCsrfToken(req: Request, res: Response, next: NextFunction): Response | void {
  const method = req.method.toUpperCase();

  // Skip CSRF validation for safe HTTP methods (GET, HEAD, OPTIONS)
  // These methods should not modify state per HTTP spec
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }

  const isCookieAuthEndpoint =
    req.baseUrl.startsWith('/api/v1/auth') &&
    COOKIE_AUTH_ENDPOINTS.has(`${method} ${req.path}`);
  const authorization = req.get('authorization') || '';

  // Bearer credentials are not ambient browser credentials; route authentication
  // still validates them before protected operations execute.
  if (!isCookieAuthEndpoint && /^Bearer\s+\S+$/i.test(authorization)) {
    return next();
  }

  // Extract CSRF token from cookie and header
  const tokenFromCookie = req.cookies?.[CSRF_COOKIE_NAME];
  const tokenFromHeader = req.get(CSRF_HEADER_NAME);

  // Validate both tokens exist
  if (!tokenFromCookie || !tokenFromHeader) {
    logger.warn(`CSRF validation failed: missing token - cookie: ${!!tokenFromCookie}, header: ${!!tokenFromHeader}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed',
      code: 'CSRF_TOKEN_MISSING'
    });
  }

  // Validate tokens match using timing-safe comparison
  // Ensure buffers are the same length before comparison
  const cookieBuffer = Buffer.from(tokenFromCookie);
  const headerBuffer = Buffer.from(tokenFromHeader);

  if (cookieBuffer.length !== headerBuffer.length) {
    logger.warn('CSRF validation failed: token length mismatch');
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed',
      code: 'CSRF_TOKEN_INVALID'
    });
  }

  if (!crypto.timingSafeEqual(cookieBuffer, headerBuffer)) {
    logger.warn('CSRF validation failed: token mismatch');
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed',
      code: 'CSRF_TOKEN_INVALID'
    });
  }

  // CSRF validation passed
  next();
}

/**
 * Endpoint to retrieve current CSRF token
 * Useful for Single Page Applications that need the token before making requests
 */
export function getCsrfToken(req: Request, res: Response): Response {
  const csrfToken = res.locals.csrfToken || req.cookies?.[CSRF_COOKIE_NAME];

  if (!csrfToken) {
    return res.status(500).json({
      success: false,
      message: 'CSRF token not available',
      code: 'CSRF_TOKEN_UNAVAILABLE'
    });
  }

  return res.json({
    success: true,
    csrfToken
  });
}
