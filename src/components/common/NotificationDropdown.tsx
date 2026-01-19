'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Check, Info, AlertTriangle, X, Gift } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

interface Notification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  message: string;
  redirect_url: string;
  is_read: boolean;
  created_at: string;
}

const getIcon = (type: string) => {
  switch (type) {
    case 'info': return <Info className="w-5 h-5" />;
    case 'success': return <Check className="w-5 h-5" />;
    case 'warning': return <AlertTriangle className="w-5 h-5" />;
    case 'offer': return <Gift className="w-5 h-5" />;
    default: return <Bell className="w-5 h-5" />;
  }
};

const getIconStyle = (type: string) => {
  switch (type) {
    case 'info': return "bg-blue-500/10 text-blue-400";
    case 'success': return "bg-green-500/10 text-green-400";
    case 'warning': return "bg-bnb-accent/10 text-bnb-accent";
    case 'offer': return "bg-purple-500/10 text-purple-400 shadow-purple-500/5";
    default: return "bg-white/5 text-bnb-silver";
  }
};

interface NotificationDropdownProps {
  onClose: () => void;
  role?: 'admin' | 'client' | 'public';
}

export const NotificationDropdown = ({ 
  onClose,
  role = 'client'
}: NotificationDropdownProps) => {
  const { user, token } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      // In a real production app, you might append ?role=${role} to filter on backend
      const res = await fetch(`${API_URL}/api/v1/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setIsLoading(false);
    }
  }, [token, API_URL]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id: number, redirectUrl: string | null) => {
    try {
      await fetch(`${API_URL}/api/v1/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      if (redirectUrl) {
        router.push(redirectUrl);
        onClose();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch(`${API_URL}/api/v1/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="absolute top-full right-0 mt-4 w-96 glass-panel rounded-3xl overflow-hidden shadow-2xl z-[150] border-white/10 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-bnb-cream font-bold">Notifications</h3>
          {role === 'admin' && (
            <span className="text-[8px] bg-bnb-accent/20 text-bnb-accent px-1.5 py-0.5 rounded-md font-bold uppercase tracking-widest">Admin</span>
          )}
        </div>
        <button onClick={onClose} className="text-bnb-silver/40 hover:text-bnb-cream transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="max-h-[450px] overflow-y-auto">
        {isLoading && notifications.length === 0 ? (
          <div className="p-10 text-center text-bnb-silver/40 animate-pulse uppercase text-[10px] font-bold tracking-widest">
            Syncing alerts...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center text-bnb-silver/40 uppercase text-[10px] font-bold tracking-widest leading-relaxed">
            No active alerts.<br/>Check back later.
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              onClick={() => markAsRead(notif.id, notif.redirect_url)}
              className={clsx(
                "p-5 border-b border-white/5 flex gap-4 hover:bg-white/5 transition-colors cursor-pointer group",
                !notif.is_read && "bg-bnb-accent/[0.03]"
              )}
            >
              <div className={clsx(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg",
                getIconStyle(notif.type)
              )}>
                {getIcon(notif.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">{notif.title}</p>
                  <p className="text-[10px] text-bnb-silver/40 font-bold uppercase">{formatTime(notif.created_at)}</p>
                </div>
                <p className="text-xs text-bnb-silver/60 leading-relaxed">{notif.message}</p>
              </div>
              {!notif.is_read && (
                <div className="w-1.5 h-1.5 rounded-full bg-bnb-accent mt-2 shrink-0" />
              )}
            </div>
          ))
        )}
      </div>
      
      {notifications.length > 0 && (
        <button 
          onClick={markAllRead}
          className="w-full py-4 text-center text-xs font-bold text-bnb-accent uppercase tracking-widest hover:bg-white/5 transition-colors border-t border-white/5"
        >
          Mark all as read
        </button>
      )}
    </div>
  );
};
