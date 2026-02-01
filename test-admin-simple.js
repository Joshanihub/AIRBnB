const axios = require('axios');

async function testAdminRoute() {
  try {
    // Get token
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.com',
      password: 'BnbAdmin2024!'
    }, { withCredentials: true });
    
    const token = loginRes.data.token;
    console.log('Got token');
    
    // Test admin route
    const testRes = await axios.get('http://localhost:5000/api/v1/admin/test', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    console.log('✅ Admin test route:', testRes.data);
    
    // Test stats route
    try {
      const statsRes = await axios.get('http://localhost:5000/api/v1/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('✅ Admin stats:', statsRes.data);
    } catch (e) {
      console.log('❌ Stats error:', e.response?.data || e.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testAdminRoute();
