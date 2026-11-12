/**
 * Simple Push Notifications - Expo Go Compatible
 * Basic notification system using Expo Notifications only
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Platform, Alert, Linking } from 'react-native';

// Safely import expo-notifications with fallback
let Notifications = null;
let Constants = null;

try {
  Notifications = require('expo-notifications');
  Constants = require('expo-constants');
  
  // Configure notifications if available
  if (Notifications?.setNotificationHandler) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }
} catch (error) {
  console.warn('Expo Notifications not available in this environment:', error.message);
}

// Initial state
const initialState = {
  initialized: false,
  permissionGranted: false,
  pushToken: null,
  notifications: [],
  error: null,
  loading: false,
};

// Action types
const actionTypes = {
  SET_INITIALIZED: 'SET_INITIALIZED',
  SET_PERMISSION_GRANTED: 'SET_PERMISSION_GRANTED',
  SET_PUSH_TOKEN: 'SET_PUSH_TOKEN',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',
  SET_ERROR: 'SET_ERROR',
  SET_LOADING: 'SET_LOADING',
};

// Reducer
const notificationReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_INITIALIZED:
      return { ...state, initialized: action.payload };
    case actionTypes.SET_PERMISSION_GRANTED:
      return { ...state, permissionGranted: action.payload };
    case actionTypes.SET_PUSH_TOKEN:
      return { ...state, pushToken: action.payload };
    case actionTypes.ADD_NOTIFICATION:
      return { 
        ...state, 
        notifications: [action.payload, ...state.notifications].slice(0, 50) // Keep last 50
      };
    case actionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload)
      };
    case actionTypes.CLEAR_NOTIFICATIONS:
      return { ...state, notifications: [] };
    case actionTypes.SET_ERROR:
      return { ...state, error: action.payload };
    case actionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

// Create context
const NotificationContext = createContext();

// Provider component
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  // Handle notification response/tap
  const handleNotificationResponse = useCallback((response) => {
    const { data } = response.notification.request.content;
    
    if (data?.url) {
      Linking.openURL(data.url);
    } else if (data?.screen) {
      // Navigate to specific screen
      console.log('Navigate to screen:', data.screen);
    } else {
      console.log('Notification tapped:', response);
    }
  }, []);

  // Initialize notifications
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });

        // Check if Notifications is available
        if (!Notifications) {
          console.log('Notifications not available in this environment');
          dispatch({ type: 'SET_ERROR', payload: 'Notifications not available' });
          dispatch({ type: 'SET_INITIALIZED', payload: true });
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }

        // Request permissions
        const { status } = await Notifications.requestPermissionsAsync();
        dispatch({ type: 'SET_PERMISSION_GRANTED', payload: status === 'granted' });

        // Get push token - handle Expo Go limitations
        if (status === 'granted') {
          try {
            const projectId =
              process.env.EXPO_PUBLIC_EAS_PROJECT_ID ||
              Constants?.expoConfig?.extra?.eas?.projectId ||
              Constants?.easConfig?.projectId;

            if (projectId) {
              const token = await Notifications.getExpoPushTokenAsync({ projectId });
              dispatch({ type: 'SET_PUSH_TOKEN', payload: token.data });
              console.log('Expo Push Token:', token.data);
            } else {
              console.log('Push notifications: no EAS project id configured, skipping remote token registration');
            }
          } catch (tokenError) {
            // Handle Expo Go SDK 53+ limitations
            if (tokenError.message?.includes('Expo Go') || tokenError.message?.includes('push notifications')) {
              console.log('Push notifications not available in Expo Go - using development build');
              dispatch({ type: 'SET_ERROR', payload: 'Push notifications require development build, not Expo Go' });
            } else {
              throw tokenError;
            }
          }
        }

        // Set up notification listeners
        const notificationListener = Notifications.addNotificationReceivedListener(notification => {
          dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
        });

        const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
          handleNotificationResponse(response);
        });

        dispatch({ type: 'SET_INITIALIZED', payload: true });

        return () => {
          notificationListener.remove();
          responseListener.remove();
        };
      } catch (error) {
        console.error('Error initializing notifications:', error);
        dispatch({ type: 'SET_ERROR', payload: error.message });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeNotifications();
  }, [handleNotificationResponse]);

  // Send local notification
  const sendLocalNotification = useCallback(async (title, body, data = {}) => {
    if (!Notifications) {
      console.warn('Notifications not available');
      return;
    }
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
        },
        trigger: null, // Show immediately
      });
    } catch (error) {
      console.error('Error sending local notification:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, []);

  // Schedule notification
  const scheduleNotification = useCallback(async (title, body, trigger, data = {}) => {
    if (!Notifications) {
      console.warn('Notifications not available');
      return null;
    }
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
        },
        trigger,
      });
      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return null;
    }
  }, []);

  // Cancel notification
  const cancelNotification = useCallback(async (notificationId) => {
    if (!Notifications) return;
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }, []);

  // Clear all notifications
  const clearAllNotifications = useCallback(async () => {
    if (!Notifications) {
      dispatch({ type: 'CLEAR_NOTIFICATIONS' });
      return;
    }
    try {
      await Notifications.dismissAllNotificationsAsync();
      dispatch({ type: 'CLEAR_NOTIFICATIONS' });
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }, []);

  // Get notification badge count
  const getBadgeCount = useCallback(() => {
    return state.notifications.length;
  }, [state.notifications]);

  const value = {
    ...state,
    sendLocalNotification,
    scheduleNotification,
    cancelNotification,
    clearAllNotifications,
    getBadgeCount,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Hook to use notifications
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
