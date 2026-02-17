"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell,
  Settings,
  Search,
  Filter,
  Calendar,
  MessageSquare,
  CreditCard,
  Star,
  Shield,
  Gift,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Eye,
  Trash2,
  Archive,
  Download,
  RefreshCw,
  ChevronDown,
  Mail,
  Smartphone,
  Volume2,
  Moon,
  Sun,
  Check,
  X,
  BellRing,
  BellOff,
  User,
  Globe,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useNotifications } from '@/hooks/useNotifications';
import { designTokens } from '@/tokens/design-tokens';

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread' | 'booking' | 'message' | 'payment' | 'review' | 'system' | 'promotion' | 'security'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Mock user ID - in real app, this would come from auth
  const userId = 'user123';

  const {
    notifications,
    preferences,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updatePreferences,
    clearOldNotifications,
    notificationTemplates
  } = useNotifications(userId);

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    // Search filter
    if (searchTerm && !notification.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !notification.message.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }

    // Type filter
    switch (filter) {
      case 'unread':
        return !notification.read;
      case 'booking':
      case 'message':
      case 'payment':
      case 'review':
      case 'system':
      case 'promotion':
      case 'security':
        return notification.type === filter;
      default:
        return true;
    }
  });

  const notificationIcons = {
    booking: <Calendar className="w-5 h-5" />,
    message: <MessageSquare className="w-5 h-5" />,
    payment: <CreditCard className="w-5 h-5" />,
    review: <Star className="w-5 h-5" />,
    system: <Info className="w-5 h-5" />,
    promotion: <Gift className="w-5 h-5" />,
    security: <Shield className="w-5 h-5" />
  };

  const priorityColors = {
    low: 'secondary',
    medium: 'warning',
    high: 'error',
    urgent: 'error'
  } as const;

  const typeColors = {
    booking: 'primary',
    message: 'secondary',
    payment: 'success',
    review: 'warning',
    system: 'info',
    promotion: 'secondary',
    security: 'error'
  } as const;

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  const handleMarkSelectedAsRead = () => {
    selectedNotifications.forEach(id => markAsRead(id));
    setSelectedNotifications([]);
  };

  const handleDeleteSelected = () => {
    selectedNotifications.forEach(id => deleteNotification(id));
    setSelectedNotifications([]);
  };

  const handleNotificationClick = (notificationId: string, actionUrl?: string) => {
    markAsRead(notificationId);
    
    if (actionUrl) {
      // In a real app, this would navigate to the action URL
      console.log('Navigate to:', actionUrl);
    }
  };

  const handleToggleSelection = (notificationId: string) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId) 
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  return (
    <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-bnb-accent/20 rounded-lg">
                <Bell className="w-6 h-6 text-bnb-accent" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-bnb-cream">Notifications</h1>
                <p className="text-bnb-silver">
                  {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex bg-bnb-glass rounded-lg p-1">
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  List
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </Button>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card variant="glass" className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={Search}
                />
              </div>
              
              <div className="flex gap-3">
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    {filter === 'all' ? 'All Types' : filter}
                    <ChevronDown className="w-3 h-3 ml-2" />
                  </Button>
                  
                  {showFilters && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-0 mt-2 w-56 bg-bnb-glass border border-bnb-silver/20 rounded-lg shadow-lg z-10"
                    >
                      {[
                        { id: 'all', label: 'All Notifications' },
                        { id: 'unread', label: 'Unread' },
                        { id: 'booking', label: 'Bookings' },
                        { id: 'message', label: 'Messages' },
                        { id: 'payment', label: 'Payments' },
                        { id: 'review', label: 'Reviews' },
                        { id: 'system', label: 'System' },
                        { id: 'promotion', label: 'Promotions' },
                        { id: 'security', label: 'Security' }
                      ].map(option => (
                        <button
                          key={option.id}
                          onClick={() => {
                            setFilter(option.id as any);
                            setShowFilters(false);
                          }}
                          className={`
                            w-full text-left px-4 py-3 hover:bg-bnb-glass/50 transition-colors
                            ${filter === option.id ? 'bg-bnb-accent/20 text-bnb-accent' : 'text-bnb-cream'}
                          `}
                        >
                          {option.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>
                
                {unreadCount > 0 && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={markAllAsRead}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark All Read
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearOldNotifications}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Old
                </Button>
              </div>
            </div>
            
            {/* Selection Actions */}
            {selectedNotifications.length > 0 && (
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-bnb-silver/20">
                <span className="text-sm text-bnb-silver">
                  {selectedNotifications.length} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkSelectedAsRead}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark Read
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeleteSelected}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Notifications List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card variant="glass" className="overflow-hidden">
            {filteredNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <Bell className="w-16 h-16 text-bnb-silver mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-bnb-cream mb-2">
                  {searchTerm ? 'No notifications found' : 'No notifications yet'}
                </h3>
                <p className="text-bnb-silver">
                  {searchTerm ? 'Try adjusting your search terms' : 'You\'re all caught up!'}
                </p>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6' : 'divide-y divide-bnb-silver/10'}>
                {filteredNotifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className={`
                      ${viewMode === 'list' ? 'p-6 hover:bg-bnb-glass/30 cursor-pointer transition-colors' : 'p-4'}
                      ${!notification.read ? 'bg-bnb-accent/5' : ''}
                    `}
                  >
                    {viewMode === 'list' ? (
                      <div className="flex items-start gap-4">
                        <input
                          type="checkbox"
                          checked={selectedNotifications.includes(notification.id)}
                          onChange={() => handleToggleSelection(notification.id)}
                          className="mt-1 rounded border-bnb-silver/20 bg-bnb-glass text-bnb-accent focus:ring-bnb-accent"
                        />
                        
                        <div className={`
                          p-3 rounded-lg flex-shrink-0
                          ${notification.read ? 'bg-bnb-glass' : 'bg-bnb-accent/20'}
                        `}>
                          <div className={`
                            ${notification.read ? 'text-bnb-silver' : 'text-bnb-accent'}
                          `}>
                            {notificationIcons[notification.type]}
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-bnb-cream truncate">
                                  {notification.title}
                                </h3>
                                <Badge variant={priorityColors[notification.priority]} size="xs">
                                  {notification.priority}
                                </Badge>
                                <Badge variant={typeColors[notification.type]} size="xs">
                                  {notification.type}
                                </Badge>
                              </div>
                              
                              <p className="text-bnb-silver line-clamp-2 mb-2">
                                {notification.message}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-2 ml-4">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleNotificationClick(notification.id, notification.metadata?.actionUrl)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteNotification(notification.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-bnb-silver" />
                              <span className="text-sm text-bnb-silver">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                            </div>
                            
                            {notification.metadata?.actionText && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleNotificationClick(notification.id, notification.metadata?.actionUrl)}
                              >
                                {notification.metadata.actionText}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Grid View */
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className={`
                            p-2 rounded-lg
                            ${notification.read ? 'bg-bnb-glass' : 'bg-bnb-accent/20'}
                          `}>
                            <div className={`
                              ${notification.read ? 'text-bnb-silver' : 'text-bnb-accent'}
                            `}>
                              {notificationIcons[notification.type]}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <Badge variant={priorityColors[notification.priority]} size="xs">
                              {notification.priority}
                            </Badge>
                            <Badge variant={typeColors[notification.type]} size="xs">
                              {notification.type}
                            </Badge>
                          </div>
                        </div>
                        
                        <h4 className="font-medium text-bnb-cream text-sm line-clamp-1">
                          {notification.title}
                        </h4>
                        
                        <p className="text-bnb-silver text-sm line-clamp-2">
                          {notification.message}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-bnb-silver">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                          
                          {notification.metadata?.actionText && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleNotificationClick(notification.id, notification.metadata?.actionUrl)}
                            >
                              {notification.metadata.actionText}
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Settings Modal */}
        {showSettings && preferences && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-bnb-dark border border-bnb-silver/20 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-bnb-cream">Notification Settings</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Channel Preferences */}
                <div>
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Channels</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'email', label: 'Email', icon: <Mail className="w-4 h-4" /> },
                      { key: 'sms', label: 'SMS', icon: <Smartphone className="w-4 h-4" /> },
                      { key: 'push', label: 'Push', icon: <BellRing className="w-4 h-4" /> },
                      { key: 'inApp', label: 'In-App', icon: <Bell className="w-4 h-4" /> }
                    ].map(channel => (
                      <label key={channel.key} className="flex items-center justify-between p-3 bg-bnb-glass rounded-lg">
                        <div className="flex items-center gap-2">
                          {channel.icon}
                          <span className="text-bnb-cream">{channel.label}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferences[channel.key as keyof Omit<typeof preferences, 'userId' | 'categories' | 'quietHours' | 'frequency'>] || false}
                          onChange={(e) => updatePreferences({
                            [channel.key]: e.target.checked
                          })}
                          className="w-4 h-4 rounded border-bnb-silver/20 bg-bnb-glass text-bnb-accent focus:ring-bnb-accent"
                        />
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Category Preferences */}
                <div>
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Categories</h3>
                  <div className="space-y-3">
                    {Object.entries(preferences.categories).map(([key, value]) => (
                      <label key={key} className="flex items-center justify-between p-3 bg-bnb-glass rounded-lg">
                        <div className="flex items-center gap-2">
                          {notificationIcons[key as keyof typeof notificationIcons]}
                          <span className="text-bnb-cream capitalize">{key}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => updatePreferences({
                            categories: {
                              ...preferences.categories,
                              [key]: e.target.checked
                            }
                          })}
                          className="w-4 h-4 rounded border-bnb-silver/20 bg-bnb-glass text-bnb-accent focus:ring-bnb-accent"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Quiet Hours */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Quiet Hours</h3>
                <div className="bg-bnb-glass rounded-lg p-4">
                  <label className="flex items-center justify-between mb-4">
                    <span className="text-bnb-cream">Enable Quiet Hours</span>
                    <input
                      type="checkbox"
                      checked={preferences.quietHours.enabled}
                      onChange={(e) => updatePreferences({
                        quietHours: {
                          ...preferences.quietHours,
                          enabled: e.target.checked
                        }
                      })}
                      className="w-4 h-4 rounded border-bnb-silver/20 bg-bnb-glass text-bnb-accent focus:ring-bnb-accent"
                    />
                  </label>
                  
                  {preferences.quietHours.enabled && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-bnb-silver mb-1">Start Time</label>
                        <Input
                          type="time"
                          value={preferences.quietHours.start}
                          onChange={(e) => updatePreferences({
                            quietHours: {
                              ...preferences.quietHours,
                              start: e.target.value
                            }
                          })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-bnb-silver mb-1">End Time</label>
                        <Input
                          type="time"
                          value={preferences.quietHours.end}
                          onChange={(e) => updatePreferences({
                            quietHours: {
                              ...preferences.quietHours,
                              end: e.target.value
                            }
                          })}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
