import axios from 'axios';
import { Platform } from 'react-native';
import { supabase } from './supabase';

const configuredApiUrl =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'http://localhost:5000/api/v1';

const API_URL =
  Platform.OS === 'android' && configuredApiUrl.includes('://localhost')
    ? configuredApiUrl.replace('://localhost', '://10.0.2.2')
    : configuredApiUrl;

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to inject Supabase JWT
apiClient.interceptors.request.use(async (config) => {
  const { data: { session } } = supabase
    ? await supabase.auth.getSession()
    : { data: { session: null } };
  
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});
