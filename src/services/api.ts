import apiClient from '@/lib/api-client';

// Re-export the API client instance for backward compatibility
// This maintains existing import patterns while using the new backend JWT auth
const api = apiClient;

export default api;
