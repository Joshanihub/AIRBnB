/**
 * Professional Navigation Service - Centralized navigation management
 * Handles all navigation logic with proper error handling and analytics
 */

import { CommonActions } from '@react-navigation/native';

class NavigationService {
  constructor() {
    this.navigator = null;
    this.routeHistory = [];
    this.navigationStack = [];
  }

  // Set the navigator reference (called from root navigator)
  setTopLevelNavigator(navigatorRef) {
    this.navigator = navigatorRef;
  }

  // Get current navigation state
  getCurrentRoute() {
    if (!this.navigator) return null;
    
    const state = this.navigator.getCurrentState();
    return state?.routes[state?.index];
  }

  // Navigate to a specific route
  navigate(routeName, params = {}) {
    if (!this.navigator) {
      console.warn('NavigationService: Navigator not set');
      return;
    }

    try {
      this.navigator.dispatch(
        CommonActions.navigate({
          name: routeName,
          params,
        })
      );
      
      // Track navigation for analytics
      this.trackNavigation(routeName, params);
    } catch (error) {
      console.error('NavigationService: Navigation error', error);
    }
  }

  // Push a new route onto the stack
  push(routeName, params = {}) {
    if (!this.navigator) {
      console.warn('NavigationService: Navigator not set');
      return;
    }

    try {
      this.navigator.dispatch(
        CommonActions.navigate(routeName, params)
      );
      
      this.trackNavigation(routeName, params);
    } catch (error) {
      console.error('NavigationService: Push error', error);
    }
  }

  // Go back to previous screen
  goBack() {
    if (!this.navigator) {
      console.warn('NavigationService: Navigator not set');
      return;
    }

    try {
      this.navigator.dispatch(CommonActions.goBack());
    } catch (error) {
      console.error('NavigationService: Go back error', error);
    }
  }

  // Replace current route
  replace(routeName, params = {}) {
    if (!this.navigator) {
      console.warn('NavigationService: Navigator not set');
      return;
    }

    try {
      this.navigator.dispatch(
        CommonActions.replace({
          name: routeName,
          params,
        })
      );
      
      this.trackNavigation(routeName, params);
    } catch (error) {
      console.error('NavigationService: Replace error', error);
    }
  }

