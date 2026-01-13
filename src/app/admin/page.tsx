'use client';

import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  CalendarCheck 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Legend 
} from 'recharts';
import { dashboardStats } from '@/services/mockData';

const StatCard = ({ title, value, icon: Icon, trend, trendType }: any) => (
  <div className="glass-card-premium p-6">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-bnb-accent/10 rounded-xl">
        <Icon className="w-6 h-6 text-bnb-accent" />
      </div>
      {trend && (
        <span className={`text-[10px] font-bold flex items-center gap-1 px-2 py-1 rounded-full ${trendType === 'up' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {trendType === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </span>
      )}
    </div>
    <p className="text-xs text-bnb-silver font-medium uppercase tracking-wider">{title}</p>
    <p className="text-3xl font-bold mt-1 text-bnb-cream">{value}</p>
  </div>
);

export default function AdminDashboard() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Executive Dashboard</h1>
        <p className="text-bnb-silver/60 text-sm mt-1">Real-time business intelligence for your BnB properties.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Monthly Revenue" 
          value={`$${dashboardStats.monthlyRevenue.toLocaleString()}`} 
          icon={DollarSign} 
          trend="+12.5%" 
          trendType="up" 
        />
        <StatCard 
          title="Monthly Expenses" 
          value={`$${dashboardStats.monthlyExpenses.toLocaleString()}`} 
          icon={TrendingDown} 
          trend="+4.2%" 
          trendType="down" 
        />
        <StatCard 
          title="Net Profit" 
          value={`$${dashboardStats.profit.toLocaleString()}`} 
          icon={TrendingUp} 
          trend="+18.3%" 
          trendType="up" 
        />
        <StatCard 
          title="New Clients" 
          value={dashboardStats.clientsThisMonth} 
          icon={Users} 
          trend="+5.1%" 
          trendType="up" 
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Revenue vs Expenses */}
        <div className="glass-panel p-8 rounded-3xl">
          <h3 className="text-lg font-bold mb-8 text-bnb-cream">Performance Metrics</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardStats.revenueExpensesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(204, 197, 185, 0.05)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255, 252, 242, 0.03)' }}
                  contentStyle={{ 
                    backgroundColor: '#403D39', 
                    borderRadius: '16px', 
                    border: '1px solid rgba(204, 197, 185, 0.1)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    color: '#FFFCF2'
                  }}
                  itemStyle={{ color: '#FFFCF2' }}
                />
                <Legend 
                  iconType="circle" 
                  wrapperStyle={{ paddingTop: '20px', fontSize: '12px', color: '#CCC5B9' }} 
                />
                <Bar dataKey="revenue" name="Revenue" fill="#EB5E28" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#CCC5B9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bookings Trend */}
        <div className="glass-panel p-8 rounded-3xl">
          <h3 className="text-lg font-bold mb-8 text-bnb-cream">Booking Trends</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardStats.bookingsTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(204, 197, 185, 0.05)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#403D39', 
                    borderRadius: '16px', 
                    border: '1px solid rgba(204, 197, 185, 0.1)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    color: '#FFFCF2'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="bookings" 
                  name="Bookings" 
                  stroke="#EB5E28" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#EB5E28', strokeWidth: 0 }} 
                  activeDot={{ r: 8, stroke: '#FFFCF2', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
