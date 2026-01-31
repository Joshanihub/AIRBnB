const axios = require('axios');

async function testRefresh() {
  try {
    console.log('Testing refresh token...');
    const response = await axios.post('http://localhost:5000/api/v1/auth/refresh-token', {
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Mywicm9sZSI6ImNsaWVudCIsImlhdCI6MTc2OTg3MDQwNiwiZXhwIjoxNzcwNDc1MjA2fQ.zdYpumMhqafUiEYCUT0H6VqGqJ2U6wGDw5nvp6KzTSs'
    });
    console.log('✓ Refresh successful:', response.data);
  } catch (error) {
    console.error('✗ Refresh failed:', error.response?.data || error.message);
  }
}

testRefresh();
