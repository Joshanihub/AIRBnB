const axios = require('axios');

async function simpleTest() {
  try {
    // Test creating a test user
    console.log('Creating test user...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/dev/create-test-user', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Success:', response.data);
    
    // Test login
    console.log('\nTesting login...');
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Login success:', loginRes.data.user.email);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

simpleTest();
