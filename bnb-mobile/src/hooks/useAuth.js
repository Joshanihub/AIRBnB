// Legacy basic auth hook – now delegated to the enhanced auth provider for consistency.
import { useAuth as useEnhancedAuth, AuthProvider as EnhancedAuthProvider } from './useAuthEnhanced';

export const AuthProvider = EnhancedAuthProvider;
export const useAuth = useEnhancedAuth;
