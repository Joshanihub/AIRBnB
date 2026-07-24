/**
 * Advanced Analytics and User Tracking - World-class analytics system
 * User behavior tracking, funnel analysis, and performance metrics
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';import { Colors } from '../../constants/colors';


// =============================================================================
// ANALYTICS CONTEXT
// =============================================================================
const AnalyticsContext = createContext();

const analyticsEndpoint =
  process.env.EXPO_PUBLIC_ANALYTICS_ENDPOINT ||
  Constants.expoConfig?.extra?.analyticsEndpoint ||
  null;
const analyticsEnabled =
  Boolean(analyticsEndpoint) && process.env.EXPO_PUBLIC_ENABLE_ANALYTICS !== 'false';

// =============================================================================
// EVENT TYPES
// =============================================================================
export const EVENT_TYPES = {
  // User Actions
  SCREEN_VIEW: 'screen_view',
  BUTTON_CLICK: 'button_click',
  FORM_SUBMIT: 'form_submit',
  SEARCH: 'search',
  FILTER_APPLY: 'filter_apply',
  BOOKING_INITIATE: 'booking_initiate',
  BOOKING_COMPLETE: 'booking_complete',
  PAYMENT_INITIATE: 'payment_initiate',
  PAYMENT_COMPLETE: 'payment_complete',
  
  // Property Interactions
  PROPERTY_VIEW: 'property_view',
  PROPERTY_FAVORITE: 'property_favorite',
  PROPERTY_SHARE: 'property_share',
  PROPERTY_CONTACT_HOST: 'property_contact_host',
  PROPERTY_REVIEW: 'property_review',
  
  // App Events
  APP_OPEN: 'app_open',
  APP_BACKGROUND: 'app_background',
  APP_FOREGROUND: 'app_foreground',
  APP_CRASH: 'app_crash',
  
  // Performance
  PERFORMANCE_METRIC: 'performance_metric',
  API_CALL: 'api_call',
  ERROR_OCCURRED: 'error_occurred',
};

// =============================================================================
// USER PROPERTIES
// =============================================================================
export const USER_PROPERTIES = {
  // Device Info
  DEVICE_ID: 'device_id',
  PLATFORM: 'platform',
  OS_VERSION: 'os_version',
  APP_VERSION: 'app_version',
  DEVICE_TYPE: 'device_type',
  
  // User Info
  USER_ID: 'user_id',
  USER_TYPE: 'user_type', // guest, host, admin
  SUBSCRIPTION_TIER: 'subscription_tier',
  REGISTRATION_DATE: 'registration_date',
  
  // Location
  COUNTRY: 'country',
  CITY: 'city',
  LANGUAGE: 'language',
  TIMEZONE: 'timezone',
  
  // Preferences
  NOTIFICATIONS_ENABLED: 'notifications_enabled',
  BIOMETRICS_ENABLED: 'biometrics_enabled',
  DARK_MODE: 'dark_mode',
};

// =============================================================================
// ANALYTICS REDUCER
// =============================================================================
const analyticsReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER_ID':
      return {
        ...state,
        userId: action.payload,
      };
    
    case 'SET_USER_PROPERTIES':
      return {
        ...state,
        userProperties: { ...state.userProperties, ...action.payload },
      };
    
    case 'ADD_EVENT':
      return {
        ...state,
        events: [...state.events, action.payload].slice(-1000), // Keep last 1000 events
      };
    
    case 'SET_SESSION_ID':
      return {
        ...state,
        sessionId: action.payload,
      };
    
    case 'SET_CONFIG':
      return {
        ...state,
        config: { ...state.config, ...action.payload },
      };
    
    case 'SET_ENABLED':
      return {
        ...state,
        enabled: action.payload,
      };
    
    case 'SET_OFFLINE_MODE':
      return {
        ...state,
        offlineMode: action.payload,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// ANALYTICS PROVIDER
// =============================================================================
export const AnalyticsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(analyticsReducer, {
    userId: null,
    sessionId: null,
    userProperties: {},
    events: [],
    config: {
      enabled: analyticsEnabled,
      debugMode: false,
      batchSize: 50,
      flushInterval: 30000, // 30 seconds
      maxRetries: 3,
      apiEndpoint: analyticsEndpoint,
    },
    enabled: analyticsEnabled,
    offlineMode: false,
  });

  const eventQueue = useRef([]);
  const flushTimeout = useRef(null);
  const initializedRef = useRef(false);
  const analyticsStatusLoggedRef = useRef(false);

  // Get device information (using Expo Constants for compatibility)
  const getDeviceInfo = useCallback(async () => {
    const deviceId = await AsyncStorage.getItem('device_unique_id') || 
      `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Store device ID if not already stored
    if (!await AsyncStorage.getItem('device_unique_id')) {
      await AsyncStorage.setItem('device_unique_id', deviceId);
    }

    const { width, height } = Dimensions.get('window');
    const systemName = Platform.OS === 'ios' ? 'iOS' : 'Android';
    const systemVersion = Platform.Version?.toString() || 'Unknown';
    const version = Constants.expoConfig?.version || '1.0.0';
    const buildNumber = Constants.expoConfig?.android?.versionCode?.toString() || 
                       Constants.expoConfig?.ios?.buildNumber || '1';
    const bundleId = Constants.expoConfig?.bundleIdentifier || 'com.josh.hearthbnb';

    return {
      [USER_PROPERTIES.DEVICE_ID]: deviceId,
      [USER_PROPERTIES.PLATFORM]: Platform.OS,
      [USER_PROPERTIES.OS_VERSION]: `${systemName} ${systemVersion}`,
      [USER_PROPERTIES.APP_VERSION]: version,
      [USER_PROPERTIES.DEVICE_TYPE]: getDeviceType(systemName, width, height),
      [USER_PROPERTIES.BUILD_NUMBER]: buildNumber,
      [USER_PROPERTIES.BUNDLE_ID]: bundleId,
    };
  }, []);

  // Get device type based on system name and screen dimensions
  const getDeviceType = (systemName, width, height) => {
    const name = systemName.toLowerCase();
    if (name.includes('iphone')) {
      // Check if it's a tablet (iPad)
      if (width > 500 || height > 500) return 'iPad';
      return 'iPhone';
    }
    if (name.includes('ipad')) return 'iPad';
    if (name.includes('android')) {
      // Check if it's a tablet based on screen size
      const smallestDimension = Math.min(width, height) / Platform.select({ ios: 1, default: 1 });
      if (smallestDimension >= 600) return 'Android Tablet';
      return 'Android Phone';
    }
    return 'Unknown';
  };

  // Generate session ID
  const generateSessionId = () => {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  };

  // Set user ID
  const setUserId = useCallback(async (userId) => {
    try {
      dispatch({ type: 'SET_USER_ID', payload: userId });
      await AsyncStorage.setItem('analytics_user_id', userId);
      
      // Update user properties
      dispatch({ type: 'SET_USER_PROPERTIES', payload: { [USER_PROPERTIES.USER_ID]: userId } });
    } catch (error) {
      console.error('Error setting user ID:', error);
    }
  }, []);

  // Set user properties
  const setUserProperties = useCallback((properties) => {
    dispatch({ type: 'SET_USER_PROPERTIES', payload: properties });
  }, []);

  // Track event
  const trackEvent = useCallback((eventName, properties = {}) => {
    if (!state.enabled || state.offlineMode || !state.config.enabled || !state.config.apiEndpoint) return;

    const event = {
      event_name: eventName,
      timestamp: Date.now(),
      session_id: state.sessionId,
      user_id: state.userId,
      properties: {
        ...state.userProperties,
        ...properties,
      },
    };

    // Add to queue
    eventQueue.current.push(event);
    dispatch({ type: 'ADD_EVENT', payload: event });

    // Debug logging
    if (state.config.debugMode) {
      console.log('Analytics Event:', event);
    }

    // Periodic flushing handles delivery when an analytics endpoint is configured.
  }, [state.enabled, state.offlineMode, state.sessionId, state.userId, state.userProperties, state.config.debugMode, state.config.enabled, state.config.apiEndpoint]);

  // Track screen view
  const trackScreenView = useCallback((screenName, properties = {}) => {
    trackEvent(EVENT_TYPES.SCREEN_VIEW, {
      screen_name: screenName,
      ...properties,
    });
  }, [trackEvent]);

  // Track user action
  const trackUserAction = useCallback((action, properties = {}) => {
    trackEvent(EVENT_TYPES.BUTTON_CLICK, {
      action_name: action,
      ...properties,
    });
  }, [trackEvent]);

  // Track form submission
  const trackFormSubmission = useCallback((formName, properties = {}) => {
    trackEvent(EVENT_TYPES.FORM_SUBMIT, {
      form_name: formName,
      ...properties,
    });
  }, [trackEvent]);

  // Track search
  const trackSearch = useCallback((query, filters = {}, results = {}) => {
    trackEvent(EVENT_TYPES.SEARCH, {
      search_query: query,
      search_filters: filters,
      search_results_count: results.count || 0,
      ...results,
    });
  }, [trackEvent]);

  // Track booking funnel
  const trackBookingFunnel = useCallback((step, properties = {}) => {
    const eventName = step === 'initiate' ? EVENT_TYPES.BOOKING_INITIATE : EVENT_TYPES.BOOKING_COMPLETE;
    trackEvent(eventName, {
      booking_step: step,
      funnel_name: 'booking',
      ...properties,
    });
  }, [trackEvent]);

  // Track payment funnel
  const trackPaymentFunnel = useCallback((step, properties = {}) => {
    const eventName = step === 'initiate' ? EVENT_TYPES.PAYMENT_INITIATE : EVENT_TYPES.PAYMENT_COMPLETE;
    trackEvent(eventName, {
      payment_step: step,
      funnel_name: 'payment',
      ...properties,
    });
  }, [trackEvent]);

  // Track property interactions
  const trackPropertyInteraction = useCallback((action, propertyId, properties = {}) => {
    const eventName = `property_${action}`;
    trackEvent(eventName, {
      property_id: propertyId,
      interaction_type: action,
      ...properties,
    });
  }, [trackEvent]);

  // Track performance metrics
  const trackPerformance = useCallback((metricName, value, properties = {}) => {
    trackEvent(EVENT_TYPES.PERFORMANCE_METRIC, {
      metric_name: metricName,
      metric_value: value,
      ...properties,
    });
  }, [trackEvent]);

  // Track API calls
  const trackApiCall = useCallback((endpoint, method, statusCode, duration, properties = {}) => {
    trackEvent(EVENT_TYPES.API_CALL, {
      api_endpoint: endpoint,
      api_method: method,
      status_code: statusCode,
      duration_ms: duration,
      ...properties,
    });
  }, [trackEvent]);

  // Track errors
  const trackError = useCallback((error, context = {}) => {
    trackEvent(EVENT_TYPES.ERROR_OCCURRED, {
      error_message: error.message || error,
      error_stack: error.stack,
      error_context: context,
    });
  }, [trackEvent]);

  // Flush events to server
  const flushEvents = useCallback(async () => {
    if (
      eventQueue.current.length === 0 ||
      state.offlineMode ||
      !state.enabled ||
      !state.config.enabled ||
      !state.config.apiEndpoint
    ) {
      return;
    }

    const events = [...eventQueue.current];
    eventQueue.current = [];

    try {
      const response = await fetch(state.config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          events,
          app_version: state.userProperties[USER_PROPERTIES.APP_VERSION],
          device_id: state.userProperties[USER_PROPERTIES.DEVICE_ID],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

    } catch (error) {
      if (__DEV__) {
        console.warn('Analytics flush skipped:', error?.message || error);
      }
      
      // Retry logic could be implemented here
      if (eventQueue.current.length < state.config.maxRetries * state.config.batchSize) {
        eventQueue.current.unshift(...events);
      }
    }
  }, [state.config.apiEndpoint, state.config.enabled, state.config.maxRetries, state.config.batchSize, state.enabled, state.offlineMode, state.userProperties]);

  // Start periodic flush
  const startPeriodicFlush = useCallback(() => {
    if (!state.enabled || !state.config.enabled || !state.config.apiEndpoint) return;

    if (flushTimeout.current) {
      clearTimeout(flushTimeout.current);
    }

    flushTimeout.current = setTimeout(() => {
      flushEvents();
      startPeriodicFlush();
    }, state.config.flushInterval);
  }, [flushEvents, state.config.apiEndpoint, state.config.enabled, state.config.flushInterval, state.enabled]);

  // Initialize analytics
  const initializeAnalytics = useCallback(async () => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    try {
      // Generate session ID
      const sessionId = generateSessionId();
      dispatch({ type: 'SET_SESSION_ID', payload: sessionId });

      // Set device properties
      const deviceInfo = await getDeviceInfo();
      dispatch({ type: 'SET_USER_PROPERTIES', payload: deviceInfo });

      if (analyticsEnabled) {
        // Track app open
        eventQueue.current.push({
          event_name: EVENT_TYPES.APP_OPEN,
          timestamp: Date.now(),
          session_id: sessionId,
          user_id: null,
          properties: {
            ...deviceInfo,
            session_id: sessionId,
          },
        });

        dispatch({ type: 'ADD_EVENT', payload: {
          event_name: EVENT_TYPES.APP_OPEN,
          timestamp: Date.now(),
          session_id: sessionId,
          user_id: null,
          properties: {
            ...deviceInfo,
            session_id: sessionId,
          },
        } });

        // Start periodic flush
        startPeriodicFlush();
      }

      // Load user ID from storage
      const storedUserId = await AsyncStorage.getItem('analytics_user_id');
      if (storedUserId) {
        dispatch({ type: 'SET_USER_ID', payload: storedUserId });
      }

      if (!analyticsStatusLoggedRef.current) {
        console.log(analyticsEnabled ? 'Analytics initialized' : 'Analytics disabled: no endpoint configured');
        analyticsStatusLoggedRef.current = true;
      }
    } catch (error) {
      initializedRef.current = false;
      console.error('Error initializing analytics:', error);
    }
  }, [getDeviceInfo, startPeriodicFlush]);

  // Enable/disable analytics
  const setEnabled = useCallback((enabled) => {
    dispatch({ type: 'SET_ENABLED', payload: enabled });
  }, []);

  // Set offline mode
  const setOfflineMode = useCallback((offlineMode) => {
    dispatch({ type: 'SET_OFFLINE_MODE', payload: offlineMode });
  }, []);

  // Update config
  const updateConfig = useCallback((config) => {
    dispatch({ type: 'SET_CONFIG', payload: config });
  }, []);

  // Get analytics summary
  const getAnalyticsSummary = useCallback(() => {
    const now = Date.now();
    const last24Hours = state.events.filter(event => now - event.timestamp < 24 * 60 * 60 * 1000);
    
    const summary = {
      totalEvents: state.events.length,
      last24HoursEvents: last24Hours.length,
      uniqueScreens: new Set(last24Hours.map(e => e.properties.screen_name)).size,
      uniqueUsers: new Set(last24Hours.map(e => e.user_id).size),
      topEvents: getTopEvents(last24Hours),
      averageSessionDuration: calculateAverageSessionDuration(last24Hours),
    };

    return summary;
  }, [state.events]);

  // Get top events
  const getTopEvents = (events) => {
    const eventCounts = {};
    events.forEach(event => {
      eventCounts[event.event_name] = (eventCounts[event.event_name] || 0) + 1;
    });

    return Object.entries(eventCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
  };

  // Calculate average session duration
  const calculateAverageSessionDuration = (events) => {
    const sessionDurations = {};
    
    events.forEach(event => {
      const sessionId = event.session_id;
      if (!sessionDurations[sessionId]) {
        sessionDurations[sessionId] = { start: event.timestamp, end: event.timestamp };
      } else {
        sessionDurations[sessionId].end = event.timestamp;
      }
    });

    const durations = Object.values(sessionDurations)
      .map(session => session.end - session.start)
      .filter(duration => duration > 0);

    if (durations.length === 0) return 0;
    return durations.reduce((sum, duration) => sum + duration, 0) / durations.length;
  };

  // Initialize
  useEffect(() => {
    initializeAnalytics();
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (flushTimeout.current) {
        clearTimeout(flushTimeout.current);
      }
    };
  }, []);

  const value = {
    ...state,
    setUserId,
    setUserProperties,
    trackEvent,
    trackScreenView,
    trackUserAction,
    trackFormSubmission,
    trackSearch,
    trackBookingFunnel,
    trackPaymentFunnel,
    trackPropertyInteraction,
    trackPerformance,
    trackApiCall,
    trackError,
    flushEvents,
    setEnabled,
    setOfflineMode,
    updateConfig,
    getAnalyticsSummary,
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};

// =============================================================================
// USE ANALYTICS HOOK
// =============================================================================
export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

// =============================================================================
// ANALYTICS HOOKS FOR COMMON USE
// =============================================================================
export const useScreenTracking = (screenName) => {
  const { trackScreenView } = useAnalytics();

  useEffect(() => {
    trackScreenView(screenName);
  }, [screenName, trackScreenView]);
};

export const usePerformanceTracking = () => {
  const { trackPerformance } = useAnalytics();

  const trackPageLoad = useCallback((startTime) => {
    const loadTime = Date.now() - startTime;
    trackPerformance('page_load_time', loadTime);
  }, [trackPerformance]);

  const trackApiCall = useCallback((endpoint, method, statusCode, startTime) => {
    const duration = Date.now() - startTime;
    trackPerformance('api_call_duration', duration);
  }, [trackPerformance]);

  return { trackPageLoad, trackApiCall };
};

export const useFunnelTracking = (funnelName) => {
  const { trackEvent } = useAnalytics();

  const trackFunnelStep = useCallback((step, properties = {}) => {
    trackEvent(`${funnelName}_${step}`, {
      funnel_name: funnelName,
      funnel_step: step,
      ...properties,
    });
  }, [trackEvent, funnelName]);

  return { trackFunnelStep };
};

// =============================================================================
// ANALYTICS DASHBOARD COMPONENT
// =============================================================================
export const AnalyticsDashboard = ({ style }) => {
  const { getAnalyticsSummary, enabled, setEnabled } = useAnalytics();
  const [summary, setSummary] = useState(null);

  // Update summary when analytics data changes, using a timeout to avoid synchronous updates
  useEffect(() => {
    const updateSummary = () => {
      const data = getAnalyticsSummary();
      setSummary(data);
    };

    // Use setTimeout to defer the state update and avoid cascading renders
    const timeoutId = setTimeout(updateSummary, 0);
    
    return () => clearTimeout(timeoutId);
  }, [getAnalyticsSummary]);

  if (!enabled) {
    return (
      <View style={[styles.dashboardContainer, style]}>
        <Text style={styles.dashboardTitle}>Analytics Disabled</Text>
        <Text style={styles.dashboardDescription}>
          Enable analytics to see user behavior and app performance metrics.
        </Text>
        <TouchableOpacity 
          style={styles.enableButton}
          onPress={() => setEnabled(true)}
        >
          <Text style={styles.enableButtonText}>Enable Analytics</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!summary) {
    return (
      <View style={[styles.dashboardContainer, style]}>
        <Text style={styles.loadingText}>Loading analytics data...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.dashboardContainer, style]}>
      <Text style={styles.dashboardTitle}>Analytics Dashboard</Text>
      
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{summary.totalEvents}</Text>
          <Text style={styles.summaryLabel}>Total Events</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{summary.last24HoursEvents}</Text>
          <Text style={styles.summaryLabel}>Last 24 Hours</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{summary.uniqueScreens}</Text>
          <Text style={styles.summaryLabel}>Unique Screens</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{summary.uniqueUsers}</Text>
          <Text style={styles.summaryLabel}>Unique Users</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Events (Last 24 Hours)</Text>
        {summary.topEvents.map((event, index) => (
          <View key={index} style={styles.eventRow}>
            <Text style={styles.eventName}>{event.name}</Text>
            <Text style={styles.eventCount}>{event.count}</Text>
          </View>
        ))}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance</Text>
        <Text style={styles.performanceText}>
          Average Session Duration: {Math.round(summary.averageSessionDuration / 1000)}s
        </Text>
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  dashboardContainer: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    marginVertical: 8,
  },
  dashboardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 8,
  },
  dashboardDescription: {
    fontSize: 16,
    color: Colors.gray700,
    marginBottom: 20,
    lineHeight: 24,
  },
  enableButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  enableButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 16,
    color: Colors.gray700,
    textAlign: 'center',
    paddingVertical: 40,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.gray50,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.gray700,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 12,
  },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  eventName: {
    fontSize: 16,
    color: Colors.gray900,
  },
  eventCount: {
    fontSize: 16,
    color: Colors.gray700,
    fontWeight: '500',
  },
  performanceText: {
    fontSize: 16,
    color: Colors.gray900,
    marginBottom: 8,
  },
});

export default AnalyticsProvider;
