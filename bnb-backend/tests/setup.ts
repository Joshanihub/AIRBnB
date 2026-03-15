import { PrismaClient } from '@prisma/client';
import { beforeAll, afterAll } from '@jest/globals';

// Mock Prisma Client for testing
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test_db'
    }
  },
  log: ['query', 'info', 'warn', 'error'],
});

// Setup test database schema
beforeAll(async () => {
  // Connect to test database
  await prisma.$connect();

  // Run migrations if needed
  // await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS test_table (id SERIAL PRIMARY KEY);`);
  
  // Clean up any existing test data
  await prisma.user.deleteMany();
  await prisma.room.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
});

// Clean up after tests
afterAll(async () => {
  await prisma.$disconnect();
});

// Export prisma for use in tests
export { prisma };
