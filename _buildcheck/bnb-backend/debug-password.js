import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function debugPassword() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'client.dev@bnb.app' }
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('=== USER INFO ===');
    console.log('ID:', user.id);
    console.log('Email:', user.email);
    console.log('Name:', user.name);
    console.log('Role:', user.role);
    console.log('Auth Provider:', user.auth_provider);
    console.log('Password Hash:', user.passwordHash ? 'EXISTS' : 'NULL');
    console.log('Is Active:', user.is_active);

    if (user.passwordHash) {
      console.log('\n=== PASSWORD TESTING ===');
      
      // Test with correct password
      const isValid1 = await bcrypt.compare('Client@12345', user.passwordHash);
      console.log('Client@12345:', isValid1 ? '✅ VALID' : '❌ INVALID');
      
      // Test with variations
      const isValid2 = await bcrypt.compare('Client@12345\n', user.passwordHash);
      console.log('Client@12345\\n:', isValid2 ? '✅ VALID' : '❌ INVALID');
      
      const isValid3 = await bcrypt.compare('Client@12345\r', user.passwordHash);
      console.log('Client@12345\\r:', isValid3 ? '✅ VALID' : '❌ INVALID');
      
      // Test hash creation
      const testHash = await bcrypt.hash('Client@12345', 10);
      const isValid4 = await bcrypt.compare('Client@12345', testHash);
      console.log('New hash test:', isValid4 ? '✅ VALID' : '❌ INVALID');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugPassword();
