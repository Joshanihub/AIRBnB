/**
 * Authentication error handler for admin pages
 * Redirects to login page with proper return URL
 */

export const handleAuthError = (error: any, currentPath: string) => {
  if (error instanceof Error && error.message.includes('Authentication required')) {
    // Clear any invalid session data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('bnb_token');
      localStorage.removeItem('bnb_refresh_token');
      localStorage.removeItem('bnb_user');
      
      // Redirect to login with return URL
      window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
    }
    return true; // Error was handled
  }
  return false; // Error was not handled
};

/**
 * Check if user is authenticated (client-side only)
 */
export const isClientAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const token = localStorage.getItem('bnb_token');
  const user = localStorage.getItem('bnb_user');
  
  return !!(token && user);
};
