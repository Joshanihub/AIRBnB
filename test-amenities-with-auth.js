const axios = require('axios');

async function testAmenitiesWithAuth() {
  try {
    console.log('Testing admin login...');
    // First, try to login as admin
    const loginResponse = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@bnb.test',
      password: 'admin123456'
    });

    const { accessToken } = loginResponse.data;
    console.log('Login successful, token:', accessToken.substring(0, 20) + '...');

    console.log('Testing amenities endpoint...');
    // Now test the amenities endpoint
    const amenitiesResponse = await axios.get('http://localhost:5000/api/v1/admin/amenities', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('Amenities data:', amenitiesResponse.data);

    console.log('Testing outcome-categories endpoint...');
    // Test the outcome-categories endpoint
    const categoriesResponse = await axios.get('http://localhost:5000/api/v1/admin/outcome-categories', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('Categories data:', categoriesResponse.data);

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('Status:', error.response.status);
    }
  }
}

testAmenitiesWithAuth();
