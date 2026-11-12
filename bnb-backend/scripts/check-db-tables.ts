import 'dotenv/config';
import { prisma } from '../src/services/prisma.service.js';

async function checkTables() {
  const result = await prisma.$queryRaw<Array<{ table_name: string }>>`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;
  
  console.log('Tables in database:');
  result.forEach(row => console.log(`  - ${row.table_name}`));
  
  await prisma.$disconnect();
}

checkTables();
