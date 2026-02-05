/**
 * Migration Execution Script
 * Executes the auth constraints migration using Node.js
 */

import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function executeMigration(): Promise<void> {
  console.log('🔧 Executing authentication constraints migration...\n');

  try {
    // Read the migration file
    const migrationPath = path.join(process.cwd(), 'migrations', '001_enforce_auth_constraints.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('📄 Migration file loaded successfully');

    // Execute the migration
    await pool.query(migrationSQL);

    console.log('✅ Migration executed successfully!');
    console.log('\n📋 Applied constraints:');
    console.log('   - Unique email constraint');
    console.log('   - Unique phone constraint');
    console.log('   - Unique Google ID constraint');
    console.log('   - Role check constraint');
    console.log('   - Auth provider check constraint');
    console.log('   - NOT NULL constraints on critical fields');
    console.log('   - Performance indexes');
    console.log('   - Updated_at trigger');
    console.log('   - Duplicate/test user cleanup');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run migration
executeMigration()
  .then(() => {
    console.log('\n✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  });
