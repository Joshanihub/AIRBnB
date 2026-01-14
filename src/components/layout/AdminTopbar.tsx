'use client';

import { Bell, Search, User } from 'lucide-react';
import { useState } from 'react';
import { NotificationDropdown } from '../common/NotificationDropdown';

export const AdminTopbar = () => {
  const [showNotifications, setShowNotifications] = useState(false);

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
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-bnb-silver hover:text-bnb-accent transition-colors p-2"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-bnb-accent text-bnb-cream text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-bnb-accent/40">
              4
            </span>
          </button>
          {showNotifications && (
            <NotificationDropdown role="admin" onClose={() => setShowNotifications(false)} />
          )}
        </div>
        
        <div className="flex items-center gap-4 pl-8 border-l border-white/5">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-bnb-cream">Josh Admin</p>
            <p className="text-[10px] text-bnb-accent uppercase font-bold tracking-widest">Super Admin</p>
          </div>
          <div className="w-10 h-10 bg-bnb-glass rounded-xl flex items-center justify-center text-bnb-silver border border-white/10 hover:border-bnb-accent/30 transition-all cursor-pointer overflow-hidden">
            <User className="w-6 h-6" />
          </div>
        </div>
      </div>
    </header>
  );
};
