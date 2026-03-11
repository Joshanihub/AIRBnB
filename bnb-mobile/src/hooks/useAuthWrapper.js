/**
 * Safe wrapper for enhanced auth hook to avoid conditional hook issues
 */

import { useAuth as useEnhancedAuth } from './useAuthEnhanced';

// Thin wrapper that always returns the enhanced auth hook result.
export const useAuthWrapper = () => {
  return useEnhancedAuth();
};