  // Reset navigation stack
  reset(routeName, params = {}) {
    if (!this.navigator) {
      console.warn('NavigationService: Navigator not set');
      return;
    }

    try {
      this.navigator.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: routeName, params }],
        })
      );
      
      this.trackNavigation(routeName, params);
    } catch (error) {
      console.error('NavigationService: Reset error', error);
    }
  }

  // Navigate with deep linking
  navigateDeep(deepLink) {
    try {
      const url = new URL(deepLink);
      const routeName = url.pathname.replace('/', '');
      const params = Object.fromEntries(url.searchParams);
      
      this.navigate(routeName, params);
    } catch (error) {
      console.error('NavigationService: Deep link error', error);
    }
  }

  // Check if can go back
  canGoBack() {
    if (!this.navigator) return false;
    
    const state = this.navigator.getCurrentState();
    return state?.index > 0;
  }

  // Get navigation stack depth
  getStackDepth() {
    if (!this.navigator) return 0;
    
    const state = this.navigator.getCurrentState();
    return state?.routes?.length || 0;
  }

  // Track navigation for analytics
  trackNavigation(routeName, params) {
    // Add to history
    this.routeHistory.push({
      route: routeName,
      params,
      timestamp: new Date().toISOString(),
    });

    // Keep history limited to last 50 navigations
    if (this.routeHistory.length > 50) {
      this.routeHistory = this.routeHistory.slice(-50);
    }

    // Log for debugging (in production, send to analytics)
    console.log(`Navigation: ${routeName}`, params);
  }

  // Get navigation history
  getNavigationHistory() {
    return this.routeHistory;
  }

  // Clear navigation history
  clearHistory() {
    this.routeHistory = [];
  }

  // Navigate to booking flow with proper data
  navigateToBooking(room) {
    if (!room) {
      console.warn('NavigationService: Room data required for booking');
      return;
    }

    this.navigate('BookingFlow', { room });
  }

  // Navigate to property details
  navigateToProperty(propertyId) {
    this.navigate('RoomDetails', { roomId: propertyId });
  }

  // Navigate to host profile
  navigateToHost(hostId) {
    this.navigate('HostProfile', { hostId });
  }

  // Navigate to chat with proper context
  navigateToChat(userId, bookingId = null) {
    const params = { userId };
    if (bookingId) params.bookingId = bookingId;
    
    this.navigate('Chat', params);
  }

  // Navigate to experience details
  navigateToExperience(experienceId) {
    this.navigate('ExperienceDetails', { experienceId });
  }

  // Navigate to experience booking
  navigateToExperienceBooking(experienceId) {
    this.navigate('ExperienceBooking', { experienceId });
  }

  // Handle authentication flow
  navigateToAuth(screen = 'Login') {
    this.navigate('Auth', { screen });
  }

  // Navigate to main app after login
  navigateToMainApp() {
    this.reset('MainApp');
  }

  // Handle logout flow
  handleLogout() {
    // Clear history
    this.clearHistory();
    
    // Navigate to login
    this.navigateToAuth('Login');
  }

  // Navigate to admin section
  navigateToAdmin(section = 'Dashboard') {
    this.navigate('Admin', { section });
  }

  // Navigate to subscription flow
  navigateToSubscription(planId = null) {
    const params = {};
    if (planId) params.planId = planId;
    
    this.navigate('Subscription', params);
  }

  // Navigate to payment status
  navigateToPaymentStatus(paymentId, status) {
    this.navigate('PaymentStatus', { paymentId, status });
  }

  // Navigate to booking details
  navigateToBookingDetails(bookingId) {
    this.navigate('BookingDetails', { bookingId });
  }

  // Navigate to reviews
  navigateToReviews(propertyId) {
    this.navigate('Reviews', { propertyId });
  }

  // Navigate to search results
  navigateToSearch(query, filters = {}) {
    this.navigate('SearchResults', { query, filters });
  }

  // Navigate to map view
  navigateToMap(properties = []) {
    this.navigate('MapView', { properties });
  }

  // Navigate to favorites
  navigateToFavorites() {
    this.navigate('Saved');
  }

  // Navigate to profile
  navigateToProfile(section = null) {
    const params = {};
    if (section) params.section = section;
    
    this.navigate('Profile', params);
  }

  // Navigate to settings
  navigateToSettings(section = null) {
    const params = {};
    if (section) params.section = section;
    
    this.navigate('Settings', params);
  }

  // Navigate to help/support
  navigateToHelp(topic = null) {
    const params = {};
    if (topic) params.topic = topic;
    
    this.navigate('Help', params);
  }

  // Navigate to notifications
  navigateToNotifications() {
    this.navigate('Notifications');
  }

  // Navigate to messages
  navigateToMessages() {
    this.navigate('Messages');
  }

  // Handle external links
  handleExternalLink(url) {
    // For now, just log - in production would open in browser
    console.log('External link:', url);
  }

  // Get current route params
  getCurrentRouteParams() {
    const currentRoute = this.getCurrentRoute();
    return currentRoute?.params || {};
  }

  // Check if current route matches
  isCurrentRoute(routeName) {
    const currentRoute = this.getCurrentRoute();
    return currentRoute?.name === routeName;
  }

  // Navigate with animation
  navigateWithAnimation(routeName, params = {}, animation = 'default') {
    // This would integrate with custom animations
    this.navigate(routeName, { ...params, animation });
  }

  // Handle deep linking from push notifications
  handlePushNotification(data) {
    const { type, id } = data;
    
    switch (type) {
      case 'booking':
        this.navigateToBookingDetails(id);
        break;
      case 'message':
        this.navigateToChat(id);
        break;
      case 'property':
        this.navigateToProperty(id);
        break;
      case 'experience':
        this.navigateToExperience(id);
        break;
      default:
        this.navigate('Notifications');
    }
  }

  // Navigate with error handling
  safeNavigate(routeName, params = {}, fallbackRoute = 'Home') {
    try {
      this.navigate(routeName, params);
    } catch (error) {
      console.error('Navigation failed, using fallback:', error);
      this.navigate(fallbackRoute);
    }
  }
}

// Create singleton instance
const navigationService = new NavigationService();

export default navigationService;
