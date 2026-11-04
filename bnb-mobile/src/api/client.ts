/**
 * Legacy API client - now delegated to api-client.ts
 * This file is kept for backward compatibility
 */
import { apiClient as newApiClient } from '../lib/api-client';

export const apiClient = newApiClient;
