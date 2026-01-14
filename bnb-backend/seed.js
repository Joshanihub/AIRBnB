const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const seedData = async () => {
  try {
    console.log('--- Initializing Data Seed ---');
    const passwordHash = await bcrypt.hash('password123', 10);

    // 1. Seed Super Admin (Manager)
    const adminRes = await pool.query("SELECT * FROM users WHERE email = 'admin@joshbnb.com' LIMIT 1");
    if (adminRes.rows.length === 0) {
      console.log('Creating Super Admin: admin@joshbnb.com');
      await pool.query(`
        INSERT INTO users (name, email, phone, password_hash, role, business_name, business_phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, ['Super Admin', 'admin@joshbnb.com', '254700000000', passwordHash, 'admin', 'Josh Coastal Retreats', '254700000000']);
    }

    // 2. Seed Test Guest (Client)
    const guestRes = await pool.query("SELECT * FROM users WHERE email = 'guest@example.com' LIMIT 1");
    if (guestRes.rows.length === 0) {
      console.log('Creating Test Guest: guest@example.com');
      await pool.query(`
        INSERT INTO users (name, email, phone, password_hash, role)
        VALUES ($1, $2, $3, $4, $5)
      `, ['Alex Guest', 'guest@example.com', '254711222333', passwordHash, 'client']);
    }

    // 3. Seed some basic amenities
    const amenities = ['WiFi', 'Gym', 'AC', 'Bar', 'BBQ', 'Pool', 'Parking'];
    for (const name of amenities) {
      await pool.query("INSERT INTO services (name) VALUES ($1) ON CONFLICT (name) DO NOTHING", [name]);
    }

    console.log('\n--- Credentials for Testing ---');
    console.log('ADMIN:  Phone: 254700000000 | Email: admin@joshbnb.com | Password: password123');
    console.log('GUEST:  Phone: 254711222333 | Email: guest@example.com | Password: password123');
    console.log('OTP:    Use 123456 for both');
    console.log('------------------------------');
  } catch (err) {
    console.error('Error during seeding:', err.message);
  } finally {
    await pool.end();
  }
};

seedData();
