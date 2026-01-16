const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const seedData = async () => {
  try {
    console.log('--- Initializing Recovery Test Data ---');

    // Truncate users table to start fresh
    await pool.query("TRUNCATE TABLE users CASCADE");

    const passwordHash = await bcrypt.hash('password123', 10);
    const securityAnswerHash = await bcrypt.hash('nairobi', 10);

    // 1. Super Admin with Recovery Data
    const adminEmail = 'admin@joshbnb.com';
    console.log(`Creating Recovery-Ready Admin: ${adminEmail}`);
    await pool.query(`
      INSERT INTO users (name, email, phone, password_hash, role, business_name, security_question, security_answer_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      'Super Admin', 
      adminEmail, 
      '254700000000', 
      passwordHash, 
      'admin', 
      'Josh Coastal Retreats',
      'What city were you born in?',
      securityAnswerHash
    ]);

    // 2. Test Guest with Recovery Data
    const guestEmail = 'guest@example.com';
    await pool.query("DELETE FROM users WHERE email = $1", [guestEmail]); // Fresh seed
    console.log(`Creating Recovery-Ready Guest: ${guestEmail}`);
    await pool.query(`
      INSERT INTO users (name, email, phone, password_hash, role, security_question, security_answer_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
      'Alex Guest', 
      guestEmail, 
      '254711222333', 
      passwordHash, 
      'client',
      'What city were you born in?',
      securityAnswerHash
    ]);

    console.log('\n--- RECOVERY TEST CREDENTIALS ---');
    console.log('Email:  admin@joshbnb.com');
    console.log('Q:      What city were you born in?');
    console.log('A:      nairobi');
    console.log('--------------------------------');
    console.log('Email:  guest@example.com');
    console.log('Q:      What city were you born in?');
    console.log('A:      nairobi');
    console.log('--------------------------------');
    
  } catch (err) {
    console.error('Error during seeding:', err.message);
  } finally {
    await pool.end();
  }
};

seedData();
