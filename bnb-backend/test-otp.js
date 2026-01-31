const axios = require('axios');

async function testOtp() {
  try {
    console.log('Testing request OTP...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/phone/request-otp', {
      phone: '254700000002'
    });
    console.log('✓ Request OTP successful:', response.data);
  } catch (error) {
    console.error('✗ Request OTP failed:', error.response?.data || error.message);
  }

  // For verify, since OTP is logged, but for test, use master OTP 123456
  try {
    console.log('Testing verify OTP...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/phone/verify', {
      phone: '254700000002',
      otp: '123456'
    });
    console.log('✓ Verify OTP successful:', response.data);
  } catch (error) {
    console.error('✗ Verify OTP failed:', error.response?.data || error.message);
  }
}

testOtp();
