const axios = require('axios');

async function testAmenities() {
  try {
    const response = await axios.get('http://localhost:5000/api/v1/rooms/amenities');
    console.log('Amenities response:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testAmenities();
