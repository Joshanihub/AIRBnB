import { PrismaClient } from '@prisma/client';
import { jest } from '@jest/globals';

// Mock Prisma Client
jest.mock('@prisma/client');
const PrismaClientMock = PrismaClient as jest.MockedClass<typeof PrismaClient>;

// Global test setup
beforeAll(async () => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test_db';
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.ENCRYPTION_KEY = 'test-encryption-key';
});

// Mock console methods to avoid test output noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock process.exit to prevent tests from exiting
const mockExit = jest.fn();
process.exit = mockExit as any;

// Clear all mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});

// Clean up after all tests
afterAll(async () => {
  // Clean up test database connections if needed
  await PrismaClientMock.mock.instances[0].$disconnect();
});

// Global error handler
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});
