/**
 * Mobile Authentication Redirect Utility
 * Provides consistent authentication redirect behavior for React Navigation
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

/**
 * Storage keys for auth redirect
 */
const STORAGE_KEYS = {
  REDIRECT_PATH: 'auth_redirect_path',
  REDIRECT_PARAMS: 'auth_redirect_params',
  USER_DATA: 'user',
};

/**
 * Save the current navigation state for redirect after login
 * @param {object} navigation - React Navigation object
 * @param {string} path - Current route name
 * @param {object} params - Route parameters
 */
export const saveAuthRedirect = async (navigation, path, params = {}) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.REDIRECT_PATH, path);
    await AsyncStorage.setItem(STORAGE_KEYS.REDIRECT_PARAMS, JSON.stringify(params));
    console.log('Auth redirect saved:', { path, params });
  } catch (error) {
    console.error('Error saving auth redirect:', error);
  }
};

/**
 * Get stored redirect information
 * @returns {object} - { path: string, params: object }
 */
export const getAuthRedirect = async () => {
  try {
    const path = await AsyncStorage.getItem(STORAGE_KEYS.REDIRECT_PATH);
    const paramsJson = await AsyncStorage.getItem(STORAGE_KEYS.REDIRECT_PARAMS);
    const params = paramsJson ? JSON.parse(paramsJson) : {};
    
    return { path, params };
  } catch (error) {
    console.error('Error getting auth redirect:', error);
    return { path: null, params: {} };
  }
};

/**
 * Clear stored redirect information
 */
export const clearAuthRedirect = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.REDIRECT_PATH);
    await AsyncStorage.removeItem(STORAGE_KEYS.REDIRECT_PARAMS);
  } catch (error) {
    console.error('Error clearing auth redirect:', error);
  }
};

/**
 * Check if user is authenticated
 * @returns {boolean} - True if user has valid auth token
 */
export const isUserAuthenticated = async () => {
  try {
    if (!supabase) return false;

    const { data } = await supabase.auth.getSession();
    const user = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    return !!(data.session?.access_token && user);
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

/**
 * Require authentication and redirect to login if needed
 * @param {object} navigation - React Navigation object
 * @param {string} currentPath - Current route name
 * @param {object} currentParams - Current route parameters
 * @returns {boolean} - True if authenticated, false if redirected
 */
export const requireAuth = async (navigation, currentPath, currentParams = {}) => {
  const isAuthenticated = await isUserAuthenticated();
  
  if (!isAuthenticated) {
    // Save current location for redirect after login
    await saveAuthRedirect(navigation, currentPath, currentParams);
    
    // Navigate to login screen
    navigation.navigate('Auth', { screen: 'Login' });
    return false;
  }
  
  return true;
};

/**
 * Handle successful login and redirect to intended destination
 * @param {object} navigation - React Navigation object
 * @param {object} fallbackRoute - Fallback route if no redirect stored
 */
export const handleAuthSuccess = async (navigation, fallbackRoute = { name: 'MainApp' }) => {
  try {
    const { path, params } = await getAuthRedirect();
    
    // Clear the stored redirect
    await clearAuthRedirect();
    
    if (path && path !== 'Login') {
      // Navigate to the intended destination
      console.log('Redirecting to intended destination:', path, params);
      
      // Handle nested navigation (e.g., 'HomeStack' -> 'RoomDetails')
      if (path.includes('Stack')) {
        const [stackName, ...routeParts] = path.split('/');
        const routeName = routeParts[0] || 'MainApp';
        
        if (navigation.getParent()) {
          // Navigate to specific tab stack first
          navigation.getParent('TabNavigator')?.navigate(stackName);
          // Then navigate to the specific screen within that stack
          setTimeout(() => {
            navigation.navigate(routeName, params);
          }, 100);
        } else {
          navigation.navigate(routeName, params);
        }
      } else {
        // Direct navigation
        navigation.navigate(path, params);
      }
    } else {
      // No redirect stored, go to fallback
      navigation.navigate(fallbackRoute.name, fallbackRoute.params);
    }
  } catch (error) {
    console.error('Error handling auth success:', error);
    // Fallback to main app
    navigation.navigate('MainApp');
  }
};

/**
 * Hook for authentication redirects in components
 * @param {object} navigation - React Navigation object
 * @returns {object} - Auth redirect utilities
 */
export const useAuthRedirect = (navigation) => {
  return {
    requireAuth: (currentPath, currentParams) => requireAuth(navigation, currentPath, currentParams),
    saveRedirect: (path, params) => saveAuthRedirect(navigation, path, params),
    isAuthenticated: () => isUserAuthenticated(),
    handleSuccess: (fallbackRoute) => handleAuthSuccess(navigation, fallbackRoute),
  };
};

/**
 * Enhanced navigation wrapper that handles authentication
 * @param {object} navigation - React Navigation object
 * @param {string} screenName - Target screen name
 * @param {object} params - Navigation parameters
 * @param {boolean} requireAuthFlag - Whether authentication is required
 */
export const navigateWithAuth = async (navigation, screenName, params = {}, requireAuthFlag = false) => {
  if (requireAuthFlag) {
    const canProceed = await requireAuth(navigation, screenName, params);
    if (!canProceed) {
      return; // User was redirected to login
    }
  }
  
  navigation.navigate(screenName, params);
};

/**
 * Common screen names that require authentication
 */
export const AUTH_REQUIRED_SCREENS = [
  'Checkout',
  'PaymentStatus',
  'ExperienceBooking',
  'MyBookings',
  'ProfileMain',
  'SavedMain',
  'Chat',
  'Reviews',
  'HostDashboard',
];

/**
 * Check if a screen requires authentication
 * @param {string} screenName - Screen name to check
 * @returns {boolean} - True if authentication is required
 */
export const isAuthRequired = (screenName) => {
  return AUTH_REQUIRED_SCREENS.includes(screenName) || 
         screenName?.includes('Stack') || 
         screenName?.includes('Details');
};
