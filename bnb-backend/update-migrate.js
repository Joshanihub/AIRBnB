const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const schemaPath = path.join(__dirname, '..', 'schema-updates.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

pool.query(schema)
  .then(() => {
    console.log('Schema updates executed successfully');
    pool.end();
  })
  .catch(err => {
    console.error('Error executing schema updates:', err);
    pool.end();
  });
