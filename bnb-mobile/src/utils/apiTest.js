// Simple API test to verify backend connectivity
import { apiClient } from '../config/api';

export const testBackendConnection = async () => {
  try {
    console.log('Testing backend connection...');
    
    // Test health endpoint
    const healthResponse = await apiClient.get('/health');
    console.log('Health check response:', healthResponse.data);
    
    // Test login endpoint with mock data
    const loginResponse = await apiClient.post('/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Login response:', loginResponse.data);
    
    return { success: true, health: healthResponse.data, login: loginResponse.data };
  } catch (error) {
    console.error('Backend connection test failed:', error.message);
    return { success: false, error: error.message };
  }
};
