import { useRouter } from 'next/navigation';

/**
 * Centralized authentication redirect utility
 * Ensures consistent redirect behavior across the application
 */

/**
 * Redirects to login page with proper return URL
 * @param router - Next.js router instance
 * @param returnUrl - Optional specific return URL (defaults to current page)
 * @param fallbackUrl - Optional fallback URL if no return URL is provided
 */
export const redirectToLogin = (
  router: ReturnType<typeof useRouter>,
  returnUrl?: string,
  fallbackUrl: string = '/rooms'
) => {
  // Get current path if no return URL provided
  const currentPath = returnUrl || (typeof window !== 'undefined' 
    ? window.location.pathname + window.location.search 
    : fallbackUrl);
  
  // Encode the return URL and redirect to login
  const encodedReturnUrl = encodeURIComponent(currentPath);
  router.push(`/login?redirect=${encodedReturnUrl}`);
};

/**
 * Checks if user is authenticated and redirects to login if not
 * @param user - Current user object from useAuth
 * @param router - Next.js router instance
 * @param returnUrl - Optional specific return URL
 * @param fallbackUrl - Optional fallback URL
 * @returns boolean - True if user is authenticated, false if redirected
 */
export const requireAuth = (
  user: any,
  router: ReturnType<typeof useRouter>,
  returnUrl?: string,
  fallbackUrl: string = '/rooms'
): boolean => {
  if (!user) {
    redirectToLogin(router, returnUrl, fallbackUrl);
    return false;
  }
  return true;
};

/**
 * Gets the redirect URL from search params
 * @param searchParams - URLSearchParams instance
 * @param fallbackUrl - Default URL if no redirect param found
 */
export const getRedirectUrl = (
  searchParams: URLSearchParams | null,
  fallbackUrl: string = '/rooms'
): string => {
  if (!searchParams) return fallbackUrl;
  
  const redirect = searchParams.get('redirect');
  return redirect ? decodeURIComponent(redirect) : fallbackUrl;
};

/**
 * Hook for handling authentication redirects
 * Provides a convenient way to handle auth redirects in components
 */
export const useAuthRedirect = () => {
  const router = useRouter();
  
  return {
    redirectToLogin: (returnUrl?: string, fallbackUrl?: string) => 
      redirectToLogin(router, returnUrl, fallbackUrl),
    
    requireAuth: (user: any, returnUrl?: string, fallbackUrl?: string) => 
      requireAuth(user, router, returnUrl, fallbackUrl),
  };
};
