'use client';

import { Bell, Search, User, Menu } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { CurrencySelector } from '@/components/ui/CurrencySelector';
import { LanguageSelector } from '@/components/ui/LanguageSelector';

interface AdminTopbarProps {
  onMenuClick: () => void;
}

export const AdminTopbar = ({ onMenuClick }: AdminTopbarProps) => {
  const { user, token } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [currencySelectorOpen, setCurrencySelectorOpen] = useState(false);
  const [languageSelectorOpen, setLanguageSelectorOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const unread = data.filter((n: any) => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error(err);
      // #region agent log
      fetch('http://127.0.0.1:7393/ingest/4dd6fa1e-477c-4eb9-9569-ff63dbe5b72c', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Debug-Session-Id': '6b68a9',
        },
        body: JSON.stringify({
          sessionId: '6b68a9',
          runId: 'initial',
          hypothesisId: 'H4',
          location: 'src/components/layout/AdminTopbar.tsx:22',
          message: 'AdminTopbar fetchUnreadCount error',
          data: { errorMessage: err instanceof Error ? err.message : String(err) },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion agent log
    }
  }, [token]);

  useEffect(() => {
    const fetchData = async () => {
      await fetchUnreadCount();
    };
    fetchData();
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
    <header className="h-20 glass-panel sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 lg:px-10 border-b border-bnb-silver/10 bg-bnb-dark/50 backdrop-blur-md">
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors rounded-xl hover:bg-white/5"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="relative w-full max-w-[400px] group hidden sm:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
          <input
            type="text"
            placeholder="Search bookings..."
            className="w-full pl-12 pr-4 py-2 bg-bnb-glass/20 border border-bnb-silver/20 rounded-xl text-sm focus:ring-2 focus:ring-bnb-accent/20 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-6">
        <LanguageSelector variant="admin" isOpen={languageSelectorOpen} onToggle={() => setLanguageSelectorOpen(!languageSelectorOpen)} onClose={() => setLanguageSelectorOpen(false)} />

        <CurrencySelector variant="admin" isOpen={currencySelectorOpen} onToggle={() => setCurrencySelectorOpen(!currencySelectorOpen)} onClose={() => setCurrencySelectorOpen(false)} />

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-bnb-silver/60 hover:text-bnb-accent transition-colors p-2 rounded-xl hover:bg-white/5"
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
        
        <div className="flex items-center gap-3 sm:pl-6 sm:border-l border-bnb-silver/10">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-bnb-cream truncate max-w-[150px]">{user?.name || 'Josh Admin'}</p>
            <p className="text-[10px] text-bnb-accent uppercase font-bold tracking-widest">{user?.role === 'super_admin' ? 'Super Admin' : 'Property Manager'}</p>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-bnb-glass/20 rounded-xl flex items-center justify-center text-bnb-silver/60 border border-bnb-silver/20 hover:border-bnb-accent/30 transition-all cursor-pointer overflow-hidden shrink-0">
            <User className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>
      </div>
    </header>
  );
};
