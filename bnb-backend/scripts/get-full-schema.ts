import 'dotenv/config';
import { prisma } from '../src/services/prisma.service.js';

async function getSchema() {
  // Get columns for key tables
  const tables = ['users', 'sessions', 'blocked_users', 'conversations', 'experiences', 'messages'];
  
  for (const tableName of tables) {
    console.log(`\n=== ${tableName} ===`);
    
    const columns = await prisma.$queryRaw<Array<{
      column_name: string;
      data_type: string;
      is_nullable: string;
      column_default: string | null;
    }>>`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = ${tableName}
      ORDER BY ordinal_position
    `;
    
    columns.forEach(col => {
      console.log(`  ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'} ${col.column_default ? `DEFAULT ${col.column_default}` : ''}`);
    });
    
    // Get constraints
    const constraints = await prisma.$queryRaw<Array<{
      constraint_name: string;
      constraint_type: string;
    }>>`
      SELECT constraint_name, constraint_type
      FROM information_schema.table_constraints
      WHERE table_schema = 'public' AND table_name = ${tableName}
    `;
    
    if (constraints.length > 0) {
      console.log(`  Constraints:`);
      constraints.forEach(c => console.log(`    - ${c.constraint_name} (${c.constraint_type})`));
    }
  }
  
  await prisma.$disconnect();
}

getSchema();
