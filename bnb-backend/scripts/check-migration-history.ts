import 'dotenv/config';
import { prisma } from '../src/services/prisma.service.js';

async function checkMigrations() {
  const result = await prisma.$queryRaw<Array<{ 
    migration_name: string; 
    applied_steps_count: number;
    finished_at: Date | null;
  }>>`
    SELECT migration_name, applied_steps_count, finished_at 
    FROM _prisma_migrations 
    ORDER BY finished_at
  `;
  
  console.log('Applied migrations:');
  result.forEach(row => {
    console.log(`  - ${row.migration_name} (${row.applied_steps_count} steps, ${row.finished_at})`);
  });
  
  await prisma.$disconnect();
}

checkMigrations();
