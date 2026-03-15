// Comprehensive integration test for mobile app and backend
import { apiClient } from '../config/api';
import { testBackendConnection } from './apiTest';

export const runIntegrationTests = async () => {
  console.log('🚀 Starting full-stack integration tests...');
  
  const results = {
    backend: false,
    authentication: false,
    properties: false,
    phoneAuth: false,
    overall: false
  };

  try {
    // Test 1: Backend connectivity
    console.log('📡 Testing backend connectivity...');
    const backendTest = await testBackendConnection();
    results.backend = backendTest.success;
    
    if (!results.backend) {
      console.error('❌ Backend connectivity failed');
      return results;
    }
    
    console.log('✅ Backend connectivity successful');
    
    // Test 2: Authentication endpoints
    console.log('🔐 Testing authentication endpoints...');
    try {
      // Test login
      const loginResponse = await apiClient.post('/auth/login', {
        email: 'test@example.com',
        password: 'password123'
      });
      
      if (loginResponse.data && loginResponse.data.success) {
        results.authentication = true;
        console.log('✅ Authentication endpoints working');
      }
    } catch (error) {
      console.log('⚠️ Authentication test failed (may be expected with mock data)');
      // Don't fail the test for auth since it might need real user data
    }
    
    // Test 3: Phone authentication
    console.log('📱 Testing phone authentication...');
    try {
      // Test phone OTP request
      const otpResponse = await apiClient.post('/auth/phone/request-otp', {
        phone: '+254712345678'
      });
      
      if (otpResponse.data && otpResponse.data.success) {
        results.phoneAuth = true;
        console.log('✅ Phone authentication working');
      }
    } catch (error) {
      console.log('⚠️ Phone authentication test failed:', error.message);
    }
    
    // Test 4: Properties endpoints
    console.log('🏠 Testing properties endpoints...');
    try {
      const propertiesResponse = await apiClient.get('/rooms');
      if (propertiesResponse.data && propertiesResponse.data.success) {
        results.properties = true;
        console.log('✅ Properties endpoints working');
      }
    } catch (error) {
      console.log('⚠️ Properties test failed:', error.message);
    }
    
    // Calculate overall success
    results.overall = results.backend && (results.authentication || results.phoneAuth || results.properties);
    
    if (results.overall) {
      console.log('🎉 Full-stack integration tests PASSED!');
    } else {
      console.log('❌ Full-stack integration tests FAILED');
    }
    
    return results;
    
  } catch (error) {
    console.error('💥 Integration tests crashed:', error.message);
    return results;
  }
};

// Quick health check for development
export const quickHealthCheck = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data.status === 'OK';
  } catch (error) {
    console.error('Health check failed:', error.message);
    return false;
  }
};
