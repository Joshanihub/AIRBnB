const axios = require('axios');

async function testAdminLogin() {
  try {
    const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.com',
      password: 'BnbAdmin2024!'
    }, { withCredentials: true });

    console.log('✅ Admin Login Successful!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
    // Check if user has admin role
    if (response.data.user && response.data.user.role === 'admin') {
      console.log('✅ User role is correctly set to admin');
    } else {
      console.log('❌ User role is not admin:', response.data.user?.role);
    }
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
  }
}

testAdminLogin();
