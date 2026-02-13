import axios from 'axios';

async function testLogin() {
  try {
    const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'client.dev@bnb.app',
      password: 'Client@12345',
      authProvider: 'EMAIL'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('Error:', error.response?.data || error.message);
  }
}

testLogin();
