const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSpecifiedUsers() {
  try {
    console.log('❌ This script has been disabled for security reasons.');
    console.log('❌ Hardcoded credentials have been removed from the codebase.');
    console.log('❌ Please use the registration endpoint to create users instead.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createSpecifiedUsers();
