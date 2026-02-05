import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getApiUrl = () => {
  // For development on physical device, use your computer's IP address
  // For emulator/simulator, localhost works
  if (__DEV__) {
    // Check if we have an environment variable set
    if (process.env.API_BASE_URL) {
      return process.env.API_BASE_URL;
    }
    
    // For Expo Go on physical devices, always use computer's IP
    // For Android emulator, use 10.0.2.2
    // For iOS simulator, use localhost
    const isExpoGo = Constants.appOwnership === 'expo';
    
    if (isExpoGo) {
      return 'http://192.168.100.231:5000/api/v1'; // Physical device with Expo Go
    } else if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api/v1'; // Android emulator
    } else if (Platform.OS === 'ios') {
      return 'http://localhost:5000/api/v1'; // iOS simulator
    }
    
    // Fallback for physical device testing
    return 'http://192.168.100.231:5000/api/v1';
  }
  
  // Production URL
  return 'https://your-production-api.com/api/v1';
};

export const API_URL = getApiUrl();

// Log the API URL in development
if (__DEV__) {
  console.log('🔗 API URL:', API_URL);
}

// Create axios instance with better timeout and error handling
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000, // 15 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for debugging
apiClient.interceptors.request.use(
  (config) => {
    if (__DEV__) {
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log(`API Response: ${response.status} ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    if (__DEV__) {
      console.error('API Response Error:', error.message);
      if (error.code === 'ECONNABORTED') {
        console.log('Request timeout - check backend server and network');
      }
    }
    return Promise.reject(error);
  }
);
