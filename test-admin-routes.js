const axios = require('axios');

async function testAdminRoutes() {
  try {
    // Get fresh token
    console.log('🔐 Getting fresh admin token...');
    const loginResponse = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.com',
      password: 'BnbAdmin2024!'
    }, { withCredentials: true });

    const token = loginResponse.data.token;
    console.log('✅ Got token:', token.substring(0, 50) + '...');

    const authHeaders = {
      'Authorization': `Bearer ${token}`
    };

    // Test different admin routes
    console.log('\n🔍 Testing admin routes...');
    
    try {
      const statsResponse = await axios.get('http://localhost:5000/api/v1/admin/stats', { headers: authHeaders });
      console.log('✅ /stats - Success:', statsResponse.data);
    } catch (e) {
      console.log('❌ /stats - Failed:', e.response?.data || e.message);
    }

    try {
      const clientsResponse = await axios.get('http://localhost:5000/api/v1/admin/clients', { headers: authHeaders });
      console.log('✅ /clients - Success:', clientsResponse.data?.length || 'no data');
    } catch (e) {
      console.log('❌ /clients - Failed:', e.response?.data || e.message);
    }

    // Test all available routes
    console.log('\n📋 Testing route availability...');
    const routes = ['/stats', '/clients', '/bookings', '/payments'];
    
    for (const route of routes) {
      try {
        await axios.get(`http://localhost:5000/api/v1/admin${route}`, { headers: authHeaders });
        console.log(`✅ ${route} - Available`);
      } catch (e) {
        if (e.response?.status === 404) {
          console.log(`❌ ${route} - Not found`);
        } else {
          console.log(`⚠️  ${route} - Error:`, e.response?.data?.message || e.message);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAdminRoutes();
