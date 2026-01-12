'use client';

import { BarChart3, Download, Calendar, Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ChartCard } from '@/components/admin/ChartCard';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { dashboardStats } from '@/services/mockData';

export default function ReportsPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
          <p className="text-sm text-gray-500">Analyze your business performance over time.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button variant="ghost" className="gap-2 text-red-600 border-red-100 hover:bg-red-50">
            <Download className="w-4 h-4" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <Calendar className="w-4 h-4" /> Date Range:
        </div>
        <select className="bg-gray-50 border-none rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-primary outline-none">
          <option>Last 30 Days</option>
          <option>Last Quarter</option>
          <option>Year to Date</option>
          <option>Custom Range</option>
        </select>
        <div className="h-4 w-[1px] bg-gray-200 hidden md:block" />
        <Button variant="ghost" size="sm" className="gap-2">
          <Filter className="w-4 h-4" /> More Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <ChartCard title="Revenue Distribution by Month">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dashboardStats.revenueExpensesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend iconType="circle" />
              <Bar dataKey="revenue" name="Total Revenue" fill="#FF385C" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Total Expenses" fill="#008489" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid md:grid-cols-2 gap-8">
           <div className="bg-white p-6 rounded-2xl border shadow-sm">
              <h3 className="font-bold mb-4">Summary Statistics</h3>
              <div className="space-y-4">
                {[
                  { label: 'Average Booking Value', value: '$342.00' },
                  { label: 'Occupancy Rate', value: '78.5%' },
                  { label: 'Repeat Customer Rate', value: '12.4%' },
                  { label: 'Cancellation Rate', value: '4.2%' },
                ].map((stat) => (
                  <div key={stat.label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                    <span className="text-gray-500 text-sm">{stat.label}</span>
                    <span className="font-bold text-gray-900">{stat.value}</span>
                  </div>
                ))}
              </div>
           </div>
           
           <div className="bg-white p-6 rounded-2xl border shadow-sm">
              <h3 className="font-bold mb-4">Top Performing Rooms</h3>
              <div className="space-y-4">
                {[
                  { name: 'Luxury Ocean Suite', revenue: '$4,200', bookings: 12 },
                  { name: 'City Penthouse', revenue: '$3,850', bookings: 9 },
                  { name: 'Mountain View Cabin', revenue: '$2,400', bookings: 15 },
                ].map((room) => (
                  <div key={room.name} className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-sm">{room.name}</p>
                      <p className="text-[10px] text-gray-400 uppercase font-bold">{room.bookings} Bookings</p>
                    </div>
                    <span className="text-primary font-bold">{room.revenue}</span>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
