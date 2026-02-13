import { Request, Response } from 'express';
import { Role, AuthProvider, OtpType } from '@prisma/client';
import * as authController from '../controllers/auth.controller.js';
import prisma from '../config/db.js';

// Mock winston first
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    add: jest.fn(),
  })),
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    json: jest.fn(),
    colorize: jest.fn(),
    simple: jest.fn(),
  },
  transports: {
    File: jest.fn(),
    Console: jest.fn(),
  },
}));

// Mock dependencies
jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    user: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    refreshToken: {
      deleteMany: jest.fn(),
      create: jest.fn(),
    },
    otp: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock('../utils/jwt.js', () => ({
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
}));

jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken: jest.fn(),
    getToken: jest.fn(),
  })),
}));

const mockPrisma = jest.mocked(prisma);
const mockBcrypt = jest.mocked(require('bcrypt'));
const mockJwt = jest.mocked(require('../utils/jwt.js'));
const mockLogger = jest.mocked(require('../utils/logger.js').default);
const mockGoogleClient = jest.mocked(require('google-auth-library').OAuth2Client);

describe('Auth Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockReq = {
        headers: {
            'user-agent': 'test-agent'
        }
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
      clearCookie: jest.fn().mockReturnThis(),
    } as any;
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should create a new user successfully', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        role: Role.CLIENT,
      };

      mockPrisma.user.findFirst.mockResolvedValue(null);
      mockBcrypt.hash.mockResolvedValue('hashedPassword');
      mockPrisma.user.create.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: Role.CLIENT,
        auth_provider: AuthProvider.EMAIL,
        phone: null,
        passwordHash: 'hashedPassword',
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null,
        is_active: true
      } as any);
      mockJwt.generateAccessToken.mockReturnValue('accessToken');
      mockJwt.generateRefreshToken.mockReturnValue('refreshToken');
      mockPrisma.refreshToken.create.mockResolvedValue({
        id: 1,
        user_id: 1,
        token: 'refreshToken',
        device_info: 'test-agent',
        expires_at: new Date(Date.now() + 86400000),
        created_at: new Date()
      });

      await authController.signup(mockReq as Request, mockRes as Response);

      expect(mockPrisma.user.findFirst).toHaveBeenCalled();
      expect(mockBcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockPrisma.user.create).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          accessToken: 'accessToken',
          refreshToken: 'refreshToken',
          user: expect.objectContaining({
            email: 'test@example.com',
            name: 'Test User',
          }),
        })
      );
    });

    it('should return error if user already exists', async () => {
      mockReq.body = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User',
      };

      mockPrisma.user.findFirst.mockResolvedValue({
        id: 1,
        email: 'existing@example.com',
        name: 'Existing User',
        phone: null,
        passwordHash: 'hashedPassword',
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null,
        is_active: true
      } as any);

      await authController.signup(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'User with this email or phone already exists',
      });
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: 'hashedPassword',
        role: Role.CLIENT,
        phone: null,
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null,
        is_active: true
      } as any);
      mockBcrypt.compare.mockResolvedValue(true);
      mockJwt.generateAccessToken.mockReturnValue('accessToken');
      mockJwt.generateRefreshToken.mockReturnValue('refreshToken');
      mockPrisma.refreshToken.create.mockResolvedValue({
        id: 1,
        user_id: 1,
        token: 'refreshToken',
        device_info: 'test-agent',
        expires_at: new Date(Date.now() + 86400000),
        created_at: new Date()
      });

      await authController.login(mockReq as Request, mockRes as Response);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(mockBcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword');
      expect(mockRes.json).toHaveBeenCalled();
    });

    it('should return error for invalid credentials', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: 'hashedPassword',
        phone: null,
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null,
        is_active: true
      } as any);
      mockBcrypt.compare.mockResolvedValue(false);

      await authController.login(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Invalid credentials',
      });
    });
  });

  describe('requestOtp', () => {
    it('should request OTP successfully', async () => {
      mockReq.body = { phone: '+1234567890' };

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        phone: '+1234567890',
        name: 'Test User',
        email: null,
        passwordHash: null,
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null,
        is_active: true
      } as any);
      mockPrisma.otp.upsert.mockResolvedValue({
        id: 1,
        otp: '123456',
        expires_at: new Date(Date.now() + 600000),
        created_at: new Date(),
        type: 'phone_verification',
        identifier: '+1234567890'
      } as any);

      await authController.requestOtp(mockReq as Request, mockRes as Response);

      expect(mockPrisma.otp.upsert).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Verification code sent.',
      });
    });

    it('should return error if user not found', async () => {
      mockReq.body = { phone: '+1234567890' };

      mockPrisma.user.findUnique.mockResolvedValue(null);

      await authController.requestOtp(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Account not found or inactive.',
      });
    });
  });

  describe('verifyOtp', () => {
    it('should verify OTP successfully', async () => {
      mockReq.body = { phone: '+1234567890', otp: '123456' };

      mockPrisma.otp.findUnique.mockResolvedValue({
        id: 1,
        otp: '123456',
        expires_at: new Date(Date.now() + 10000),
        created_at: new Date(),
        type: 'phone_verification',
        identifier: '+1234567890'
      });
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        phone: '+1234567890',
        name: 'Test User',
        email: null,
        passwordHash: null,
        role: Role.CLIENT,
        google_id: null,
        profile_picture_url: null,
        biometric_token: null,
        is_superhost: false,
        business_name: null,
        business_phone: null,
        bank_account_number: null,
        payout_preference: 'mpesa',
        host_approved: false,
        host_approved_at: null,
        host_approved_by: null,
        trust_score: 0.0,
        is_verified: false,
        verification_data: null,
        identity_doc_type: null,
        preferred_language: 'en',
        preferred_currency: 'USD',
        security_question: null,
        security_answer_hash: null,
        two_factor_enabled: false,
        referral_credits: 0,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        loyalty_points: 0,
        team_owner_id: null,
        is_active: true
      } as any);
      mockPrisma.otp.delete.mockResolvedValue({
        id: 1,
        otp: '123456',
        expires_at: new Date(Date.now() + 10000),
        created_at: new Date(),
        type: 'phone_verification',
        identifier: '+1234567890'
      } as any);
      mockJwt.generateAccessToken.mockReturnValue('accessToken');
      mockJwt.generateRefreshToken.mockReturnValue('refreshToken');

      await authController.verifyOtp(mockReq as Request, mockRes as Response);

      expect(mockPrisma.otp.delete).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalled();
    });

    it('should return error for invalid OTP', async () => {
      mockReq.body = { phone: '+1234567890', otp: 'wrong' };

      mockPrisma.otp.findUnique.mockResolvedValue({
        id: 1,
        otp: '123456',
        expires_at: new Date(Date.now() + 10000),
        created_at: new Date(),
        type: 'phone_verification',
        identifier: '+1234567890'
      });

      await authController.verifyOtp(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Invalid or expired code.',
      });
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      mockReq.cookies = { refreshToken: 'token' };

      mockPrisma.refreshToken.deleteMany.mockResolvedValue({ count: 1 } as any);

      await authController.logout(mockReq as Request, mockRes as Response);

      expect(mockPrisma.refreshToken.deleteMany).toHaveBeenCalledWith({
        where: { token: 'token' },
      });
      expect(mockRes.clearCookie).toHaveBeenCalledWith('refreshToken');
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Logged out successfully',
      });
    });
  });
});
