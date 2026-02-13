import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const MASTER_USERS = [
  { email: 'superadmin@bnb2024.com', password: 'Admin123!', role: 'SUPER_ADMIN' },
  { email: 'host@bnb2024.com', password: 'Host123!', role: 'HOST' },
  { email: 'guest@bnb2024.com', password: 'Guest123!', role: 'CLIENT' },
  { email: 'admin@mira.com', password: 'Admin123!', role: 'SUPER_ADMIN' },
  { email: 'user@bnb.com', password: 'User123!', role: 'CLIENT' },
  { email: 'client@bnb.com', password: 'Client123!', role: 'CLIENT' }
];

async function seedMasterUsers() {
  console.log('🌱 Seeding master users...');

  for (const user of MASTER_USERS) {
    try {
      const passwordHash = await bcrypt.hash(user.password, 10);

      await prisma.user.upsert({
        where: { email: user.email },
        update: {
          passwordHash,
          role: user.role,
          is_active: true
        },
        create: {
          email: user.email,
          name: user.email.split('@')[0],
          passwordHash,
          role: user.role,
          auth_provider: 'EMAIL',
          is_active: true
        }
      });

      console.log(`✅ Created/Updated: ${user.email} (${user.role})`);
    } catch (error) {
      console.error(`❌ Error seeding ${user.email}:`, error);
    }
  }

  console.log('✅ Master users seeded!');
}

seedMasterUsers()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
