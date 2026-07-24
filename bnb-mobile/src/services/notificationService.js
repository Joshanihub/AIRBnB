/**
 * Notification Service - Real-time notifications and WebSocket integration
 * Handles push notifications, in-app notifications, and real-time updates
 */

import AsyncStorage from '@react-native-async-storage/async-storage';import { Colors } from '../constants/colors';


// Mock WebSocket implementation for React Native
// In production, this would use a proper WebSocket library
class MockWebSocket {
  constructor(url) {
    this.url = url;
    this.readyState = 0; // CONNECTING
    this.onopen = null;
    this.onmessage = null;
    this.onerror = null;
    this.onclose = null;
    
    // Simulate connection
    setTimeout(() => {
      this.readyState = 1; // OPEN
      if (this.onopen) this.onopen();
    }, 1000);
  }
  
  send(data) {
    console.log('WebSocket send:', data);
  }
  
  close() {
    this.readyState = 3; // CLOSED
    if (this.onclose) this.onclose();
  }
}

export const notificationService = {
  websocket: null,
  notificationHandlers: new Set(),
  
  // Initialize WebSocket connection
  initWebSocket: (token) => {
    try {
      // In production, use real WebSocket URL
      const wsUrl = 'wss://api.bnb.app/ws';
      notificationService.websocket = new MockWebSocket(wsUrl);
      
      notificationService.websocket.onopen = () => {
        console.log('WebSocket connected');
        // Send authentication token
        notificationService.websocket.send(JSON.stringify({
          type: 'auth',
          token: token
        }));
      };
      
      notificationService.websocket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        notificationService.handleNotification(data);
      };
      
      notificationService.websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
      
      notificationService.websocket.onclose = () => {
        console.log('WebSocket disconnected');
        // Attempt reconnection after 5 seconds
        setTimeout(() => {
          if (token) {
            notificationService.initWebSocket(token);
          }
        }, 5000);
      };
      
      return true;
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      return false;
    }
  },
  
  // Handle incoming notifications
  handleNotification: (notification) => {
    // Store notification locally
    notificationService.storeNotification(notification);
    
    // Notify all registered handlers
    notificationService.notificationHandlers.forEach(handler => {
      try {
        handler(notification);
      } catch (error) {
        console.error('Notification handler error:', error);
      }
    });
    
    // Show in-app notification
    notificationService.showInAppNotification(notification);
  },
  
  // Store notification locally
  storeNotification: async (notification) => {
    try {
      const key = `notification_${notification.id || Date.now()}`;
      await AsyncStorage.setItem(key, JSON.stringify({
        ...notification,
        timestamp: new Date().toISOString(),
        read: false
      }));
    } catch (error) {
      console.error('Failed to store notification:', error);
    }
  },
  
  // Get stored notifications
  getNotifications: async (limit = 50) => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const notificationKeys = keys.filter(key => key.startsWith('notification_'));
      
      const notifications = await Promise.all(
        notificationKeys.slice(-limit).map(async (key) => {
          const data = await AsyncStorage.getItem(key);
          return data ? JSON.parse(data) : null;
        })
      );
      
      return notifications.filter(n => n !== null).sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
      );
    } catch (error) {
      console.error('Failed to get notifications:', error);
      return [];
    }
  },
  
  // Mark notification as read
  markAsRead: async (notificationId) => {
    try {
      const key = `notification_${notificationId}`;
      const data = await AsyncStorage.getItem(key);
      if (data) {
        const notification = JSON.parse(data);
        notification.read = true;
        await AsyncStorage.setItem(key, JSON.stringify(notification));
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  },
  
  // Clear all notifications
  clearNotifications: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const notificationKeys = keys.filter(key => key.startsWith('notification_'));
      await AsyncStorage.multiRemove(notificationKeys);
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  },
  
  // Register notification handler
  addNotificationHandler: (handler) => {
    notificationService.notificationHandlers.add(handler);
  },
  
  // Remove notification handler
  removeNotificationHandler: (handler) => {
    notificationService.notificationHandlers.delete(handler);
  },
  
  // Show in-app notification
  showInAppNotification: (notification) => {
    // This would integrate with the device's notification system
    // For now, we'll just log it
    console.log('In-app notification:', notification);
    
    // In production, this would use:
    // - expo-notifications for push notifications
    // - react-native-push-notification for local notifications
    // - Custom in-app notification UI
  },
  
  // Send notification to server
  sendNotification: async (notification, token) => {
    try {
      const response = await fetch('https://api.bnb.app/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(notification)
      });
      
      if (!response.ok) {
        throw new Error('Failed to send notification');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Failed to send notification:', error);
      throw error;
    }
  },
  
  // Get notification settings
  getNotificationSettings: async () => {
    try {
      const settings = await AsyncStorage.getItem('notification_settings');
      return settings ? JSON.parse(settings) : {
        push: true,
        email: true,
        sms: false,
        booking_updates: true,
        payment_updates: true,
        promotional: false,
        chat_messages: true
      };
    } catch (error) {
      console.error('Failed to get notification settings:', error);
      return {};
    }
  },
  
  // Update notification settings
  updateNotificationSettings: async (settings) => {
    try {
      await AsyncStorage.setItem('notification_settings', JSON.stringify(settings));
      
      // Send settings to server
      // if (token) {
      //   await notificationService.sendNotification({
      //     type: 'settings_update',
      //     settings
      //   }, token);
      // }
    } catch (error) {
      console.error('Failed to update notification settings:', error);
    }
  },
  
  // Close WebSocket connection
  closeWebSocket: () => {
    if (notificationService.websocket) {
      notificationService.websocket.close();
      notificationService.websocket = null;
    }
  },
  
  // Notification types
  NOTIFICATION_TYPES: {
    BOOKING_CONFIRMED: 'booking_confirmed',
    BOOKING_CANCELLED: 'booking_cancelled',
    PAYMENT_RECEIVED: 'payment_received',
    PAYMENT_FAILED: 'payment_failed',
    CHECK_IN_REMINDER: 'check_in_reminder',
    CHECK_OUT_REMINDER: 'check_out_reminder',
    NEW_MESSAGE: 'new_message',
    REVIEW_REQUEST: 'review_request',
    PROMOTIONAL: 'promotional',
    SYSTEM_UPDATE: 'system_update'
  },
  
  // Get notification template
  getNotificationTemplate: (type, data) => {
    const templates = {
      [notificationService.NOTIFICATION_TYPES.BOOKING_CONFIRMED]: {
        title: 'Booking Confirmed',
        body: `Your booking for ${data.propertyName} has been confirmed!`,
        icon: 'check-circle',
        color: Colors.success
      },
      [notificationService.NOTIFICATION_TYPES.BOOKING_CANCELLED]: {
        title: 'Booking Cancelled',
        body: `Your booking for ${data.propertyName} has been cancelled.`,
        icon: 'x-circle',
        color: Colors.error
      },
      [notificationService.NOTIFICATION_TYPES.PAYMENT_RECEIVED]: {
        title: 'Payment Received',
        body: `Payment of ${data.amount} has been received successfully.`,
        icon: 'credit-card',
        color: Colors.success
      },
      [notificationService.NOTIFICATION_TYPES.PAYMENT_FAILED]: {
        title: 'Payment Failed',
        body: `Payment of ${data.amount} failed. Please try again.`,
        icon: 'alert-triangle',
        color: Colors.error
      },
      [notificationService.NOTIFICATION_TYPES.CHECK_IN_REMINDER]: {
        title: 'Check-in Reminder',
        body: `Check-in for ${data.propertyName} is tomorrow at 3:00 PM.`,
        icon: 'calendar',
        color: Colors.info
      },
      [notificationService.NOTIFICATION_TYPES.CHECK_OUT_REMINDER]: {
        title: 'Check-out Reminder',
        body: `Check-out for ${data.propertyName} is today at 11:00 AM.`,
        icon: 'calendar',
        color: Colors.warning
      },
      [notificationService.NOTIFICATION_TYPES.NEW_MESSAGE]: {
        title: 'New Message',
        body: `You have a new message from ${data.senderName}.`,
        icon: 'message-circle',
        color: '#8B5CF6'
      },
      [notificationService.NOTIFICATION_TYPES.REVIEW_REQUEST]: {
        title: 'Review Request',
        body: `How was your stay at ${data.propertyName}? Leave a review!`,
        icon: 'star',
        color: Colors.warning
      },
      [notificationService.NOTIFICATION_TYPES.PROMOTIONAL]: {
        title: data.title || 'Special Offer',
        body: data.body || 'Check out our latest promotions!',
        icon: 'tag',
        color: '#EC4899'
      },
      [notificationService.NOTIFICATION_TYPES.SYSTEM_UPDATE]: {
        title: 'System Update',
        body: data.body || 'The system has been updated with new features.',
        icon: 'info',
        color: '#6B7280'
      }
    };
    
    return templates[type] || {
      title: 'Notification',
      body: 'You have a new notification.',
      icon: 'bell',
      color: '#6B7280'
    };
  }
};
