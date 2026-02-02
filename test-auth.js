const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';

async function testAuth() {
  console.log('🧪 Testing Authentication Endpoints...\n');
  
  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const health = await axios.get(`${API_URL.replace('/api/v1', '')}/health`);
    console.log('✅ Health:', health.data);
    
    // Test email login (should fail - user doesn't exist)
    console.log('\n2. Testing email login with non-existent user...');
    try {
      const loginRes = await axios.post(`${API_URL}/auth/login`, {
        email: 'nonexistent@test.com',
        password: 'password123'
      });
      console.log('Unexpected success:', loginRes.data);
    } catch (err) {
      console.log('✅ Expected error:', err.response?.data?.message);
    }
    
    // Test OTP request
    console.log('\n3. Testing OTP request...');
    try {
      const otpRes = await axios.post(`${API_URL}/auth/phone/request-otp`, {
        phone: '+254712345678'
      });
      console.log('✅ OTP Response:', otpRes.data);
    } catch (err) {
      console.log('❌ OTP Error:', err.response?.data?.message || err.message);
    }
    
    // Test Google auth endpoint
    console.log('\n4. Testing Google auth endpoint...');
    try {
      const googleRes = await axios.post(`${API_URL}/auth/google/login`, {
        email: 'test@gmail.com',
        name: 'Test User',
        google_id: '123456789',
        profile_picture_url: 'https://example.com/avatar.jpg'
      });
      console.log('✅ Google Auth Response:', googleRes.data);
    } catch (err) {
      console.log('❌ Google Auth Error:', err.response?.data?.message || err.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAuth();
