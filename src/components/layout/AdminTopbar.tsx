'use client';

import { Bell, Search, User } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { useAuth } from '@/hooks/useAuth';

export const AdminTopbar = () => {
  const { user, token } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/v1/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const unread = data.filter((n: any) => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  return (
    <header className="h-20 glass-sidebar sticky top-0 z-40 flex items-center justify-between px-10 border-b border-white/5">
      <div className="relative w-96 group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
        <input 
          type="text" 
          placeholder="Search bookings, payments..." 
          className="w-full pl-12 pr-4 py-2.5 bg-white/5 border border-white/5 rounded-xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream"
        />
      </div>

      <div className="flex items-center gap-8">
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-bnb-silver hover:text-bnb-accent transition-colors p-2"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-bnb-accent text-bnb-cream text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-bnb-accent/40">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotifications && (
            <NotificationDropdown 
              role="admin" 
              onClose={() => {
                setShowNotifications(false);
                fetchUnreadCount();
              }} 
            />
          )}
        </div>
        
        <div className="flex items-center gap-4 pl-8 border-l border-white/5">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-bnb-cream">{user?.name || 'Josh Admin'}</p>
            <p className="text-[10px] text-bnb-accent uppercase font-bold tracking-widest">{user?.role === 'admin' ? 'Super Admin' : 'Property Manager'}</p>
          </div>
          <div className="w-10 h-10 bg-bnb-glass rounded-xl flex items-center justify-center text-bnb-silver border border-white/10 hover:border-bnb-accent/30 transition-all cursor-pointer overflow-hidden">
            <User className="w-6 h-6" />
          </div>
        </div>
      </div>
    </header>
  );
};
