const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Use SQLite for now to avoid PostgreSQL connection issues
const Database = require('better-sqlite3');
const db = new Database('./dev.db');

const seedData = async () => {
  try {
    console.log('--- Initializing Verified Test Data with SQLite ---');

    // Create tables manually to match Prisma schema
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        phone TEXT UNIQUE,
        password_hash TEXT,
        google_id TEXT UNIQUE,
        profile_picture_url TEXT,
        role TEXT DEFAULT 'client',
        business_name TEXT,
        business_phone TEXT,
        bank_account_number TEXT,
        payout_preference TEXT DEFAULT 'mpesa',
        preferred_language TEXT DEFAULT 'en',
        security_question TEXT,
        security_answer_hash TEXT,
        two_factor_enabled INTEGER DEFAULT 0,
        test_session_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token TEXT UNIQUE,
        user_id INTEGER,
        device_info TEXT,
        expires_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS otp (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        identifier TEXT,
        type TEXT,
        otp TEXT,
        expires_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(identifier, type)
      );
    `);

    // Clear existing users
    db.exec("DELETE FROM users");

    // 1. MASTER ADMIN
    const adminPasswordHash = await bcrypt.hash('BnbAdmin2024!', 10);
    const adminEmail = 'admin@bnb.com';
    console.log(`Creating Admin: ${adminEmail}`);
    
    const adminResult = db.prepare(`
      INSERT INTO users (name, email, phone, password_hash, role, business_name)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'System Administrator',
      adminEmail,
      '254700000000',
      adminPasswordHash,
      'admin',
      'AIRBnB Management'
    );

    // 2. MASTER CLIENT
    const clientPasswordHash = await bcrypt.hash('BnbClient2024!', 10);
    const clientEmail = 'client@bnb.com';
    console.log(`Creating Client: ${clientEmail}`);
    
    db.prepare(`
      INSERT INTO users (name, email, phone, password_hash, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      'John Guest',
      clientEmail,
      '254711111111',
      clientPasswordHash,
      'client'
    );

    console.log('\n--- VERIFIED LOGIN CREDENTIALS ---');
    console.log('ADMIN ACCESS:');
    console.log('  Email: admin@bnb.com');
    console.log('  Password: BnbAdmin2024!');
    console.log('--------------------------------');
    console.log('CLIENT ACCESS:');
    console.log('  Email: client@bnb.com');
    console.log('  Password: BnbClient2024!');
    console.log('--------------------------------');
    console.log('NOTE: Use 254711111111 for Phone Login testing.');
    
  } catch (err) {
    console.error('Error during seeding:', err.message);
  } finally {
    db.close();
  }
};

seedData();
