const axios = require('axios');

async function workingTest() {
  console.log('🧪 Testing Authentication with proper JSON...\n');
  
  try {
    // Test with existing user creation via Google auth first
    console.log('1. Creating user via Google auth (dev mode)...');
    const googleRes = await axios.post('http://localhost:5000/api/v1/auth/google/login', {
      email: 'test@example.com',
      name: 'Test User',
      google_id: 'test_google_123',
      profile_picture_url: 'https://ui-avatars.com/api/?name=Test+User'
    });
    console.log('✅ Google auth created user:', googleRes.data.user.email);
    
    // Test OTP
    console.log('\n2. Testing OTP...');
    const otpRes = await axios.post('http://localhost:5000/api/v1/auth/phone/request-otp', {
      phone: '+254712345678'
    });
    console.log('✅ OTP sent:', otpRes.data.message);
    if (otpRes.data.devOtp) {
      console.log(`🔢 Use OTP: ${otpRes.data.devOtp}`);
    }
    
    console.log('\n🎉 Authentication methods are ready!');
    console.log('📱 Mobile can now use:');
    console.log('- Google Auth (development mode)');
    console.log('- Phone OTP (+254712345678)');
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

workingTest();
