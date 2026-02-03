const axios = require('axios');

async function testAmenities() {
  try {
    console.log('Testing amenities endpoint...');
    const response = await axios.get('http://localhost:5000/api/v1/admin/amenities', {
      headers: {
        'Authorization': 'Bearer YOUR_TOKEN' // This will fail but we can see the error
      }
    });
    console.log('Amenities:', response.data);
  } catch (error) {
    console.log('Error:', error.response?.data || error.message);
  }
}

testAmenities();
