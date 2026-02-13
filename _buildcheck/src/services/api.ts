import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
  timeout: 10000,
});

// Request interceptor to add access token
api.interceptors.request.use((config) => {
  // Try admin_token first for super admin routes, then fallback to bnb_token
  const isAdminRoute = config.url?.includes('/super-admin');
  const token = typeof window !== 'undefined' 
    ? (isAdminRoute ? localStorage.getItem('admin_token') : localStorage.getItem('bnb_token')) || localStorage.getItem('bnb_token')
    : null;
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle expired tokens and global error logging
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle Network Errors (AxiosError: Network Error)
    if (!error.response && error.code === 'ERR_NETWORK') {
        console.warn('🌐 Global Network Warning: The API server at ' + api.defaults.baseURL + ' is currently unreachable. Check server status.');
    }

    // Handle 403 Forbidden errors
    if (error.response?.status === 403) {
      console.warn('🔒 Access Forbidden: Insufficient permissions for this resource.');
      // Optional: Redirect to login or show permission denied message
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        if (currentPath.startsWith('/admin')) {
          // If trying to access admin routes without proper role, redirect to login
          localStorage.removeItem('bnb_token');
          localStorage.removeItem('bnb_refresh_token');
          localStorage.removeItem('bnb_user');
          window.location.href = '/login?redirect=' + encodeURIComponent(currentPath) + '&error=insufficient_permissions';
        }
      }
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('bnb_refresh_token');
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/auth/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );

        const { accessToken } = res.data;
        localStorage.setItem('bnb_token', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('bnb_token');
        localStorage.removeItem('bnb_refresh_token');
        localStorage.removeItem('bnb_user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
