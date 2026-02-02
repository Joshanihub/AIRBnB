const axios = require('axios');

async function testDashboard() {
  try {
    // Login as admin
    const loginResponse = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.test',
      password: 'admin123456'
    });

    const { accessToken } = loginResponse.data;
    console.log('Login successful');

    // Test dashboard endpoint
    console.log('Testing dashboard endpoint...');
    const dashboardResponse = await axios.get('http://localhost:5000/api/v1/admin/stats', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('Dashboard data:', JSON.stringify(dashboardResponse.data, null, 2));
  } catch (error) {
    console.error('Full error:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testDashboard();
