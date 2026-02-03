const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create a test user
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      name: 'Test Host',
      email: 'test@example.com',
      role: 'admin',
      is_verified: true,
      trust_score: 4.9,
      is_superhost: true
    }
  });

  console.log('Created user:', user);

  // Note: Rooms are now created by hosts through the application
  // This seed file keeps the test user but no longer inserts sample rooms

  console.log('Room seeding skipped - rooms managed by hosts through application.');
  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
