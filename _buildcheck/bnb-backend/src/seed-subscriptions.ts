import prisma from './config/db.js';

async function main() {
  console.log('Seeding Subscription Plans and Features...');

  // Note: Subscription plans and features are now managed through admin panel
  // This seed file is kept for reference but no longer inserts business data

  console.log('Subscription plans and features seeding skipped - managed through admin panel.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
