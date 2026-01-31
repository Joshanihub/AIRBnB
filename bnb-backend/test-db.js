const { Pool } = require('pg');

async function testConnection() {
    const configs = [
        'postgresql://postgres:@localhost:5432/bnb_db',
        'postgresql://postgres:postgres@localhost:5432/bnb_db',
        'postgresql://postgres:password@localhost:5432/bnb_db',
        'postgresql://postgres:admin@localhost:5432/bnb_db',
        'postgresql://postgres:123456@localhost:5432/bnb_db'
    ];

    for (const config of configs) {
        console.log(`Testing: ${config}`);
        try {
            const pool = new Pool({ connectionString: config });
            const client = await pool.connect();
            console.log('✓ SUCCESS: Connected with', config);

            // Test a simple query
            const result = await client.query('SELECT 1');
            console.log('✓ Query successful');

            client.release();
            await pool.end();
            return config;
        } catch (err) {
            console.log('✗ Failed:', err.message);
        }
    }

    console.log('\n❌ No working PostgreSQL configuration found for bnb_db.');
    console.log('Please check your PostgreSQL installation and credentials.');
}

testConnection();
