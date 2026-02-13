"use client";

import React, { useEffect, useState } from 'react';
import { Bell, Check, Info, AlertTriangle, X } from 'lucide-react';
import { clsx } from 'clsx';
import { notificationsAPI } from '@/services/real-api';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | string;
  created_at?: string;
  is_read?: boolean;
}

export const NotificationDropdown = ({ onClose }: { onClose: () => void }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const res = await notificationsAPI.getNotifications();
        setNotifications(res.data || []);
      } catch (err) {
        setNotifications([]);
      }
    };
    loadNotifications();
  }, []);

  const markAll = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const markOne = async (id: number) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <div className="absolute top-full right-0 mt-4 w-96 glass-panel rounded-3xl overflow-hidden shadow-2xl z-50 border-white/10 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-bnb-cream font-bold">Notifications</h3>
        <button onClick={onClose} className="text-bnb-silver/40 hover:text-bnb-cream">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="max-h-[400px] overflow-y-auto">
        {notifications.map((notif) => (
          <div 
            key={notif.id} 
            className={clsx(
              "p-5 border-b border-white/5 flex gap-4 hover:bg-white/5 transition-colors cursor-pointer",
              !notif.is_read && "bg-bnb-accent/[0.03]"
            )}
            onClick={() => markOne(notif.id)}
          >
            <div className={clsx(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
              notif.type === 'info' && "bg-blue-500/10 text-blue-400",
              notif.type === 'success' && "bg-green-500/10 text-green-400",
              notif.type === 'warning' && "bg-bnb-accent/10 text-bnb-accent",
            )}>
              {notif.type === 'info' && <Info className="w-5 h-5" />}
              {notif.type === 'success' && <Check className="w-5 h-5" />}
              {notif.type === 'warning' && <AlertTriangle className="w-5 h-5" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-bold text-bnb-cream">{notif.title}</p>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase">
                  {notif.created_at ? new Date(notif.created_at).toLocaleTimeString() : ''}
                </p>
              </div>
              <p className="text-xs text-bnb-silver/60 leading-relaxed">{notif.message}</p>
            </div>
            {!notif.is_read && (
              <div className="w-1.5 h-1.5 rounded-full bg-bnb-accent mt-2 shrink-0" />
            )}
          </div>
        ))}
      </div>
      
      <button
        className="w-full py-4 text-center text-xs font-bold text-bnb-accent uppercase tracking-widest hover:bg-white/5 transition-colors"
        onClick={markAll}
      >
        Mark all as read
      </button>
    </div>
  );
};