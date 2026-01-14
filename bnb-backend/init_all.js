const { Client, Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Extract connection details but point to the 'postgres' database first to create bnb_db
const connectionString = process.env.DATABASE_URL;
const baseConnectionString = connectionString.replace('/bnb_db', '/postgres');

async function setup() {
  console.log('--- Starting Database Setup ---');

  // 1. Create the database
  const client = new Client({ connectionString: baseConnectionString });
  try {
    await client.connect();
    console.log('Connected to postgres default database.');
    
    // Check if bnb_db exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'bnb_db'");
    if (res.rows.length === 0) {
      console.log('Creating database bnb_db...');
      // CREATE DATABASE cannot be run inside a transaction or via parameterized query usually
      await client.query('CREATE DATABASE bnb_db');
      console.log('Database bnb_db created.');
    } else {
      console.log('Database bnb_db already exists.');
    }
  } catch (err) {
    console.error('Error during database creation:', err.message);
  } finally {
    await client.end();
  }

  // 2. Run Migration (Schema)
  console.log('\n--- Running Migrations ---');
  const pool = new Pool({ connectionString });
  try {
    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schema);
    console.log('Schema executed successfully.');
  } catch (err) {
    console.error('Error executing schema:', err.message);
  }

  // 3. Run Seeding
  console.log('\n--- Seeding Super Admin ---');
  try {
    const res = await pool.query("SELECT * FROM users WHERE role = 'admin' LIMIT 1");
    if (res.rows.length === 0) {
      await pool.query(`
        INSERT INTO users (name, email, phone, role, business_name)
        VALUES ($1, $2, $3, $4, $5)
      `, [
        'Super Admin', 
        'admin@joshbnb.com', 
        '254700000000', 
        'admin', 
        'Josh Coastal Retreats'
      ]);
      console.log('Super admin created successfully!');
    } else {
      console.log('Admin user already exists.');
    }
  } catch (err) {
    console.error('Error seeding admin:', err.message);
  } finally {
    await pool.end();
  }

  console.log('\n--- Setup Complete ---');
}

setup();
