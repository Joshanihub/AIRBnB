'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  Calendar,
  CreditCard,
  User,
  Home,
  Shield,
  Star,
  TrendingUp,
  MessageSquare,
  Phone,
  Camera
} from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import api from '@/services/api';

export interface Notification {
  id: string;
  type: 'booking' | 'payment' | 'security' | 'review' | 'system' | 'marketing';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  created_at: string;
  priority: 'low' | 'medium' | 'high';
}

const notificationIcons = {
  booking: Calendar,
  payment: CreditCard,
  security: Shield,
  review: Star,
  system: Info,
  marketing: TrendingUp
};

const notificationColors = {
  booking: 'text-blue-400 bg-blue-500/10',
  payment: 'text-green-400 bg-green-500/10',
  security: 'text-red-400 bg-red-500/10',
  review: 'text-yellow-400 bg-yellow-500/10',
  system: 'text-purple-400 bg-purple-500/10',
  marketing: 'text-bnb-accent bg-bnb-accent/10'
};

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'booking' | 'payment' | 'security'>('all');

  useEffect(() => {
    if (isOpen && user) {
      fetchNotifications();
    }
  }, [isOpen, user]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      // Mock data for demo
      setNotifications([
        {
          id: '1',
          type: 'booking',
          title: 'New Booking Confirmed',
          message: 'John Doe booked Ocean Villa for 3 nights starting tomorrow.',
          data: { booking_id: 123, guest_name: 'John Doe', room_name: 'Ocean Villa' },
          read: false,
          created_at: new Date().toISOString(),
          priority: 'high'
        },
        {
          id: '2',
          type: 'payment',
          title: 'Payment Received',
          message: 'Payment of $450 received for booking #123.',
          data: { booking_id: 123, amount: 450 },
          read: false,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          priority: 'medium'
        },
        {
          id: '3',
          type: 'security',
          title: 'Check-in Alert',
          message: 'Guest has checked in to Mountain Retreat via phone verification.',
          data: { booking_id: 124, detection_method: 'phone_call' },
          read: true,
          created_at: new Date(Date.now() - 7200000).toISOString(),
          priority: 'high'
        },
        {
          id: '4',
          type: 'review',
          title: 'New Review Received',
          message: 'Sarah left a 5-star review for Beach House.',
          data: { review_id: 456, rating: 5, room_name: 'Beach House' },
          read: true,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          priority: 'medium'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await api.delete(`/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.read;
    return notification.type === filter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end pt-16 px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Notification Panel */}
      <div className="relative w-full max-w-md bg-bnb-dark border border-white/10 rounded-2xl shadow-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-bnb-accent" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-bnb-cream">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-xs text-bnb-silver/60">{unreadCount} unread</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-xs"
              >
                Mark all read
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-2"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 p-4 border-b border-white/10">
          {[
            { key: 'all', label: 'All' },
            { key: 'unread', label: 'Unread' },
            { key: 'booking', label: 'Bookings' },
            { key: 'payment', label: 'Payments' },
            { key: 'security', label: 'Security' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              className={clsx(
                'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
                filter === key
                  ? 'bg-bnb-accent text-bnb-cream'
                  : 'text-bnb-silver/60 hover:text-bnb-cream hover:bg-white/5'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-bnb-accent border-t-transparent" />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <Bell className="w-8 h-8 text-bnb-silver/40 mb-2" />
              <p className="text-sm text-bnb-silver/60">No notifications</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filteredNotifications.map((notification) => {
                const Icon = notificationIcons[notification.type];
                const colorClass = notificationColors[notification.type];
                
                return (
                  <div
                    key={notification.id}
                    className={clsx(
                      'p-4 hover:bg-white/5 transition-colors cursor-pointer',
                      !notification.read && 'bg-bnb-accent/5'
                    )}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', colorClass)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className={clsx(
                              'text-sm font-medium mb-1',
                              notification.read ? 'text-bnb-silver/80' : 'text-bnb-cream'
                            )}>
                              {notification.title}
                            </p>
                            <p className="text-xs text-bnb-silver/60 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-bnb-silver/40 mt-1">
                              {new Date(notification.created_at).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {!notification.read && (
                              <div className="w-2 h-2 bg-bnb-accent rounded-full" />
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notification.id);
                              }}
                              className="p-1 opacity-60 hover:opacity-100"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs"
            onClick={() => window.location.href = '/admin/notifications'}
          >
            View all notifications
          </Button>
        </div>
      </div>
    </div>
  );
}
