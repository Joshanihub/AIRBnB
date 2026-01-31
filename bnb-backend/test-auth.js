const axios = require('axios');

async function testAuth() {
  try {
    console.log('Testing admin login...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.com',
      password: 'BnbAdmin2024!'
    });
    console.log('✓ Admin login successful:', response.data);
  } catch (error) {
    console.error('✗ Admin login failed:', error.response?.data || error.message);
  }

  try {
    console.log('Testing client login...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'client@bnb.com',
      password: 'BnbClient2024!'
    });
    console.log('✓ Client login successful:', response.data);
  } catch (error) {
    console.error('✗ Client login failed:', error.response?.data || error.message);
  }
}

testAuth();
