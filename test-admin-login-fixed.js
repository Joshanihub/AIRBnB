const axios = require('axios');

async function testAdminLogin() {
  try {
    console.log('🔐 Testing admin login...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.com',
      password: 'BnbAdmin2024!'
    }, { withCredentials: true });

    console.log('✅ Admin Login Successful!');
    console.log('Token:', response.data.token.substring(0, 50) + '...');
    
    // Test admin stats endpoint with the token
    console.log('\n🔍 Testing admin stats endpoint...');
    const statsResponse = await axios.get('http://localhost:5000/api/v1/admin/stats', {
      headers: {
        'Authorization': `Bearer ${response.data.token}`
      }
    });

    console.log('✅ Admin stats access successful!');
    console.log('Stats:', JSON.stringify(statsResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAdminLogin();
