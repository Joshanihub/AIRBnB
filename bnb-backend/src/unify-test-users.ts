import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Unifying test users...');

  // 1. Clear existing test-like users to avoid confusion
  await prisma.user.deleteMany({
    where: {
      email: {
        contains: 'test'
      }
    }
  });

  const passwordHash = await bcrypt.hash('123456', 10);

  // 2. Create Admin User
  await prisma.user.upsert({
    where: { email: 'admin@bnb.com' },
    update: {
      password_hash: passwordHash,
      role: 'admin',
      phone: '254788888888',
      is_verified: true,
      trust_score: 100
    },
    create: {
      name: 'Admin Manager',
      email: 'admin@bnb.com',
      password_hash: passwordHash,
      phone: '254788888888',
      role: 'admin',
      is_verified: true,
      trust_score: 100
    }
  });

  // 3. Create Client User
  await prisma.user.upsert({
    where: { email: 'user@bnb.com' },
    update: {
      password_hash: passwordHash,
      role: 'client',
      phone: '254799999999',
      is_verified: true,
      trust_score: 85
    },
    create: {
      name: 'Regular Guest',
      email: 'user@bnb.com',
      password_hash: passwordHash,
      phone: '254799999999',
      role: 'client',
      is_verified: true,
      trust_score: 85
    }
  });

  console.log('✅ Test users unified:');
  console.log('Admin: admin@bnb.com / 123456 (Phone: 254788888888)');
  console.log('Client: user@bnb.com / 123456 (Phone: 254799999999)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
