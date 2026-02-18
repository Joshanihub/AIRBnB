/**
 * Password Reset Script
 * Safely resets a user's password using the app's bcrypt hashing.
 * Also invalidates all existing refresh tokens for the user.
 *
 * Usage:
 *   NODE_ENV=development npx tsx scripts/reset-password.ts --email user@example.com --password NewPass@123
 *   npm run reset-password -- --email user@example.com --password NewPass@123
 *
 * WARNING: Do NOT commit actual passwords to version control.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

function parseArgs(): { email: string; password: string } {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : null;
  };

  const email = get('--email');
  const password = get('--password');

  if (!email || !password) {
    console.error('\nUsage: npx tsx scripts/reset-password.ts --email <email> --password <password>\n');
    process.exit(1);
  }

  return { email, password };
}

function validatePassword(password: string): void {
  const errors: string[] = [];
  if (password.length < 8) errors.push('At least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('At least one uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('At least one lowercase letter');
  if (!/\d/.test(password)) errors.push('At least one digit');
  if (!/[@$!%*?&]/.test(password)) errors.push('At least one special character (@$!%*?&)');

  if (errors.length > 0) {
    console.error('\n❌ Password does not meet requirements:');
    errors.forEach(e => console.error(`   - ${e}`));
    process.exit(1);
  }
}

async function main() {
  const { email, password } = parseArgs();

  console.log(`\n🔐 Password Reset Script`);
  console.log(`   Email: ${email}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'not set'}\n`);

  validatePassword(password);

  // Find user
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`❌ No user found with email: ${email}`);
    process.exit(1);
  }

  console.log(`✅ User found: id=${user.id}, name=${user.name}, role=${user.role}`);

  // Hash new password
  const passwordHash = await bcrypt.hash(password, 12);

  // Update password
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, updatedAt: new Date() },
  });

  // Invalidate all refresh tokens (force re-login)
  const deletedTokens = await prisma.refreshToken.deleteMany({
    where: { user_id: user.id },
  });

  console.log(`✅ Password updated for ${email}`);
  console.log(`✅ ${deletedTokens.count} refresh token(s) invalidated (user forced to re-login)`);

  // Log the action if not in test
  if (process.env.NODE_ENV !== 'test') {
    console.log('\n📝 Note: This action was not recorded in audit_logs because it ran outside the app.');
    console.log('   Recommendation: Use the Admin UI or Admin API to reset passwords in production.');
  }

  console.log('\n✅ Done.\n');
}

main()
  .catch(e => {
    console.error('❌ Reset failed:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
