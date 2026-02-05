import prisma from './config/db.js';

async function main() {
  console.log('Seeding Add-Ons...');

  // Note: Add-ons are now managed through admin panel
  // This seed file is kept for reference but no longer inserts business data

  console.log('Add-Ons seeding skipped - managed through admin panel.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
