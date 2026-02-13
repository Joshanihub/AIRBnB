import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedDevUsers() {
  if (process.env.NODE_ENV !== 'development') {
    console.log('Dev seed only runs in development mode');
    return;
  }

  const hashedPassword = await bcrypt.hash('devpassword123', 10);

  // Super Admin
  await prisma.user.upsert({
    where: { email: 'superadmin@dev.mira.com' },
    update: {},
    create: {
      email: 'superadmin@dev.mira.com',
      name: 'Super Admin',
      passwordHash: hashedPassword,
      role: 'SUPER_ADMIN',
      is_verified: true,
    },
  });

  // Host
  await prisma.user.upsert({
    where: { email: 'host@dev.mira.com' },
    update: {},
    create: {
      email: 'host@dev.mira.com',
      name: 'Test Host',
      passwordHash: hashedPassword,
      role: 'HOST',
      is_verified: true,
      host_approved: true,
    },
  });

  // Client
  await prisma.user.upsert({
    where: { email: 'client@dev.mira.com' },
    update: {},
    create: {
      email: 'client@dev.mira.com',
      name: 'Test Client',
      passwordHash: hashedPassword,
      role: 'CLIENT',
      is_verified: true,
    },
  });

  console.log('Dev users seeded');
}

seedDevUsers()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
