const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';

async function testAuthFixed() {
  console.log('🧪 Testing Fixed Authentication...\n');
  
  try {
    // 1. Create test user with signup
    console.log('1. Creating test user...');
    try {
      const signupRes = await axios.post(`${API_URL}/auth/signup`, {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        phone: '+254712345678'
      });
      console.log('✅ User created:', signupRes.data.user.email);
    } catch (err) {
      if (err.response?.data?.message?.includes('already exists')) {
        console.log('✅ User already exists');
      } else {
        throw err;
      }
    }
    
    // 2. Test email login
    console.log('\n2. Testing email login...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Email login success:', loginRes.data.user.email);
    
    // 3. Test OTP request
    console.log('\n3. Testing OTP request...');
    const otpRes = await axios.post(`${API_URL}/auth/phone/request-otp`, {
      phone: '+254712345678'
    });
    console.log('✅ OTP Response:', otpRes.data.message);
    if (otpRes.data.devOtp) {
      console.log(`🔢 Development OTP: ${otpRes.data.devOtp}`);
    }
    
    // 4. Test Google auth (development mode)
    console.log('\n4. Testing Google auth...');
    const googleRes = await axios.post(`${API_URL}/auth/google/login`, {
      email: 'dev.user@gmail.com',
      name: 'Development User',
      google_id: 'dev_google_id_12345',
      profile_picture_url: 'https://ui-avatars.com/api/?name=Dev+User&background=random'
    });
    console.log('✅ Google auth success:', googleRes.data.user.email);
    
    console.log('\n🎉 All authentication methods are working!');
    console.log('\n📱 Mobile Testing Credentials:');
    console.log('📧 Email: test@example.com / password123');
    console.log('📱 Phone: +254712345678 (check backend console for OTP)');
    console.log('🔐 Google: Use development mode in mobile app');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAuthFixed();
