/**
 * Seed test users for integration testing
 * Creates users with different roles: CLIENT, HOST, ADMIN, SUPER_ADMIN
 */

import { PrismaClient, Role } from '../src/generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

const { Pool } = pg;

// Load environment variables
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

// Initialize Prisma with PostgreSQL adapter (same as prisma.service.ts)
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const TEST_PASSWORD = process.env.TEST_USER_PASSWORD || 'ChangeMe123!';
const SALT_ROUNDS = 10;

const TEST_USERS = [
  {
    email: 'test-client@example.com',
    name: 'Test Client',
    role: Role.CLIENT,
    password: TEST_PASSWORD,
  },
  {
    email: 'test-host@example.com',
    name: 'Test Host',
    role: Role.HOST,
    password: TEST_PASSWORD,
  },
  {
    email: 'test-admin@example.com',
    name: 'Test Admin',
    role: Role.ADMIN,
    password: TEST_PASSWORD,
  },
  {
    email: 'test-superadmin@example.com',
    name: 'Test Super Admin',
    role: Role.SUPER_ADMIN,
    password: TEST_PASSWORD,
  },
];

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function seedTestUsers() {
  console.log('🌱 Seeding test users...');
  console.log(`Using password: ${TEST_PASSWORD}`);

  for (const userData of TEST_USERS) {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      const passwordHash = await hashPassword(userData.password);

      if (existingUser) {
        // Update existing user
        await prisma.user.update({
          where: { email: userData.email },
          data: {
            name: userData.name,
            role: userData.role,
            passwordHash,
            emailVerified: true,
            isActive: true,
          },
        });
        console.log(`✅ Updated: ${userData.email} (${userData.role})`);
      } else {
        // Create new user
        await prisma.user.create({
          data: {
            email: userData.email,
            name: userData.name,
            role: userData.role,
            passwordHash,
            emailVerified: true,
            isActive: true,
          },
        });
        console.log(`✅ Created: ${userData.email} (${userData.role})`);
      }
    } catch (error) {
      console.error(`❌ Failed to seed ${userData.email}:`, error);
    }
  }

  console.log('\n✨ Test user seeding completed!');
}

async function main() {
  try {
    await seedTestUsers();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await pool.end();
    process.exit(0);
  }
}

main();
