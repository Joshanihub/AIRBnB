const axios = require('axios');

async function testAdminEndpoint() {
  try {
    // First, try to login as admin (you'll need to replace with actual admin credentials)
    const loginResponse = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@example.com',
      password: 'admin123'
    });

    const { accessToken } = loginResponse.data;
    console.log('Login successful, token:', accessToken.substring(0, 20) + '...');

    // Now test the admin dashboard endpoint
    const dashboardResponse = await axios.get('http://localhost:5000/api/v1/admin/stats', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('Dashboard data:', dashboardResponse.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testAdminEndpoint();
