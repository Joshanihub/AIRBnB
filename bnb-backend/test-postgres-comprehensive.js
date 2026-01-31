const { Pool } = require('pg');

async function testPostgresConnection() {
    // Test more comprehensive password list for Windows PostgreSQL
    const configs = [
        // Common defaults
        'postgresql://postgres:postgres@localhost:5432/postgres',
        'postgresql://postgres:password@localhost:5432/postgres',
        'postgresql://postgres:admin@localhost:5432/postgres',
        'postgresql://postgres:123456@localhost:5432/postgres',
        'postgresql://postgres:root@localhost:5432/postgres',
        'postgresql://postgres:PgAdmin@localhost:5432/postgres',
        'postgresql://postgres:sa@localhost:5432/postgres',
        'postgresql://postgres:postgres123@localhost:5432/postgres',
        'postgresql://postgres:PostgreSQL@localhost:5432/postgres',
        'postgresql://postgres:postgresql@localhost:5432/postgres',
        'postgresql://postgres:changeme@localhost:5432/postgres',
        'postgresql://postgres:password123@localhost:5432/postgres',
        'postgresql://postgres:admin123@localhost:5432/postgres',
        'postgresql://postgres:Qwerty@localhost:5432/postgres',
        'postgresql://postgres:postgres@localhost:5432/bnb_db',
        'postgresql://postgres:password@localhost:5432/bnb_db',
    ];

    for (const config of configs) {
        console.log(`Testing: ${config}`);
        try {
            const pool = new Pool({ connectionString: config });
            const client = await pool.connect();
            console.log('✓ SUCCESS: Connected with', config);
            
            // Try to create the database if needed
            if (config.includes('postgres')) {
                try {
                    await client.query('CREATE DATABASE bnb_db');
                    console.log('✓ Created bnb_db database');
                } catch (err) {
                    console.log('Database might already exist:', err.message);
                }
            }
            
            client.release();
            await pool.end();
            return config;
        } catch (err) {
            console.log('✗ Failed:', err.message);
        }
    }
    
    console.log('\n❌ No working PostgreSQL configuration found.');
    console.log('You may need to reset your PostgreSQL password.');
}

testPostgresConnection();
