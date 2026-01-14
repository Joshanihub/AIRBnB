'use client';

import React from 'react';
import { Bell, Check, Info, AlertTriangle, X } from 'lucide-react';
import { clsx } from 'clsx';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    title: 'New Booking',
    message: 'Sarah Johnson just booked Coastal Suite #4.',
    type: 'info',
    time: '2 mins ago',
    read: false,
  },
  {
    id: 2,
    title: 'Payment Received',
    message: 'M-Pesa payment of $450 confirmed for booking #1024.',
    type: 'success',
    time: '15 mins ago',
    read: false,
  },
  {
    id: 3,
    title: 'Expense Alert',
    message: 'Monthly utility bill is due in 3 days.',
    type: 'warning',
    time: '1 hour ago',
    read: true,
  },
];

export const NotificationDropdown = ({ onClose }: { onClose: () => void }) => {
  return (
    <div className="absolute top-full right-0 mt-4 w-96 glass-panel rounded-3xl overflow-hidden shadow-2xl z-50 border-white/10 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-bnb-cream font-bold">Notifications</h3>
        <button onClick={onClose} className="text-bnb-silver/40 hover:text-bnb-cream">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="max-h-[400px] overflow-y-auto">
        {mockNotifications.map((notif) => (
          <div 
            key={notif.id} 
            className={clsx(
              "p-5 border-b border-white/5 flex gap-4 hover:bg-white/5 transition-colors cursor-pointer",
              !notif.read && "bg-bnb-accent/[0.03]"
            )}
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
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase">{notif.time}</p>
              </div>
              <p className="text-xs text-bnb-silver/60 leading-relaxed">{notif.message}</p>
            </div>
            {!notif.read && (
              <div className="w-1.5 h-1.5 rounded-full bg-bnb-accent mt-2 shrink-0" />
            )}
          </div>
        ))}
      </div>
      
      <button className="w-full py-4 text-center text-xs font-bold text-bnb-accent uppercase tracking-widest hover:bg-white/5 transition-colors">
        Mark all as read
      </button>
    </div>
  );
};
