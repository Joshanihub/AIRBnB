// This file has been disabled for security - hardcoded credentials removed
// Please use proper user registration instead

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('❌ This script has been disabled for security reasons.');
  console.log('❌ Please use the registration endpoint to create users instead.');
  console.log('❌ Hardcoded credentials have been removed from the codebase.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
