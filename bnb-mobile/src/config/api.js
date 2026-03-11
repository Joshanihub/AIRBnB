import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getApiUrl = () => {
  const envApiUrl =
    process.env.EXPO_PUBLIC_API_BASE_URL ||
    Constants.expoConfig?.extra?.apiBaseUrl;

  if (envApiUrl) {
    return envApiUrl;
  }

  if (__DEV__) {
    // For web development, always use localhost
    if (Platform.OS === 'web') {
      return 'http://localhost:5000/api/v1';
    }
    
    const isExpoGo = Constants.appOwnership === 'expo';
    
    if (isExpoGo) {
      // For Expo Go on physical devices, use the computer's IP address
      // Replace with your actual computer's IP address on your local network
      return 'http://192.168.100.246:5000/api/v1';
    } else if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api/v1';
    } else if (Platform.OS === 'ios') {
      return 'http://localhost:5000/api/v1';
    }
    
    return 'http://localhost:5000/api/v1';
  }
  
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
