import axios, { AxiosRequestConfig } from 'axios';
import { getEnvironmentConfig, logger } from '@/lib/environment';
import { clearLegacyAuthStorage, getSupabaseAccessToken } from '@/lib/supabase-session';


type ApiConfig = AxiosRequestConfig & { skipSupabase?: boolean };

const getApiUrl = () => getEnvironmentConfig().apiUrl;

const backend = axios.create({
  baseURL: getApiUrl(),
  withCredentials: true,
  timeout: 10000,
});

if (typeof window !== 'undefined') {
  let lastEnv = getEnvironmentConfig().mode;
  setInterval(() => {
    const currentEnv = getEnvironmentConfig().mode;
    if (currentEnv !== lastEnv) {
      logger.info(`Environment changed from ${lastEnv} to ${currentEnv}, updating API URL`);
      backend.defaults.baseURL = getApiUrl();
      lastEnv = currentEnv;
    }
  }, 2000);
}

backend.interceptors.request.use(async (config) => {
  const token = await getSupabaseAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

backend.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response && error.code === 'ERR_NETWORK') {
      logger.warn('API server at ' + backend.defaults.baseURL + ' is currently unreachable.');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('app-error', {
            detail: { title: 'Connection Error', message: 'Unable to reach the server. Please check your connection or try again later.' }
          })
        );
      }
    }

    if (error.response?.status === 404) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('app-error', {
            detail: { 
              title: 'Feature Unavailable', 
              message: `This feature is not yet available on the backend (Endpoint missing).`
            }
          })
        );
      }
    }

    if (error.response?.status === 403 && typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      if (currentPath.startsWith('/admin')) {
        clearLegacyAuthStorage();
        localStorage.removeItem('bnb_user');
        window.location.href = '/login?redirect=' + encodeURIComponent(currentPath) + '&error=insufficient_permissions';
      }
    }

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      const accessToken = await getSupabaseAccessToken();
      if (accessToken) {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return backend(originalRequest);
      }
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      if (typeof window !== 'undefined') window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

const api = {
  defaults: backend.defaults,
  interceptors: backend.interceptors,

  async get(url: string, config?: ApiConfig) {
    // SECURITY PATCH: Disabled direct Supabase fallback (handleSupabaseGet) to prevent bypassing the Express backend.
    // The Express backend must remain the sole data-access layer to enforce business logic.
    return backend.get(url, config);
  },

  async post(url: string, data?: any, config?: ApiConfig) {
    // SECURITY PATCH: Disabled direct Supabase fallback (handleSupabaseWrite) to prevent bypassing the Express backend.
    return backend.post(url, data, config);
  },

  async put(url: string, data?: any, config?: ApiConfig) {
    // SECURITY PATCH: Disabled direct Supabase fallback (handleSupabaseWrite) to prevent bypassing the Express backend.
    return backend.put(url, data, config);
  },

  async patch(url: string, data?: any, config?: ApiConfig) {
    // SECURITY PATCH: Disabled direct Supabase fallback (handleSupabaseWrite) to prevent bypassing the Express backend.
    return backend.patch(url, data, config);
  },

  async delete(url: string, config?: ApiConfig) {
    // SECURITY PATCH: Disabled direct Supabase fallback (handleSupabaseWrite) to prevent bypassing the Express backend.
    return backend.delete(url, config);
  },
};

export default api;
