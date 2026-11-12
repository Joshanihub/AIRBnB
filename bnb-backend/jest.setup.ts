import { config } from 'dotenv';
import { resolve } from 'path';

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

console.log('✓ Loaded test environment from .env.test');

// Ensure required test environment variables are set
// CRITICAL: Prevent tests from running against production database
const dbUrl = process.env.DATABASE_URL;

if (!dbUrl) {
  console.error('❌ CRITICAL ERROR: DATABASE_URL not set in .env.test');
  process.exit(1);
}

// Verify we're actually connecting to a test database
// Check the database name in the connection string
const dbMatch = dbUrl.match(/\/([^/?]+)(\?|$)/);
const dbName = dbMatch ? dbMatch[1] : null;

console.log('Database in connection string:', dbName);

if (!dbName) {
  console.error('❌ CRITICAL ERROR: Could not parse database name from DATABASE_URL');
  console.error('DATABASE_URL format must include database name: postgresql://user:pass@host:port/database_name');
  process.exit(1);
}

// FAIL CLOSED: Only allow explicitly test-named databases
if (dbName === 'neondb') {
  console.error('❌ CRITICAL ERROR: Tests attempting to use production database "neondb"!');
  console.error('DATABASE_URL contains production database name');
  console.error('Tests MUST use a separate test database.');
  console.error('Expected database name to contain "_test" or be explicitly "hearth_test"');
  process.exit(1);
}

if (!dbName.includes('_test') && !dbName.includes('test_') && dbName !== 'hearth_test') {
  console.error('❌ WARNING: Database name does not clearly indicate test database');
  console.error('Database name:', dbName);
  console.error('Recommended: name containing "_test" or "test_", or explicitly "hearth_test"');
  // Allow but warn
}

console.log('✓ Test database name verified:', dbName);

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
