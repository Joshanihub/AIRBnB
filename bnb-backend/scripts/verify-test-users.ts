import { PrismaClient } from '../src/generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function verify() {
  const users = await prisma.user.findMany({
    select: { email: true, role: true, passwordHash: true },
    where: {
      email: { in: ['test-client@example.com', 'test-host@example.com', 'test-admin@example.com', 'test-superadmin@example.com'] }
    }
  });
  console.log('Test Users:');
  users.forEach(u => console.log(`  - ${u.email} (${u.role}) ${u.passwordHash ? '✓ Has password' : '✗ No password'}`));
  await pool.end();
  process.exit(0);
}

verify();
