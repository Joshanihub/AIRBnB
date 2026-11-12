/**
 * Real-time Notifications System - World-class notification management
 * Push notifications, in-app notifications, and real-time updates
 */

import React, { createContext, useContext, useReducer, useEffect, useRef, useState, useCallback } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  Alert,
  Vibration,
  StatusBar,
  ScrollView,
} from 'react-native';
import { 
  Bell, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  XCircle,
  ChevronRight,
  Settings,
} from 'lucide-react-native';

// =============================================================================
// NOTIFICATION CONTEXT
// =============================================================================
const NotificationContext = createContext();

// =============================================================================
// NOTIFICATION TYPES
// =============================================================================
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
  BOOKING: 'booking',
  MESSAGE: 'message',
  PAYMENT: 'payment',
  SYSTEM: 'system',
};

// =============================================================================
// NOTIFICATION REDUCER
// =============================================================================
const notificationReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      };
    
    case 'REMOVE_NOTIFICATION':
      const updatedNotifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
      const removedNotification = state.notifications.find(
        notification => notification.id === action.payload
      );
      
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: removedNotification?.unread 
          ? state.unreadCount - 1 
          : state.unreadCount,
      };
    
    case 'MARK_AS_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, unread: false }
            : notification
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    
    case 'MARK_ALL_AS_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification => ({
          ...notification,
          unread: false,
        })),
        unreadCount: 0,
      };
    
    case 'CLEAR_ALL':
      return {
        ...state,
        notifications: [],
        unreadCount: 0,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// NOTIFICATION PROVIDER
// =============================================================================
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, {
    notifications: [],
    unreadCount: 0,
  });

  const notificationQueue = useRef([]);
  const isProcessingQueue = useRef(false);

  // Add notification
  const addNotification = useCallback((notification) => {
    const id = Date.now().toString();
    const newNotification = {
      id,
      unread: true,
      timestamp: new Date().toISOString(),
      ...notification,
    };

    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: newNotification,
    });

    // Auto-remove after timeout
    if (notification.autoRemove !== false) {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
      }, notification.duration || 5000);
    }

    // Vibrate for important notifications
    if (notification.vibrate !== false) {
      Vibration.vibrate(notification.vibrationPattern || [0, 200, 100, 200]);
    }

    // Show status bar notification on Android
    if (Platform.OS === 'android' && notification.showInStatusBar !== false) {
      StatusBar.setBarStyle(notification.type === 'error' ? 'light-content' : 'dark-content');
    }

    return id;
  }, []);

  // Remove notification
  const removeNotification = useCallback((id) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
  }, []);

  // Mark as read
  const markAsRead = useCallback((id) => {
    dispatch({ type: 'MARK_AS_READ', payload: id });
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(() => {
    dispatch({ type: 'MARK_ALL_AS_READ' });
  }, []);

  // Clear all notifications
  const clearAll = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  // Process notification queue
  const processQueueRef = useRef(null);
  
  useEffect(() => {
    processQueueRef.current = () => {
      if (isProcessingQueue.current || notificationQueue.current.length === 0) {
        return;
      }

      isProcessingQueue.current = true;
      const notification = notificationQueue.current.shift();
      
      addNotification(notification);
      
      setTimeout(() => {
        isProcessingQueue.current = false;
        processQueueRef.current?.();
      }, 300);
    };
  }, [addNotification]);

  const processQueue = useCallback(() => {
    processQueueRef.current?.();
  }, []);

  // Queue notification (for rate limiting)
  const queueNotification = useCallback((notification) => {
    notificationQueue.current.push(notification);
    processQueue();
  }, [processQueue]);

  // Convenience methods
  const success = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.SUCCESS,
      title,
      message,
      icon: CheckCircle,
      color: Colors.success,
      ...options,
    });
  }, [addNotification]);

  const error = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.ERROR,
      title,
      message,
      icon: XCircle,
      color: Colors.error,
      ...options,
    });
  }, [addNotification]);

  const warning = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.WARNING,
      title,
      message,
      icon: AlertCircle,
      color: Colors.warning,
      ...options,
    });
  }, [addNotification]);

  const info = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.INFO,
      title,
      message,
      icon: Info,
      color: Colors.info,
      ...options,
    });
  }, [addNotification]);

  const booking = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.BOOKING,
      title,
      message,
      icon: Bell,
      color: '#8B5CF6',
      priority: 'high',
      ...options,
    });
  }, [addNotification]);

  const message = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.MESSAGE,
      title,
      message,
      icon: Bell,
      color: '#06B6D4',
      ...options,
    });
  }, [addNotification]);

  const payment = useCallback((title, message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.PAYMENT,
      title,
      message,
      icon: CheckCircle,
      color: '#10B981',
      priority: 'high',
      ...options,
    });
  }, [addNotification]);

  const value = {
    ...state,
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    queueNotification,
    success,
    error,
    warning,
    info,
    booking,
    message,
    payment,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// =============================================================================
// USE NOTIFICATIONS HOOK
// =============================================================================
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// =============================================================================
// NOTIFICATION ITEM COMPONENT
// =============================================================================
const NotificationItem = ({ notification, onRemove, onPress }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [opacity, setOpacity] = useState(0);
  const [translateY, setTranslateY] = useState(-20);

  useEffect(() => {
    // Animate in
    const timer1 = setTimeout(() => {
      setOpacity(1);
      setTranslateY(0);
    }, 50);

    return () => clearTimeout(timer1);
  }, []);

  const handleRemove = () => {
    // Animate out
    setOpacity(0);
    setTranslateY(-20);
    
    const timer = setTimeout(() => {
      setIsVisible(false);
      onRemove?.();
    }, 300);

    return () => clearTimeout(timer);
  };

  const Icon = notification.icon || Bell;

  if (!isVisible) return null;

  return (
    <View 
      style={[
        styles.notificationItem,
        {
          opacity,
          transform: [{ translateY }],
        }
      ]}
    >
      <TouchableOpacity
        style={styles.notificationContent}
        onPress={() => onPress?.(notification)}
        activeOpacity={0.8}
      >
        <View style={[styles.notificationIcon, { backgroundColor: notification.color }]}>
          <Icon size={20} color="white" />
        </View>
        
        <View style={styles.notificationBody}>
          <Text style={styles.notificationTitle}>{notification.title}</Text>
          {notification.message && (
            <Text style={styles.notificationMessage}>{notification.message}</Text>
          )}
          <Text style={styles.notificationTime}>
            {formatTime(notification.timestamp)}
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.notificationClose}
          onPress={handleRemove}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <X size={16} color={Colors.gray700} />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

// =============================================================================
// NOTIFICATION LIST COMPONENT
// =============================================================================
export const NotificationList = ({ style, onNotificationPress }) => {
  const { notifications, removeNotification, markAsRead, clearAll } = useNotifications();

  const handleNotificationPress = (notification) => {
    markAsRead(notification.id);
    onNotificationPress?.(notification);
  };

  return (
    <View style={[styles.notificationList, style]}>
      <View style={styles.notificationHeader}>
        <Text style={styles.notificationHeaderTitle}>Notifications</Text>
        {notifications.length > 0 && (
          <TouchableOpacity style={styles.clearAllButton} onPress={clearAll}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {notifications.length === 0 ? (
        <View style={styles.emptyNotifications}>
          <Bell size={48} color="#CCC" />
          <Text style={styles.emptyText}>No notifications</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {notifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRemove={() => removeNotification(notification.id)}
              onPress={handleNotificationPress}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

// =============================================================================
// NOTIFICATION BADGE COMPONENT
// =============================================================================
export const NotificationBadge = ({ style, onPress }) => {
  const { unreadCount } = useNotifications();

  return (
    <TouchableOpacity style={[styles.notificationBadge, style]} onPress={onPress}>
      <Bell size={24} color={Colors.gray900} />
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// =============================================================================
// TOAST NOTIFICATION COMPONENT
// =============================================================================
export const ToastNotification = ({ notification, onRemove }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [opacity, setOpacity] = useState(0);
  const [translateY, setTranslateY] = useState(100);

  useEffect(() => {
    // Animate in
    const timer1 = setTimeout(() => {
      setOpacity(1);
      setTranslateY(0);
    }, 50);

    // Auto-animate out
    const timer2 = setTimeout(() => {
      setOpacity(0);
      setTranslateY(100);
      
      const timer3 = setTimeout(() => {
        setIsVisible(false);
        onRemove?.();
      }, 300);

      return () => clearTimeout(timer3);
    }, notification.duration || 3000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [notification.duration, onRemove]);

  const Icon = notification.icon || Bell;

  if (!isVisible) return null;

  return (
    <View 
      style={[
        styles.toast, 
        styles[`toast${notification.type}`],
        {
          opacity,
          transform: [{ translateY }],
        }
      ]}
    >
      <View style={styles.toastContent}>
        <View style={[styles.toastIcon, { backgroundColor: notification.color }]}>
          <Icon size={20} color="white" />
        </View>
        <View style={styles.toastBody}>
          <Text style={styles.toastTitle}>{notification.title}</Text>
          {notification.message && (
            <Text style={styles.toastMessage}>{notification.message}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.toastClose} onPress={() => onRemove?.()}>
          <X size={16} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  notificationList: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  notificationHeaderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.gray100,
    borderRadius: 16,
  },
  clearAllText: {
    fontSize: 12,
    color: Colors.gray700,
    fontWeight: '500',
  },
  emptyNotifications: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.gray400,
  },
  notificationItem: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationBody: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: Colors.gray700,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: Colors.gray400,
  },
  notificationClose: {
    padding: 8,
  },
  notificationBadge: {
    position: 'relative',
    padding: 8,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    borderRadius: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  toastSuccess: {
    backgroundColor: Colors.success,
  },
  toastError: {
    backgroundColor: Colors.error,
  },
  toastWarning: {
    backgroundColor: Colors.warning,
  },
  toastInfo: {
    backgroundColor: Colors.info,
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  toastIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  toastBody: {
    flex: 1,
  },
  toastTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  toastMessage: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  toastClose: {
    padding: 8,
  },
});

export default NotificationProvider;
