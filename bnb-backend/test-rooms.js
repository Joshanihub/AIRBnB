const axios = require('axios');

async function testRooms() {
  try {
    console.log('Testing get rooms...');
    const response = await axios.get('http://localhost:5000/api/v1/rooms');
    console.log('✓ Get rooms successful:', response.data.length, 'rooms');
  } catch (error) {
    console.error('✗ Get rooms failed:', error.response?.data || error.message);
  }
}

testRooms();
