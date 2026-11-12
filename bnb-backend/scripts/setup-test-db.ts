#!/usr/bin/env tsx
/**
 * Setup local PostgreSQL test database
 * Creates hearth_test database and applies migrations
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import pg from 'pg';

const execAsync = promisify(exec);
const { Client } = pg;

const TEST_DB_NAME = 'hearth_test';

// Try common PostgreSQL passwords and ports
const COMMON_PASSWORDS = ['postgres', '', 'password', 'admin', 'root'];
const PORTS = [5433, 5432];

async function findWorkingConnection(): Promise<{ url: string; port: number; password: string }> {
  for (const port of PORTS) {
    for (const password of COMMON_PASSWORDS) {
      const adminUrl = `postgresql://postgres:${password}@localhost:${port}/postgres`;
      const client = new Client({ connectionString: adminUrl });

      try {
        await client.connect();
        await client.end();
        console.log(`✓ Connected to PostgreSQL on port ${port} (password: ${password || '(empty)'})`);
        return { url: adminUrl, port, password };
      } catch (error) {
        // Try next combination
      }
    }
  }

  throw new Error('Could not connect to PostgreSQL with common passwords on ports 5432 or 5433');
}

async function setupTestDatabase() {
  console.log('🔧 Setting up local PostgreSQL test database...\n');

  // Step 1: Find working connection
  let connection: { url: string; port: number; password: string };
  try {
    connection = await findWorkingConnection();
  } catch (error) {
    console.error('❌ Failed to connect to PostgreSQL');
    console.error('\nMake sure PostgreSQL is running on localhost:5432 or 5433');
    console.error('Tried passwords: postgres, (empty), password, admin, root');
    process.exit(1);
  }

  const { url: adminUrl, port, password } = connection;
  const testDbUrl = `postgresql://postgres:${password}@localhost:${port}/${TEST_DB_NAME}`;

  const adminClient = new Client({ connectionString: adminUrl });

  try {
    await adminClient.connect();

    // Step 2: Drop existing test database if it exists
    try {
      await adminClient.query(`DROP DATABASE IF EXISTS ${TEST_DB_NAME}`);
      console.log(`✓ Dropped existing ${TEST_DB_NAME} database (if it existed)`);
    } catch (error: any) {
      console.log(`Note: Could not drop database (may not exist): ${error.message}`);
    }

    // Step 3: Create fresh test database
    await adminClient.query(`CREATE DATABASE ${TEST_DB_NAME}`);
    console.log(`✓ Created ${TEST_DB_NAME} database`);

  } catch (error: any) {
    console.error('❌ Failed to setup database:', error.message);
    process.exit(1);
  } finally {
    await adminClient.end();
  }

  // Step 4: Apply migrations
  console.log('\n📦 Applying Prisma migrations...');
  try {
    const { stdout, stderr } = await execAsync('npx prisma migrate deploy', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: testDbUrl }
    });

    if (stdout) console.log(stdout);
    if (stderr && !stderr.includes('warning')) console.error(stderr);

    console.log('✓ Migrations applied successfully');
  } catch (error: any) {
    console.error('❌ Failed to apply migrations:', error.message);
    process.exit(1);
  }

  // Step 5: Verify schema
  console.log('\n🔍 Verifying schema...');
  const testClient = new Client({ connectionString: testDbUrl });

  try {
    await testClient.connect();

    const result = await testClient.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log(`✓ Found ${result.rows.length} tables:`);
    result.rows.slice(0, 10).forEach((row: any) => {
      console.log(`  - ${row.table_name}`);
    });

    if (result.rows.length > 10) {
      console.log(`  ... and ${result.rows.length - 10} more`);
    }

    // Verify current database
    const dbCheck = await testClient.query('SELECT current_database()');
    console.log(`\n✓ Currently connected to: ${dbCheck.rows[0].current_database}`);

  } catch (error: any) {
    console.error('❌ Failed to verify schema:', error.message);
    process.exit(1);
  } finally {
    await testClient.end();
  }

  console.log('\n✅ Test database setup complete!');
  console.log('\nYou can now run tests with: npm test');
}

setupTestDatabase().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
