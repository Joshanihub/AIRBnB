const { Pool } = require('pg');

async function testPostgresConnection() {
    // Test common Windows PostgreSQL setups
    const configs = [
        'postgresql://postgres:@localhost:5432/postgres',
        'postgresql://postgres:postgres@localhost:5432/postgres',
        'postgresql://postgres:password@localhost:5432/postgres',
        'postgresql://postgres:admin@localhost:5432/postgres',
        'postgresql://postgres:123456@localhost:5432/postgres',
        'postgresql://postgres:root@localhost:5432/postgres',
        // Try different users
        'postgresql://admin:@localhost:5432/postgres',
        'postgresql://admin:admin@localhost:5432/postgres',
        'postgresql://user:@localhost:5432/postgres',
        'postgresql://myuser:@localhost:5432/postgres',
        // Try without password (trust authentication)
        'postgresql://localhost:5432/postgres',
        'postgresql://postgres@localhost:5432/postgres'
    ];

    for (const config of configs) {
        console.log(`Testing: ${config}`);
        try {
            const pool = new Pool({ connectionString: config });
            const client = await pool.connect();
            console.log('✓ SUCCESS: Connected with', config);
            
            // Try to create the database
            try {
                await client.query('CREATE DATABASE bnb_db');
                console.log('✓ Created bnb_db database');
            } catch (err) {
                console.log('Database might already exist:', err.message);
            }
            
            client.release();
            await pool.end();
            return config;
        } catch (err) {
            console.log('✗ Failed:', err.message);
        }
    }
    
    console.log('\n❌ No working PostgreSQL configuration found.');
    console.log('Please check your PostgreSQL installation and credentials.');
}

testPostgresConnection();
