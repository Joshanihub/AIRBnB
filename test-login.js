const axios = require('axios');

async function testLogin() {
  try {
    console.log('Testing admin login...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.test',
      password: 'admin123456'
    });

    console.log('Login successful!');
    console.log('Token:', response.data.accessToken.substring(0, 20) + '...');
    console.log('User:', response.data.user);
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message);
  }
}

testLogin();
