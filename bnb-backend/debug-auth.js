const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');

async function debugAuth() {
  try {
    console.log('--- Debug Authentication ---');
    
    const db = new Database('./dev.db');
    
    // Check if users exist
    const users = db.prepare('SELECT * FROM users').all();
    console.log('Users in database:', users.length);
    
    users.forEach(user => {
      console.log(`User: ${user.email}, Role: ${user.role}, Has password: ${!!user.password_hash}`);
    });
    
    // Test admin login
    const adminEmail = 'admin@bnb.com';
    const adminPassword = 'BnbAdmin2024!';
    
    const admin = db.prepare('SELECT * FROM users WHERE email = ?').get(adminEmail);
    console.log('\nAdmin lookup result:', admin ? 'Found' : 'Not found');
    
    if (admin) {
      console.log('Stored hash length:', admin.password_hash.length);
      const passwordMatch = await bcrypt.compare(adminPassword, admin.password_hash);
      console.log('Password match:', passwordMatch);
    }
    
    // Test client login
    const clientEmail = 'client@bnb.com';
    const clientPassword = 'BnbClient2024!';
    
    const client = db.prepare('SELECT * FROM users WHERE email = ?').get(clientEmail);
    console.log('\nClient lookup result:', client ? 'Found' : 'Not found');
    
    if (client) {
      console.log('Stored hash length:', client.password_hash.length);
      const passwordMatch = await bcrypt.compare(clientPassword, client.password_hash);
      console.log('Password match:', passwordMatch);
    }
    
    db.close();
  } catch (error) {
    console.error('Debug error:', error);
  }
}

debugAuth();
