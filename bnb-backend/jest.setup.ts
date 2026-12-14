import { config } from 'dotenv';
import { resolve } from 'path';
import { assertTestDatabaseUrl } from './src/utils/test-database-guard.js';

// CRITICAL: Set NODE_ENV=test FIRST, then load .env.test with override
// Override is essential to replace inherited shell environment variables
process.env.NODE_ENV = 'test';

// Now explicitly load .env.test with override
const envTestPath = resolve(process.cwd(), '.env.test');
const result = config({ path: envTestPath, override: true });

if (result.error) {
  console.error('❌ CRITICAL ERROR: Failed to load .env.test');
  console.error('Path attempted:', envTestPath);
  console.error('Error:', result.error.message);
  console.error('Tests MUST have a valid .env.test file');
  process.exit(1);
}

process.env.NODE_ENV = 'test';
try {
  assertTestDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV, process.env.DIRECT_URL);
} catch (error) {
  console.error(
    'Tests are blocked by the database safety guard:',
    error instanceof Error ? error.message : 'Invalid test database configuration.',
  );
  process.exit(1);
}

console.log('✓ Test environment loaded; local test database allowlist verified');

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET not loaded from .env, using test fallback');
  process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
}

if (!process.env.REFRESH_SECRET) {
  console.warn('REFRESH_SECRET not loaded from .env, using test fallback');
  process.env.REFRESH_SECRET = 'test-refresh-secret-key-for-testing-only';
}

// Global test timeout - increased for slow Neon connections and cold starts
jest.setTimeout(60000); // 60 seconds

// Global teardown to close database connections
afterAll(async () => {
  // Dynamically import and disconnect Prisma to avoid initialization during setup
  try {
    const { default: PrismaService } = await import('./src/services/prisma.service.js');
    await PrismaService.disconnect();
  } catch (error) {
    console.warn('Could not disconnect Prisma in teardown:', error);
  }
});
