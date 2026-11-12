import 'dotenv/config';
import { prisma } from '../src/services/prisma.service.js';

async function resetMigration() {
  // Remove the incomplete 20261110_add_session_model migration record
  const result = await prisma.$executeRaw`
    DELETE FROM _prisma_migrations 
    WHERE migration_name = '20261110_add_session_model'
  `;
  
  console.log(`Removed ${result} migration record(s)`);
  
  // Check remaining migrations
  const remaining = await prisma.$queryRaw<Array<{
    migration_name: string;
    applied_steps_count: number;
  }>>`
    SELECT migration_name, applied_steps_count
    FROM _prisma_migrations
    ORDER BY finished_at
  `;
  
  console.log('\nRemaining migrations:');
  remaining.forEach(m => {
    console.log(`  - ${m.migration_name} (${m.applied_steps_count} steps)`);
  });
  
  await prisma.$disconnect();
}

resetMigration();
