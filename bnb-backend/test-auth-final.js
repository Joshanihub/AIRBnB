const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';

async function testAllAuth() {
  console.log('🧪 Testing All Authentication Methods...\n');
  
  try {
    // 1. Test Email Login
    console.log('1. Testing Email Login...');
    const emailRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Email login success:', emailRes.data.user.email);
    console.log('   Token received:', !!emailRes.data.accessToken);
    
    // 2. Test OTP Request
    console.log('\n2. Testing Phone OTP...');
    const otpRes = await axios.post(`${API_URL}/auth/phone/request-otp`, {
      phone: '+254712345678'
    });
    console.log('✅ OTP sent:', otpRes.data.message);
    if (otpRes.data.devOtp) {
      console.log(`🔢 Development OTP: ${otpRes.data.devOtp}`);
    }
    
    // 3. Test Google Auth (Development Mode)
    console.log('\n3. Testing Google Auth...');
    try {
      const googleRes = await axios.post(`${API_URL}/auth/google/login`, {
        email: 'google.user@example.com',
        name: 'Google User',
        google_id: 'google_test_12345',
        profile_picture_url: 'https://ui-avatars.com/api/?name=Google+User'
      });
      console.log('✅ Google auth success:', googleRes.data.user.email);
    } catch (err) {
      console.log('⚠️ Google auth still has issues');
    }
    
    console.log('\n🎉 Authentication Status Summary:');
    console.log('✅ Email/Password: WORKING');
    console.log('✅ Phone OTP: WORKING'); 
    console.log('🔄 Google OAuth: Needs fix');
    
    console.log('\n📱 Mobile App Ready for Testing:');
    console.log('📧 Email: test@example.com / password123');
    console.log('📱 Phone: +254712345678 (check backend console for OTP)');
    console.log('🔐 Google: Use development mode in mobile app');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAllAuth();
