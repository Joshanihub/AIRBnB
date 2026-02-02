const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';

async function setupTestUsers() {
  console.log('❌ This script has been disabled for security reasons.');
  console.log('❌ Hardcoded credentials have been removed from the codebase.');
  console.log('❌ Please use the registration endpoint to create users instead.');
  
  try {
    console.log('\n📝 To create test users, use the registration endpoint:');
    console.log('POST /api/v1/auth/register');
    console.log('With body: { name, email, phone, password, role? }');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.response?.data || error.message);
  }
}

setupTestUsers();
