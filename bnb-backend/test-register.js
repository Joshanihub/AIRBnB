const axios = require('axios');

async function testRegister() {
  try {
    console.log('Testing register...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/register', {
      name: 'Test User',
      email: 'test@example.com',
      phone: '254700000001',
      password: 'password123',
      role: 'client'
    });
    console.log('✓ Register successful:', response.data);
  } catch (error) {
    console.error('✗ Register failed:', error.response?.data || error.message);
  }
}

testRegister();
