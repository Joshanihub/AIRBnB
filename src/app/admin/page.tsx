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
  <div className="bg-white p-6 rounded-2xl border shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-gray-50 rounded-xl">
        <Icon className="w-6 h-6 text-gray-700" />
      </div>
      {trend && (
        <span className={`text-xs font-bold flex items-center gap-1 ${trendType === 'up' ? 'text-green-600' : 'text-red-600'}`}>
          {trendType === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </span>
      )}
    </div>
    <p className="text-sm text-gray-500 font-medium">{title}</p>
    <p className="text-3xl font-bold mt-1">{value}</p>
  </div>
);

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm">Welcome back, here's what's happening today.</p>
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
        <div className="bg-white p-8 rounded-2xl border shadow-sm">
          <h3 className="text-lg font-bold mb-8">Revenue vs Expenses</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardStats.revenueExpensesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#FF385C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bookings Trend */}
        <div className="bg-white p-8 rounded-2xl border shadow-sm">
          <h3 className="text-lg font-bold mb-8">Bookings Trend</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardStats.bookingsTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="bookings" 
                  name="Bookings" 
                  stroke="#FF385C" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#FF385C', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
