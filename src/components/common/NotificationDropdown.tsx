'use client';

import React from 'react';
import { Bell, Check, Info, AlertTriangle, X, Gift, Calendar, TrendingUp, Zap } from 'lucide-react';
import { clsx } from 'clsx';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'offer';
  time: string;
  read: boolean;
}

const notificationsByRole: Record<string, Notification[]> = {
  public: [
    {
      id: 1,
      title: 'Welcome Offer 🎁',
      message: 'Sign up today and get 15% off your first coastal retreat booking!',
      type: 'offer',
      time: 'Just now',
      read: false,
    },
    {
      id: 2,
      title: 'New Properties',
      message: 'Discover our newly listed luxury villas in Diani Beach.',
      type: 'info',
      time: '2 hours ago',
      read: false,
    },
  ],
  client: [
    {
      id: 1,
      title: 'Vacation Time? 🏖️',
      message: 'It\'s been a while! We have special weekend rates for your favorite suites.',
      type: 'offer',
      time: '10 mins ago',
      read: false,
    },
    {
      id: 2,
      title: 'Refer & Earn',
      message: 'Invite a friend to AIRBnb and get $50 credit for your next stay.',
      type: 'offer',
      time: '5 hours ago',
      read: false,
    },
    {
      id: 3,
      title: 'Booking Confirmed',
      message: 'Your stay at Mountain View Cabin is verified for next weekend.',
      type: 'success',
      time: '1 day ago',
      read: true,
    },
  ],
  admin: [
    {
      id: 1,
      title: 'New Reservation 📈',
      message: 'Alex Johnson booked the Luxury Ocean Suite for 5 nights.',
      type: 'info',
      time: '5 mins ago',
      read: false,
    },
    {
      id: 2,
      title: 'Business Offer 🚀',
      message: 'Get 20% off Premium Analytics tools this month only.',
      type: 'offer',
      time: '30 mins ago',
      read: false,
    },
    {
      id: 3,
      title: 'Payout Processed',
      message: 'Weekly earnings of $2,450 sent to your verified M-Pesa account.',
      type: 'success',
      time: '2 hours ago',
      read: false,
    },
    {
      id: 4,
      title: 'Maintenance Alert',
      message: 'Cleaning schedule update needed for Penthouse #2.',
      type: 'warning',
      time: '4 hours ago',
      read: true,
    },
  ]
};

export const NotificationDropdown = ({ 
  role = 'public', 
  onClose 
}: { 
  role?: 'public' | 'client' | 'admin', 
  onClose: () => void 
}) => {
  const notifications = notificationsByRole[role];

  return (
    <div className="absolute top-full right-0 mt-4 w-96 glass-panel rounded-3xl overflow-hidden shadow-2xl z-[150] border-white/10 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-bnb-cream font-bold">
          {role === 'public' ? 'Updates & Offers' : 'Notifications'}
        </h3>
        <button onClick={onClose} className="text-bnb-silver/40 hover:text-bnb-cream transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="max-h-[450px] overflow-y-auto">
        {notifications.map((notif) => (
          <div 
            key={notif.id} 
            className={clsx(
              "p-5 border-b border-white/5 flex gap-4 hover:bg-white/5 transition-colors cursor-pointer group",
              !notif.read && "bg-bnb-accent/[0.03]"
            )}
          >
            <div className={clsx(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg",
              notif.type === 'info' && "bg-blue-500/10 text-blue-400",
              notif.type === 'success' && "bg-green-500/10 text-green-400",
              notif.type === 'warning' && "bg-bnb-accent/10 text-bnb-accent",
              notif.type === 'offer' && "bg-purple-500/10 text-purple-400 shadow-purple-500/5",
            )}>
              {notif.type === 'info' && <Info className="w-5 h-5" />}
              {notif.type === 'success' && <Check className="w-5 h-5" />}
              {notif.type === 'warning' && <AlertTriangle className="w-5 h-5" />}
              {notif.type === 'offer' && <Gift className="w-5 h-5" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">{notif.title}</p>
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
      
      {role !== 'public' ? (
        <button className="w-full py-4 text-center text-xs font-bold text-bnb-accent uppercase tracking-widest hover:bg-white/5 transition-colors border-t border-white/5">
          Mark all as read
        </button>
      ) : (
        <button className="w-full py-4 text-center text-xs font-bold text-bnb-accent uppercase tracking-widest hover:bg-white/5 transition-colors border-t border-white/5">
          Join our newsletter
        </button>
      )}
    </div>
  );
};
