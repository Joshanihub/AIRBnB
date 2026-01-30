const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const seedData = async () => {
  try {
    console.log('--- Initializing Test Data ---');

    // Truncate users table to start fresh
    await pool.query("TRUNCATE TABLE users CASCADE");

    // Master Admin Account
    const adminPasswordHash = await bcrypt.hash('AdminPass123!', 10);
    const adminEmail = 'admin@test.com';
    console.log(`Creating Master Admin: ${adminEmail}`);
    await pool.query(`
      INSERT INTO users (name, email, phone, password_hash, role)
      VALUES ($1, $2, $3, $4, $5)
    `, [
      'Master Admin',
      adminEmail,
      '254700000000',
      adminPasswordHash,
      'admin'
    ]);

    // Master User Account
    const userPasswordHash = await bcrypt.hash('UserPass123!', 10);
    const userEmail = 'user@test.com';
    console.log(`Creating Master User: ${userEmail}`);
    await pool.query(`
      INSERT INTO users (name, email, phone, password_hash, role)
      VALUES ($1, $2, $3, $4, $5)
    `, [
      'Master User',
      userEmail,
      '254711111111',
      userPasswordHash,
      'client'
    ]);

    console.log('\n--- TEST LOGIN CREDENTIALS ---');
    console.log('Admin Email: admin@test.com');
    console.log('Admin Phone: 254700000000');
    console.log('Admin Password: AdminPass123!');
    console.log('--------------------------------');
    console.log('User Email: user@test.com');
    console.log('User Phone: 254711111111');
    console.log('User Password: UserPass123!');
    console.log('--------------------------------');

    // Seed experiences
    console.log('Seeding experiences...');
    const experiences = [
      {
        name: 'Safari Adventure',
        description: 'Experience the wild in Kenya',
        category: 'safari',
        price: 5000,
        duration: '3 days',
        address: 'Maasai Mara, Kenya',
        latitude: -1.4061,
        longitude: 35.0062,
        images: ['https://images.unsplash.com/photo-1516426122078-c23e76319801']
      },
      {
        name: 'Beach Relaxation',
        description: 'Relax on the beautiful coast',
        category: 'activity',
        price: 2000,
        duration: '1 day',
        address: 'Mombasa Beach, Kenya',
        latitude: -4.0435,
        longitude: 39.6682,
        images: ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4']
      }
    ];

    for (const exp of experiences) {
      const expResult = await pool.query(`
        INSERT INTO experiences (name, description, category, price, duration, address, latitude, longitude)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
      `, [exp.name, exp.description, exp.category, exp.price, exp.duration, exp.address, exp.latitude, exp.longitude]);

      const expId = expResult.rows[0].id;
      for (const img of exp.images) {
        await pool.query(`INSERT INTO experience_images (experience_id, image_url) VALUES ($1, $2)`, [expId, img]);
      }
    }

    console.log('Experiences seeded.');
    
  } catch (err) {
    console.error('Error during seeding:', err.message);
  } finally {
    await pool.end();
  }
};

seedData();
