const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const seedAdmin = async () => {
  try {
    // Check if admin already exists
    const res = await pool.query("SELECT * FROM users WHERE role = 'admin' LIMIT 1");
    
    if (res.rows.length === 0) {
      console.log('Seeding super admin user...');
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
      console.log('Super admin created:');
      console.log('Phone: 254700000000');
      console.log('Email: admin@joshbnb.com');
      console.log('Role: admin');
    } else {
      console.log('Admin user already exists.');
    }
  } catch (err) {
    console.error('Error seeding admin:', err);
  } finally {
    await pool.end();
  }
};

seedAdmin();
