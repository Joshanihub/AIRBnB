/**
 * Authentication Data Cleanup Script
 * THE NUKE BUTTON - Removes ALL test/duplicate users
 * 
 * WARNING: This is destructive and irreversible
 * Only run when you need a complete auth reset
 */

import { Pool } from 'pg';
import dotenv from 'dotenv';
import readline from 'readline';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function confirmAction(message: string): Promise<boolean> {
  const answer = await question(`${message} (type 'YES' to confirm): `);
  return answer.trim() === 'YES';
}

async function backupUsers(): Promise<void> {
  console.log('📦 Creating backup of users table...');

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupTableName = `users_backup_${timestamp}`;

  try {
    await pool.query(`CREATE TABLE ${backupTableName} AS SELECT * FROM users`);
    console.log(`✅ Backup created: ${backupTableName}`);
  } catch (error) {
    console.error('❌ Backup failed:', error);
    throw error;
  }
}

async function getStats(): Promise<any> {
  const result = await pool.query(`
    SELECT 
      COUNT(*) as total_users,
      COUNT(CASE WHEN role = 'CLIENT' THEN 1 END) as clients,
      COUNT(CASE WHEN role = 'HOST' THEN 1 END) as hosts,
      COUNT(CASE WHEN role = 'SUPER_ADMIN' THEN 1 END) as admins,
      COUNT(CASE WHEN email LIKE '%test%' THEN 1 END) as test_users,
      COUNT(DISTINCT email) as unique_emails,
      COUNT(DISTINCT phone) as unique_phones
    FROM users
  `);

  return result.rows[0];
}

async function deleteDuplicateUsers(): Promise<number> {
  console.log('🗑️  Deleting duplicate users (same email/phone)...');

  const result = await pool.query(`
    DELETE FROM users a
    USING users b
    WHERE a.id > b.id
    AND (
      (a.email = b.email AND a.email IS NOT NULL) OR
      (a.phone = b.phone AND a.phone IS NOT NULL)
    )
    RETURNING a.id
  `);

  return result.rowCount || 0;
}

async function deleteTestUsers(): Promise<number> {
  console.log('🗑️  Deleting obvious test users...');

  const result = await pool.query(`
    DELETE FROM users 
    WHERE 
      email LIKE '%test%' OR
      email LIKE '%demo%' OR
      email LIKE '%example%' OR
      email LIKE '%temp%' OR
      phone LIKE '%0000%' OR
      phone LIKE '%1111%' OR
      phone LIKE '%9999%' OR
      phone LIKE '%1234%'
    RETURNING id
  `);

  return result.rowCount || 0;
}

async function deleteAllUsersExceptDev(): Promise<number> {
  console.log('🗑️  Deleting ALL users except development credentials...');

  const devEmails = [
    'client.dev@bnb.app',
    'host.dev@bnb.app',
    'admin@bnb.app'
  ];

  const devPhones = [
    '+254711000001',
    '+254722000002'
  ];

  const result = await pool.query(`
    DELETE FROM users 
    WHERE email NOT IN ($1, $2, $3)
    AND (phone IS NULL OR phone NOT IN ($4, $5))
    RETURNING id
  `, [...devEmails, ...devPhones]);

  return result.rowCount || 0;
}

async function deleteAllUsers(): Promise<number> {
  console.log('🗑️  Deleting ALL users (including dev credentials)...');

  const result = await pool.query('DELETE FROM users RETURNING id');

  return result.rowCount || 0;
}

async function cleanupSessions(): Promise<number> {
  console.log('🗑️  Cleaning up orphaned sessions...');

  try {
    const result = await pool.query(`
      DELETE FROM sessions 
      WHERE user_id NOT IN (SELECT id FROM users)
      RETURNING id
    `);

    return result.rowCount || 0;
  } catch (error: any) {
    // Sessions table might not exist
    if (error.code === '42P01') {
      console.log('ℹ️  Sessions table does not exist, skipping...');
      return 0;
    }
    throw error;
  }
}

async function main(): Promise<void> {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║   🔥 AUTHENTICATION DATA CLEANUP SCRIPT 🔥        ║');
  console.log('╚════════════════════════════════════════════════════╝\n');

  // Environment check
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ CANNOT run cleanup in production environment!');
    console.error('   Set NODE_ENV to development or staging');
    process.exit(1);
  }

  try {
    // Show current stats
    console.log('📊 Current Database Statistics:\n');
    const beforeStats = await getStats();
    console.log(`   Total Users: ${beforeStats.total_users}`);
    console.log(`   Clients: ${beforeStats.clients}`);
    console.log(`   Hosts: ${beforeStats.hosts}`);
    console.log(`   Admins: ${beforeStats.admins}`);
    console.log(`   Test Users: ${beforeStats.test_users}`);
    console.log(`   Unique Emails: ${beforeStats.unique_emails}`);
    console.log(`   Unique Phones: ${beforeStats.unique_phones}\n`);

    // Show options
    console.log('🎯 Cleanup Options:\n');
    console.log('   1. Delete duplicate users only');
    console.log('   2. Delete test users only');
    console.log('   3. Delete all except dev credentials (RECOMMENDED)');
    console.log('   4. Delete EVERYTHING (nuclear option)');
    console.log('   5. Cancel\n');

    const choice = await question('Select option (1-5): ');

    let deleted = 0;
    let sessionsCleaned = 0;

    switch (choice.trim()) {
      case '1':
        if (await confirmAction('⚠️  Delete duplicate users?')) {
          await backupUsers();
          deleted = await deleteDuplicateUsers();
          sessionsCleaned = await cleanupSessions();
        }
        break;

      case '2':
        if (await confirmAction('⚠️  Delete test users?')) {
          await backupUsers();
          deleted = await deleteTestUsers();
          sessionsCleaned = await cleanupSessions();
        }
        break;

      case '3':
        if (await confirmAction('⚠️  Delete all users except dev credentials?')) {
          await backupUsers();
          deleted = await deleteAllUsersExceptDev();
          sessionsCleaned = await cleanupSessions();
        }
        break;

      case '4':
        console.log('\n⚠️  ⚠️  ⚠️  NUCLEAR OPTION ⚠️  ⚠️  ⚠️');
        console.log('This will delete EVERY user including dev credentials!');
        if (await confirmAction('Type YES if you really want to do this')) {
          await backupUsers();
          deleted = await deleteAllUsers();
          sessionsCleaned = await cleanupSessions();
        }
        break;

      case '5':
        console.log('❌ Cleanup cancelled');
        process.exit(0);
        break;

      default:
        console.log('❌ Invalid option');
        process.exit(1);
    }

    // Show results
    console.log('\n✅ Cleanup completed!\n');
    console.log(`   Users deleted: ${deleted}`);
    console.log(`   Sessions cleaned: ${sessionsCleaned}\n`);

    // Show updated stats
    const afterStats = await getStats();
    console.log('📊 Updated Database Statistics:\n');
    console.log(`   Total Users: ${afterStats.total_users}`);
    console.log(`   Clients: ${afterStats.clients}`);
    console.log(`   Hosts: ${afterStats.hosts}`);
    console.log(`   Admins: ${afterStats.admins}`);
    console.log(`   Test Users: ${afterStats.test_users}\n`);

    console.log('💡 Next steps:');
    console.log('   1. Run seed script: npm run seed:dev-users');
    console.log('   2. Test login flows for each role');
    console.log('   3. Verify role-based routing\n');

  } catch (error) {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
    rl.close();
  }
}

// Run cleanup
main()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
