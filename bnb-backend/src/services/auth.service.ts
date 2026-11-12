import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from './prisma.service.js';
import { Role } from '../generated/prisma/index.js';
import logger from '../utils/logger.js';

/**
 * Hash a refresh token for secure storage
 * Uses SHA-256 first to handle bcrypt's 72-byte input limit with long JWTs
 */
function hashRefreshToken(token: string): Promise<string> {
  // SHA-256 the token first to ensure full uniqueness is captured
  // (bcrypt only uses first 72 bytes, but JWTs are 200+ bytes with unique data at the end)
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  // Now bcrypt the SHA-256 hash
  return bcrypt.hash(tokenHash, SALT_ROUNDS);
}

/**
 * Compare a refresh token against a stored hash
 * Uses SHA-256 first to match the storage format
 */
function compareRefreshToken(token: string, hash: string): Promise<boolean> {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return bcrypt.compare(tokenHash, hash);
}

/**
 * Hash a password reset token for secure storage
 * Uses SHA-256 to create a fixed-length hash (no bcrypt needed for URL tokens)
 */
function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Compare a reset token against a stored hash
 */
function compareResetToken(token: string, hash: string): boolean {
  const tokenHash = hashResetToken(token);
  return tokenHash === hash;
}

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'fallback-refresh-secret';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export interface TokenPayload {
  user_id: string;
  email: string;
  role: Role;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Authentication Service
 * Handles user authentication, password hashing, and JWT token generation
 * Replaces Supabase Auth functionality
 */
class AuthService {
  /**
   * Hash a password using bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Verify a password against a hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate JWT access and refresh tokens
   */
  generateTokens(payload: TokenPayload): AuthTokens {
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });

    // Add unique jti (JWT ID) to refresh token to ensure each token is unique
    // Note: JWT will automatically add iat (issued at) in seconds
    const refreshPayload = {
      ...payload,
      jti: crypto.randomUUID(), // Unique identifier for this specific token
    };
    const refreshToken = jwt.sign(refreshPayload, REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });

    return { accessToken, refreshToken };
  }

  /**
   * Generate JWT tokens and create session in database
   * Used for web and mobile authentication
   */
  async generateTokensWithSession(
    payload: TokenPayload,
    userAgent?: string,
    ipAddress?: string
  ): Promise<AuthTokens> {
    const tokens = this.generateTokens(payload);

    // Calculate expiry (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Hash refresh token before storing (SHA-256 + bcrypt to handle JWT length)
    const refreshTokenHash = await hashRefreshToken(tokens.refreshToken);

    // Create session in database
    await prisma.sessions.create({
      data: {
        id: crypto.randomUUID(),
        user_id: payload.user_id,
        refresh_token: refreshTokenHash,
        user_agent: userAgent || null,
        ip_address: ipAddress || null,
        expires_at: expiresAt,
        created_at: new Date(),
      },
    });

    return tokens;
  }

  /**
   * Revoke a session by refresh token
   * Used during logout
   */
  async revokeSession(refreshToken: string): Promise<void> {
    try {
      const payload = this.verifyRefreshToken(refreshToken);

      // Find all sessions for this user
      const sessions = await prisma.sessions.findMany({
        where: {
          user_id: payload.user_id,
        },
      });

      // Check which session matches this refresh token
      for (const session of sessions) {
        const matches = await compareRefreshToken(refreshToken, session.refresh_token);
        if (matches) {
          await prisma.sessions.delete({
            where: { id: session.id },
          });
          return;
        }
      }

      // Session not found - silently succeed (already logged out)
    } catch (error) {
      logger.warn('Session revocation attempted with invalid token');
    }
  }

  /**
   * Verify an access token
   */
  verifyAccessToken(token: string): TokenPayload {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  }

  /**
   * Verify a refresh token
   */
  verifyRefreshToken(token: string): TokenPayload {
    return jwt.verify(token, REFRESH_SECRET) as TokenPayload;
  }

  /**
   * Register a new user
   */
  async register(email: string, password: string, name?: string) {
    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await this.hashPassword(password);

    // Create user
    const user = await prisma.users.create({
      data: {
        id: crypto.randomUUID(),
        email,
        password_hash: passwordHash,
        name: name || email.split('@')[0],
        role: Role.CLIENT,
        email_verified: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        created_at: true,
      },
    });

    // Generate tokens
    const tokens = this.generateTokens({
      user_id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user,
      ...tokens,
    };
  }

  /**
   * Sign in a user
   */
  async signIn(email: string, password: string) {
    // Find user
    const user = await prisma.users.findUnique({
      where: { email },
    });

    if (!user || !user.password_hash) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isValid = await this.verifyPassword(password, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const tokens = this.generateTokens({
      user_id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      ...tokens,
    };
  }

  /**
   * Refresh access token using refresh token
   * Validates against stored session and performs atomic token rotation
   */
  async refreshAccessToken(refreshToken: string, userAgent?: string, ipAddress?: string) {
    try {
      const payload = this.verifyRefreshToken(refreshToken);

      // Find all non-expired sessions for this user (OUTSIDE transaction)
      const sessions = await prisma.sessions.findMany({
        where: {
          user_id: payload.user_id,
          expires_at: { gt: new Date() },
        },
      });

      // Find the session that matches this refresh token (CPU-intensive, do OUTSIDE transaction)
      let matchedSession = null;
      for (const session of sessions) {
        const matches = await compareRefreshToken(refreshToken, session.refresh_token);
        if (matches) {
          matchedSession = session;
          break;
        }
      }

      if (!matchedSession) {
        throw new Error('Session not found or expired');
      }

      // Generate new tokens BEFORE transaction
      const user = await prisma.users.findUnique({
        where: { id: payload.user_id },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const newTokens = this.generateTokens({
        user_id: user.id,
        email: user.email,
        role: user.role,
      });

      // Hash new token BEFORE transaction (SHA-256 + bcrypt to handle JWT length)
      const refreshTokenHash = await hashRefreshToken(newTokens.refreshToken);

      // Now use a fast transaction just for the delete+create atomic operation
      await prisma.$transaction(async (tx) => {
        // Verify session still exists and hasn't been used concurrently
        const currentSession = await tx.sessions.findUnique({
          where: { id: matchedSession.id },
        });

        if (!currentSession) {
          throw new Error('Session was already used or revoked');
        }

        // Delete the old session FIRST (before creating new one)
        await tx.sessions.delete({
          where: { id: matchedSession.id },
        });

        // Create new session with new token hash
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await tx.sessions.create({
          data: {
            id: crypto.randomUUID(),
            user_id: payload.user_id,
            refresh_token: refreshTokenHash,
            user_agent: userAgent || null,
            ip_address: ipAddress || null,
            expires_at: expiresAt,
            created_at: new Date(),
          },
        });
      });

      return newTokens;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    return prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        avatar: true,
        email_verified: true,
        phone_verified: true,
        created_at: true,
        updated_at: true,
      },
    });
  }

  /**
   * Update user password
   */
  async updatePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password_hash) {
      throw new Error('User not found');
    }

    // Verify old password
    const isValid = await this.verifyPassword(oldPassword, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid current password');
    }

    // Hash new password
    const passwordHash = await this.hashPassword(newPassword);

    // Update password
    await prisma.users.update({
      where: { id: userId },
      data: { password_hash: passwordHash },
    });
  }

  /**
   * Reset password (without old password verification)
   * Should only be used after email verification
   */
  async resetPassword(userId: string, newPassword: string) {
    const passwordHash = await this.hashPassword(newPassword);

    await prisma.users.update({
      where: { id: userId },
      data: { password_hash: passwordHash },
    });
  }

  /**
   * Verify email
   */
  async verifyEmail(userId: string) {
    await prisma.users.update({
      where: { id: userId },
      data: { email_verified: true },
    });
  }

  /**
   * Verify phone
   */
  async verifyPhone(userId: string) {
    await prisma.users.update({
      where: { id: userId },
      data: { phone_verified: true },
    });
  }
}

export default new AuthService();

// Export helper functions for reset token handling
export { hashResetToken, compareResetToken };
