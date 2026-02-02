const axios = require('axios');

async function testEndpoint() {
  try {
    console.log('Testing Google auth endpoint...');
    
    const response = await axios.post('http://localhost:5000/api/v1/auth/google/login', {
      email: 'test@example.com',
      name: 'Test User',
      google_id: 'test_123',
      profile_picture_url: 'https://example.com/avatar.jpg'
    });
    
    console.log('Success:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data);
    console.log('Status:', error.response?.status);
  }
}

testEndpoint();
