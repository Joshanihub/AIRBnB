const axios = require('axios');

async function testJsAdminRoutes() {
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

    // Test JavaScript admin routes that actually exist
    console.log('\n🔍 Testing JavaScript admin routes...');
    
    try {
      const usersResponse = await axios.get('http://localhost:5000/api/v1/admin/users', { headers: authHeaders });
      console.log('✅ /users - Success:', usersResponse.data?.length || 'no data', 'users found');
    } catch (e) {
      console.log('❌ /users - Failed:', e.response?.data?.message || e.message);
    }

    try {
      const expensesResponse = await axios.get('http://localhost:5000/api/v1/admin/expenses', { headers: authHeaders });
      console.log('✅ /expenses - Success:', expensesResponse.data?.length || 'no data', 'expenses found');
    } catch (e) {
      console.log('❌ /expenses - Failed:', e.response?.data?.message || e.message);
    }

    try {
      const revenueResponse = await axios.get('http://localhost:5000/api/v1/admin/reports/revenue', { headers: authHeaders });
      console.log('✅ /reports/revenue - Success:', revenueResponse.data);
    } catch (e) {
      console.log('❌ /reports/revenue - Failed:', e.response?.data?.message || e.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testJsAdminRoutes();
