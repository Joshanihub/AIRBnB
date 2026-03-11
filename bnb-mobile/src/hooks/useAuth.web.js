// Web-specific wrapper around the enhanced auth hook so web builds
// can reuse the same canonical auth provider and logic.
import { AuthProvider as EnhancedAuthProvider, useAuth as useEnhancedAuth } from './useAuthEnhanced';

export const AuthProvider = EnhancedAuthProvider;
export const useAuth = useEnhancedAuth;
