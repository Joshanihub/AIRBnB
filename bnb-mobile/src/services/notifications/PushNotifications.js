/**
 * Push Notifications Service - Expo Notifications
 * Compatible with Expo Go and production builds
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import {
  Platform,
  Alert,
  Linking,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';import { Colors } from '../../constants/colors';

import { 
  Bell, 
  BellOff, 
  Settings, 
  CheckCircle, 
  XCircle,
  Home,
  Calendar,
  MessageSquare,
  CreditCard,
  User,
  MapPin,
  Star,
} from 'lucide-react-native';

// =============================================================================
// NOTIFICATION CONTEXT
// =============================================================================
const NotificationContext = createContext();

// =============================================================================
// NOTIFICATION TYPES
// =============================================================================
export const NOTIFICATION_TYPES = {
  PUSH: 'push',
  LOCAL: 'local',
  SCHEDULED: 'scheduled',
};

export const NOTIFICATION_CATEGORIES = {
  BOOKING: 'booking',
  MESSAGE: 'message',
  PAYMENT: 'payment',
  PROMOTION: 'promotion',
  SYSTEM: 'system',
  REMINDER: 'reminder',
};

// =============================================================================
// REDUCER
// =============================================================================
const notificationReducer = (state, action) => {
  switch (action.type) {
    case 'SET_PERMISSION_STATUS':
      return { ...state, permissionStatus: action.payload };
    case 'SET_TOKEN':
      return { ...state, token: action.payload };
    case 'SET_INITIALIZED':
      return { ...state, initialized: action.payload };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [...state.notifications, action.payload] };
    case 'REMOVE_NOTIFICATION':
      return { 
        ...state, 
        notifications: state.notifications.filter(n => n.id !== action.payload) 
      };
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
};

// =============================================================================
// NOTIFICATION PROVIDER
// =============================================================================
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, {
    initialized: false,
    permissionStatus: null,
    token: null,
    notifications: [],
    settings: {
      soundEnabled: true,
      vibrationEnabled: true,
      bookingNotifications: true,
      messageNotifications: true,
      promotionNotifications: false,
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00',
      },
    },
    error: null,
  });

  // Configure notification handler
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: state.settings.soundEnabled,
        shouldSetBadge: true,
      }),
    });
  }, [state.settings.soundEnabled]);

  // Request notification permission
  const requestNotificationPermission = useCallback(async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting permission:', error);
      return false;
    }
  }, []);

  // Get Expo push token
  const getExpoPushToken = useCallback(async () => {
    try {
      // Check if we have a valid project configuration
      const projectId = Constants?.expoConfig?.extra?.eas?.projectId;
      if (!projectId || projectId === 'your-project-id-here' || projectId === '00000000-0000-0000-0000-000000000000') {
        console.log('Push notifications: No valid projectId configured, skipping token generation');
        return null;
      }
      
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: projectId
      });
      return token.data;
    } catch (error) {
      console.log('Error getting Expo push token:', error.message);
      return null;
    }
  }, []);

  // Send token to server
  const sendTokenToServer = useCallback(async (token) => {
    try {
      // In production, send to your backend
      console.log('Expo Push Token:', token);
      // await api.registerDeviceToken(token);
    } catch (error) {
      console.error('Error sending token to server:', error);
    }
  }, []);

  // Initialize notifications
  const initializeNotifications = useCallback(async () => {
    try {
      // Request permission
      const hasPermission = await requestNotificationPermission();
      dispatch({ type: 'SET_PERMISSION_STATUS', payload: hasPermission });

      if (hasPermission) {
        // Get Expo push token
        const expoToken = await getExpoPushToken();
        if (expoToken) {
          dispatch({ type: 'SET_TOKEN', payload: expoToken });
          await sendTokenToServer(expoToken);
        }
      }

      dispatch({ type: 'SET_INITIALIZED', payload: true });
    } catch (error) {
      console.error('Error initializing notifications:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [requestNotificationPermission, getExpoPushToken, sendTokenToServer]);

  // Send local notification
  const sendLocalNotification = useCallback(async (notification) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
          sound: state.settings.soundEnabled ? 'default' : undefined,
        },
        trigger: null, // Show immediately
      });

      // Add to local notifications list
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          id: Date.now().toString(),
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
          timestamp: Date.now(),
          category: notification.category || 'default',
        },
      });
    } catch (error) {
      console.error('Error sending local notification:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [state.settings.soundEnabled]);

  // Schedule notification
  const scheduleNotification = useCallback(async (notification, trigger) => {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
          sound: state.settings.soundEnabled ? 'default' : undefined,
        },
        trigger,
      });

      return identifier;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return null;
    }
  }, [state.settings.soundEnabled]);

  // Cancel notification
  const cancelNotification = useCallback(async (identifier) => {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }, []);

  // Handle notification press
  const handleNotificationPress = useCallback(async (notification) => {
    const { data } = notification;
    
    if (data?.deepLink) {
      // Handle deep link
      try {
        await Linking.openURL(data.deepLink);
      } catch (error) {
        console.error('Error opening deep link:', error);
      }
    } else if (data?.category) {
      // Handle category-specific navigation
      switch (data.category) {
        case NOTIFICATION_CATEGORIES.BOOKING:
          // Navigate to booking details
          console.log('Navigate to booking:', data.bookingId);
          break;
        case NOTIFICATION_CATEGORIES.MESSAGE:
          // Navigate to messages
          console.log('Navigate to messages');
          break;
        case NOTIFICATION_CATEGORIES.PAYMENT:
          // Navigate to payment
          console.log('Navigate to payment:', data.paymentId);
          break;
        default:
          // Navigate to home
          console.log('Navigate to home');
      }
    }
  }, []);

  // Update settings
  const updateSettings = useCallback((newSettings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: newSettings });
  }, []);

  // Clear all notifications
  const clearAllNotifications = useCallback(() => {
    dispatch({ type: 'CLEAR_NOTIFICATIONS' });
  }, []);

  // Remove notification
  const removeNotification = useCallback((id) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
  }, []);

  // Initialize on mount
  useEffect(() => {
    initializeNotifications();
  }, [initializeNotifications]);

  // Listen for notification presses
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification pressed:', response.notification);
      handleNotificationPress(response.notification);
    });

    return () => subscription.remove();
  }, [handleNotificationPress]);

  const value = {
    ...state,
    initializeNotifications,
    requestNotificationPermission,
    sendLocalNotification,
    scheduleNotification,
    cancelNotification,
    updateSettings,
    clearAllNotifications,
    removeNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// =============================================================================
// HOOK
// =============================================================================
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// =============================================================================
// NOTIFICATION SETTINGS COMPONENT
// =============================================================================
export const NotificationSettings = ({ style }) => {
  const {
    permissionStatus,
    settings,
    requestNotificationPermission,
    updateSettings,
  } = useNotifications();

  const handleToggleSetting = (key, value) => {
    updateSettings({ [key]: value });
  };

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      Alert.alert('Success', 'Notifications enabled successfully!');
    } else {
      Alert.alert('Permission Denied', 'Please enable notifications in your device settings.');
    }
  };

  return (
    <View style={[styles.settingsContainer, style]}>
      <View style={styles.settingsHeader}>
        <Bell size={24} color={Colors.info} />
        <Text style={styles.settingsTitle}>Notifications</Text>
      </View>

      {!permissionStatus ? (
        <View style={styles.permissionContainer}>
          <BellOff size={48} color="#ccc" />
          <Text style={styles.permissionText}>
            Enable notifications to stay updated with bookings, messages, and important updates.
          </Text>
          <TouchableOpacity
            style={styles.enableButton}
            onPress={handleRequestPermission}
          >
            <Text style={styles.enableButtonText}>Enable Notifications</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.settingsOptions}>
          <View style={styles.settingOption}>
            <View style={styles.settingInfo}>
              <Bell size={20} color={Colors.gray700} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Sound</Text>
                <Text style={styles.settingDescription}>Play sound for notifications</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                settings.soundEnabled && styles.toggleButtonEnabled
              ]}
              onPress={() => handleToggleSetting('soundEnabled', !settings.soundEnabled)}
            >
              <Text style={[
                styles.toggleButtonText,
                settings.soundEnabled && styles.toggleButtonTextEnabled
              ]}>
                {settings.soundEnabled ? 'On' : 'Off'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingOption}>
            <View style={styles.settingInfo}>
              <MessageSquare size={20} color={Colors.gray700} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Bookings</Text>
                <Text style={styles.settingDescription}>Booking updates and reminders</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                settings.bookingNotifications && styles.toggleButtonEnabled
              ]}
              onPress={() => handleToggleSetting('bookingNotifications', !settings.bookingNotifications)}
            >
              <Text style={[
                styles.toggleButtonText,
                settings.bookingNotifications && styles.toggleButtonTextEnabled
              ]}>
                {settings.bookingNotifications ? 'On' : 'Off'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingOption}>
            <View style={styles.settingInfo}>
              <MessageSquare size={20} color={Colors.gray700} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Messages</Text>
                <Text style={styles.settingDescription}>New messages and replies</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                settings.messageNotifications && styles.toggleButtonEnabled
              ]}
              onPress={() => handleToggleSetting('messageNotifications', !settings.messageNotifications)}
            >
              <Text style={[
                styles.toggleButtonText,
                settings.messageNotifications && styles.toggleButtonTextEnabled
              ]}>
                {settings.messageNotifications ? 'On' : 'Off'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingOption}>
            <View style={styles.settingInfo}>
              <Star size={20} color={Colors.gray700} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Promotions</Text>
                <Text style={styles.settingDescription}>Special offers and promotions</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                settings.promotionNotifications && styles.toggleButtonEnabled
              ]}
              onPress={() => handleToggleSetting('promotionNotifications', !settings.promotionNotifications)}
            >
              <Text style={[
                styles.toggleButtonText,
                settings.promotionNotifications && styles.toggleButtonTextEnabled
              ]}>
                {settings.promotionNotifications ? 'On' : 'Off'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  settingsContainer: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    marginVertical: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginLeft: 12,
  },
  permissionContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  permissionText: {
    fontSize: 16,
    color: Colors.gray700,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  enableButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  enableButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  settingsOptions: {
    gap: 16,
  },
  settingOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.gray900,
  },
  settingDescription: {
    fontSize: 14,
    color: Colors.gray700,
    marginTop: 2,
  },
  toggleButton: {
    backgroundColor: Colors.gray200,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    minWidth: 60,
    alignItems: 'center',
  },
  toggleButtonEnabled: {
    backgroundColor: Colors.info,
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray700,
  },
  toggleButtonTextEnabled: {
    color: Colors.white,
  },
});

export default NotificationProvider;
