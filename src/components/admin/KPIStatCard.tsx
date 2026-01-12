import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { clsx } from 'clsx';

interface KPIStatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendType?: 'up' | 'down';
}

export const KPIStatCard = ({ title, value, icon: Icon, trend, trendType }: KPIStatCardProps) => (
  <div className="glass-card p-6 flex flex-col justify-between h-40">
    <div className="flex justify-between items-start">
      <div className="p-3 bg-secondary/10 rounded-2xl">
        <Icon className="w-6 h-6 text-text-main/70" />
      </div>
      {trend && (
        <span className={clsx(
          'text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1',
          trendType === 'up' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
        )}>
          {trendType === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </span>
      )}
    </div>
    <div>
      <p className="text-xs text-secondary font-bold uppercase tracking-wider mb-1">{title}</p>
      <p className="text-3xl font-bold text-text-main tracking-tight">{value}</p>
    </div>
  </div>
);
