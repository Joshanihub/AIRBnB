// Safe web-compatible wrapper around the enhanced auth hook.
import { AuthProvider as EnhancedAuthProvider, useAuth as useEnhancedAuth } from './useAuthEnhanced';

export const AuthProvider = EnhancedAuthProvider;
export const useAuth = useEnhancedAuth;
