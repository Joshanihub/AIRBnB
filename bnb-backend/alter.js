const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const alterTable = async () => {
  try {
    // Add security_question column if not exists
    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS security_question TEXT,
      ADD COLUMN IF NOT EXISTS security_answer_hash TEXT
    `);
    console.log('Columns added successfully');
  } catch (err) {
    console.error('Error altering table:', err.message);
  } finally {
    await pool.end();
  }
};

alterTable();
