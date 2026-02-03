// Test file to verify API connection
import { healthAPI } from '../src/services/api';

const testConnection = async () => {
  try {
    console.log('Testing API connection...');
    const response = await healthAPI.check();
    console.log('✅ API Connection successful:', response.data);
  } catch (error) {
    console.error('❌ API Connection failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the backend server is running on port 5000');
    } else if (error.code === 'ENOTFOUND') {
      console.log('💡 Check your network connection and IP address');
    }
  }
};

testConnection();
