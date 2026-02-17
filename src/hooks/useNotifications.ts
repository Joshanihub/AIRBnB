"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';

interface Notification {
  id: string;
  type: 'booking' | 'message' | 'payment' | 'review' | 'system' | 'promotion' | 'security';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  userId: string;
  metadata?: {
    bookingId?: string;
    messageId?: string;
    paymentId?: string;
    propertyId?: string;
    actionUrl?: string;
    actionText?: string;
    imageUrl?: string;
  };
  channels: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
    push: boolean;
  };
}

interface NotificationPreferences {
  userId: string;
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
  categories: {
    booking: boolean;
    message: boolean;
    payment: boolean;
    review: boolean;
    system: boolean;
    promotion: boolean;
    security: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string;   // HH:MM format
    timezone: string;
  };
  frequency: {
    immediate: boolean;
    daily: boolean;
    weekly: boolean;
  };
}

interface NotificationTemplate {
  id: string;
  type: Notification['type'];
  title: string;
  message: string;
  variables: string[];
  channels: Notification['channels'];
  priority: Notification['priority'];
}

export const useNotifications = (userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Default notification templates
  const notificationTemplates: NotificationTemplate[] = useMemo(() => [
    {
      id: 'booking_confirmed',
      type: 'booking',
      title: 'Booking Confirmed',
      message: 'Your booking for {{propertyName}} from {{checkIn}} to {{checkOut}} has been confirmed.',
      variables: ['propertyName', 'checkIn', 'checkOut'],
      channels: { inApp: true, email: true, sms: false, push: true },
      priority: 'high'
    },
    {
      id: 'new_message',
      type: 'message',
      title: 'New Message',
      message: 'You have a new message from {{senderName}} regarding {{propertyName}}.',
      variables: ['senderName', 'propertyName'],
      channels: { inApp: true, email: false, sms: false, push: true },
      priority: 'medium'
    },
    {
      id: 'payment_received',
      type: 'payment',
      title: 'Payment Received',
      message: 'Payment of ${{amount}} has been successfully processed for booking #{{bookingId}}.',
      variables: ['amount', 'bookingId'],
      channels: { inApp: true, email: true, sms: true, push: true },
      priority: 'high'
    },
    {
      id: 'new_review',
      type: 'review',
      title: 'New Review Received',
      message: '{{guestName}} left a {{rating}}-star review for {{propertyName}}.',
      variables: ['guestName', 'rating', 'propertyName'],
      channels: { inApp: true, email: true, sms: false, push: true },
      priority: 'medium'
    },
    {
      id: 'security_alert',
      type: 'security',
      title: 'Security Alert',
      message: 'Unusual activity detected on your account. Please review your recent login attempts.',
      variables: [],
      channels: { inApp: true, email: true, sms: true, push: true },
      priority: 'urgent'
    },
    {
      id: 'promotion',
      type: 'promotion',
      title: 'Special Offer',
      message: 'Get {{discount}}% off your next booking! Use code {{promoCode}}.',
      variables: ['discount', 'promoCode'],
      channels: { inApp: true, email: true, sms: false, push: true },
      priority: 'low'
    }
  ], []);

  const defaultPreferences: NotificationPreferences = useMemo(() => ({
    userId,
    email: true,
    sms: true,
    push: true,
    inApp: true,
    categories: {
      booking: true,
      message: true,
      payment: true,
      review: true,
      system: true,
      promotion: false,
      security: true
    },
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00',
      timezone: 'UTC'
    },
    frequency: {
      immediate: true,
      daily: false,
      weekly: false
    }
  }), [userId]);

  // Initialize preferences
  useEffect(() => {
    const savedPreferences = localStorage.getItem(`notification_preferences_${userId}`);
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    } else {
      setPreferences(defaultPreferences);
    }
  }, [userId, defaultPreferences]);

  // Calculate unread count
  const unreadCountValue = useMemo(() => 
    notifications.filter(n => !n.read).length,
    [notifications]
  );

  useEffect(() => {
    setUnreadCount(unreadCountValue);
  }, [unreadCountValue]);

  // Check if notification should be sent based on preferences
  const shouldSendNotification = useCallback((notification: Notification): boolean => {
    if (!preferences) return false;

    // Check category preferences
    if (!preferences.categories[notification.type]) return false;

    // Check quiet hours
    if (preferences.quietHours.enabled) {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
      
      const isQuietHours = 
        (preferences.quietHours.start > preferences.quietHours.end) ?
          (currentTime >= preferences.quietHours.start || currentTime <= preferences.quietHours.end) :
          (currentTime >= preferences.quietHours.start && currentTime <= preferences.quietHours.end);
      
      // Only allow urgent notifications during quiet hours
      if (isQuietHours && notification.priority !== 'urgent') return false;
    }

    return true;
  }, [preferences]);

  // Process template variables
  const processTemplate = useCallback((template: string, variables: Record<string, any>): string => {
    let processed = template;
    Object.entries(variables).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    });
    return processed;
  }, []);

  // Create notification from template
  const createNotification = useCallback((
    templateId: string,
    variables: Record<string, any>,
    customMetadata?: Notification['metadata']
  ): Notification | null => {
    const template = notificationTemplates.find(t => t.id === templateId);
    if (!template) return null;

    if (!shouldSendNotification({ type: template.type } as Notification)) return null;

    const notification: Notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: template.type,
      title: processTemplate(template.title, variables),
      message: processTemplate(template.message, variables),
      timestamp: new Date(),
      read: false,
      priority: template.priority,
      userId,
      metadata: customMetadata,
      channels: template.channels
    };

    return notification;
  }, [processTemplate, shouldSendNotification, userId, notificationTemplates]);

  // Send notification
  const sendNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);

    // Send to different channels based on preferences
    if (preferences?.inApp && notification.channels.inApp) {
      // In-app notification is already handled by state update
    }

    if (preferences?.email && notification.channels.email) {
      // Simulate email sending
      console.log('Sending email notification:', notification);
    }

    if (preferences?.sms && notification.channels.sms) {
      // Simulate SMS sending
      console.log('Sending SMS notification:', notification);
    }

    if (preferences?.push && notification.channels.push) {
      // Simulate push notification
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        // Real push notification logic would go here
        console.log('Sending push notification:', notification);
      }
    }
  }, [preferences]);

  // Send notification using template
  const sendTemplateNotification = useCallback((
    templateId: string,
    variables: Record<string, any>,
    customMetadata?: Notification['metadata']
  ) => {
    const notification = createNotification(templateId, variables, customMetadata);
    if (notification) {
      sendNotification(notification);
    }
  }, [createNotification, sendNotification]);

  // Mark notification as read
  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  // Delete notification
  const deleteNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  }, []);

  // Update preferences
  const updatePreferences = useCallback((newPreferences: Partial<NotificationPreferences>) => {
    const updated = { ...preferences, ...newPreferences } as NotificationPreferences;
    setPreferences(updated);
    localStorage.setItem(`notification_preferences_${userId}`, JSON.stringify(updated));
  }, [preferences, userId]);

  // Get notifications by type
  const getNotificationsByType = useCallback((type: Notification['type']) => {
    return notifications.filter(n => n.type === type);
  }, [notifications]);

  // Get unread notifications
  const getUnreadNotifications = useCallback(() => {
    return notifications.filter(n => !n.read);
  }, [notifications]);

  // Clear old notifications (older than 30 days)
  const clearOldNotifications = useCallback(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    setNotifications(prev => prev.filter(n => n.timestamp > thirtyDaysAgo));
  }, []);

  // Simulate receiving notifications (for demo purposes)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate random notification
      if (Math.random() > 0.95) {
        const templates = ['booking_confirmed', 'new_message', 'payment_received', 'new_review'];
        const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
        
        const variables = {
          propertyName: 'Luxury Beachfront Villa',
          checkIn: '2024-03-15',
          checkOut: '2024-03-18',
          senderName: 'John Doe',
          amount: '450',
          bookingId: 'BNB-12345',
          guestName: 'Jane Smith',
          rating: '5',
          discount: '20',
          promoCode: 'SUMMER20'
        };

        sendTemplateNotification(randomTemplate, variables);
      }
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [sendTemplateNotification]);

  // Request notification permission
  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }, []);

  // Show browser notification
  const showBrowserNotification = useCallback((notification: Notification) => {
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.png',
        tag: notification.id,
        requireInteraction: notification.priority === 'urgent'
      });
    }
  }, []);

  // Initialize notification permission
  useEffect(() => {
    requestNotificationPermission();
  }, [requestNotificationPermission]);

  return {
    notifications,
    preferences,
    unreadCount,
    isLoading,
    sendNotification,
    sendTemplateNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getNotificationsByType,
    getUnreadNotifications,
    updatePreferences,
    clearOldNotifications,
    requestNotificationPermission,
    showBrowserNotification,
    notificationTemplates
  };
};

export default useNotifications;
