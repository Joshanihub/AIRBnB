const pool = require("./src/config/db");

const alterTable = async () => {
  try {
    // 1. Core Column Updates
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(5) DEFAULT 'en'`);
    await pool.query(`ALTER TABLE rooms ADD COLUMN IF NOT EXISTS description TEXT, ADD COLUMN IF NOT EXISTS images TEXT[]`);

    // 2. Create OTPs Table (Missing)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS otps (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(20) NOT NULL,
        otp_hash TEXT NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Create Experiences Tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS experiences (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        category VARCHAR(50) NOT NULL,
        price INTEGER NOT NULL,
        duration VARCHAR(50),
        address TEXT,
        latitude DECIMAL(9,6),
        longitude DECIMAL(9,6),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS experience_images (
        id SERIAL PRIMARY KEY,
        experience_id INTEGER REFERENCES experiences(id) ON DELETE CASCADE,
        image_url TEXT NOT NULL,
        is_primary BOOLEAN DEFAULT FALSE
      )
    `);

    console.log("Production Schema Synchronization Complete.");
    process.exit(0);
  } catch (err) {
    console.error("Critical Schema Sync Error:", err);
    process.exit(1);
  }
};

alterTable();
