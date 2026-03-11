"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import api from '@/services/api';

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
    start: string;
    end: string;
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

// Map backend notification type strings to our typed categories
const mapType = (type: string): Notification['type'] => {
  const typeMap: Record<string, Notification['type']> = {
    booking: 'booking', booking_confirmed: 'booking', booking_cancelled: 'booking',
    message: 'message', new_message: 'message',
    payment: 'payment', payment_received: 'payment', payout: 'payment',
    review: 'review', new_review: 'review',
    system: 'system', admin: 'system',
    promotion: 'promotion', offer: 'promotion',
    security: 'security', login_alert: 'security',
  };
  return typeMap[type?.toLowerCase()] || 'system';
};

// Infer priority from notification type
const inferPriority = (type: string): Notification['priority'] => {
  if (['security', 'login_alert'].includes(type?.toLowerCase())) return 'urgent';
  if (['payment', 'booking', 'booking_confirmed'].includes(type?.toLowerCase())) return 'high';
  if (['message', 'review'].includes(type?.toLowerCase())) return 'medium';
  return 'low';
};

export const useNotifications = (userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const notificationTemplates: NotificationTemplate[] = useMemo(() => [
    { id: 'booking_confirmed', type: 'booking', title: 'Booking Confirmed', message: 'Your booking for {{propertyName}} has been confirmed.', variables: ['propertyName'], channels: { inApp: true, email: true, sms: false, push: true }, priority: 'high' },
    { id: 'new_message', type: 'message', title: 'New Message', message: 'You have a new message from {{senderName}}.', variables: ['senderName'], channels: { inApp: true, email: false, sms: false, push: true }, priority: 'medium' },
    { id: 'payment_received', type: 'payment', title: 'Payment Received', message: 'Payment of ${{amount}} processed for booking #{{bookingId}}.', variables: ['amount', 'bookingId'], channels: { inApp: true, email: true, sms: true, push: true }, priority: 'high' },
    { id: 'new_review', type: 'review', title: 'New Review', message: '{{guestName}} left a {{rating}}-star review.', variables: ['guestName', 'rating'], channels: { inApp: true, email: true, sms: false, push: true }, priority: 'medium' },
    { id: 'security_alert', type: 'security', title: 'Security Alert', message: 'Unusual activity detected on your account.', variables: [], channels: { inApp: true, email: true, sms: true, push: true }, priority: 'urgent' },
    { id: 'promotion', type: 'promotion', title: 'Special Offer', message: 'Get {{discount}}% off! Use code {{promoCode}}.', variables: ['discount', 'promoCode'], channels: { inApp: true, email: true, sms: false, push: true }, priority: 'low' },
  ], []);

  const defaultPreferences: NotificationPreferences = useMemo(() => ({
    userId,
    email: true, sms: true, push: true, inApp: true,
    categories: { booking: true, message: true, payment: true, review: true, system: true, promotion: false, security: true },
    quietHours: { enabled: false, start: '22:00', end: '08:00', timezone: 'UTC' },
    frequency: { immediate: true, daily: false, weekly: false }
  }), [userId]);

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      const apiNotifications = (Array.isArray(res.data) ? res.data : []).map((n: any) => ({
        id: String(n.id),
        type: mapType(n.type),
        title: n.title,
        message: n.message,
        timestamp: new Date(n.created_at),
        read: n.is_read,
        priority: inferPriority(n.type),
        userId: String(n.user_id),
        metadata: n.redirect_url ? { actionUrl: n.redirect_url, actionText: 'View' } : undefined,
        channels: { inApp: true, email: false, sms: false, push: false },
      }));
      setNotifications(apiNotifications);
      setUnreadCount(apiNotifications.filter((n: Notification) => !n.read).length);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize
  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Load preferences from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`notification_preferences_${userId}`);
    setPreferences(saved ? JSON.parse(saved) : defaultPreferences);
  }, [userId, defaultPreferences]);

  // Recalculate unread count when notifications change
  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
    try {
      await api.patch(`/notifications/${notificationId}/read`);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      await api.post('/notifications/mark-all-read');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    try {
      await api.delete(`/notifications/${notificationId}`);
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }, []);

  const updatePreferences = useCallback((newPreferences: Partial<NotificationPreferences>) => {
    const updated = { ...preferences, ...newPreferences } as NotificationPreferences;
    setPreferences(updated);
    localStorage.setItem(`notification_preferences_${userId}`, JSON.stringify(updated));
  }, [preferences, userId]);

  const clearOldNotifications = useCallback(async () => {
    try {
      await api.post('/notifications/clear-old');
      fetchNotifications();
    } catch (error) {
      console.error('Failed to clear old notifications:', error);
    }
  }, [fetchNotifications]);

  return {
    notifications,
    preferences,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updatePreferences,
    clearOldNotifications,
    notificationTemplates,
    sendNotification: () => {},
    sendTemplateNotification: () => {},
    getNotificationsByType: (type: Notification['type']) => notifications.filter(n => n.type === type),
    getUnreadNotifications: () => notifications.filter(n => !n.read),
    requestNotificationPermission: async () => false,
    showBrowserNotification: () => {},
  };
};

export default useNotifications;
