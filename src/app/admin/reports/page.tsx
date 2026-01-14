'use client';

import { BarChart3, Download, Calendar, Filter, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';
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
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { dashboardStats } from '@/services/mockData';

export default function ReportsPage() {
  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Intelligence & Analytics</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Deep dive into your property performance and financial health.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10 text-bnb-silver">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button className="btn-primary h-12 gap-2 px-8">
            <Download className="w-4 h-4" /> Generate PDF
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-6 items-center border-white/5">
        <div className="flex items-center gap-3 text-xs font-bold text-bnb-silver/60 uppercase tracking-widest ml-2">
          <Calendar className="w-4 h-4 text-bnb-accent" /> Timeframe:
        </div>
        <div className="flex gap-2">
          {['Last 30 Days', 'Quarterly', 'Yearly'].map((range) => (
            <button 
              key={range}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                range === 'Last 30 Days' ? 'bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20' : 'bg-white/5 text-bnb-silver hover:bg-white/10'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
        <div className="h-6 w-[1px] bg-white/5 hidden md:block" />
        <Button variant="ghost" size="sm" className="gap-2 text-bnb-accent font-bold text-xs uppercase tracking-widest">
          <Filter className="w-4 h-4" /> Advanced Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-10">
        <div className="glass-panel p-8 rounded-[40px] border-white/5 shadow-2xl">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-lg font-bold text-bnb-cream">Revenue vs Operational Costs</h3>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-bnb-accent" />
                <span className="text-xs font-bold text-bnb-silver/60 uppercase tracking-wider">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-bnb-silver/20" />
                <span className="text-xs font-bold text-bnb-silver/60 uppercase tracking-wider">Expenses</span>
              </div>
            </div>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardStats.revenueExpensesData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EB5E28" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EB5E28" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(204, 197, 185, 0.05)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 600 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 600 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#403D39', 
                    borderRadius: '20px', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#EB5E28" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="expenses" stroke="rgba(204, 197, 185, 0.2)" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
           <div className="glass-panel p-8 rounded-[40px] border-white/5">
              <h3 className="text-lg font-bold mb-8 text-bnb-cream">Efficiency Metrics</h3>
              <div className="space-y-6">
                {[
                  { label: 'Avg. Stay Revenue', value: '$342.00', trend: '+5.2%', up: true },
                  { label: 'Occupancy Rate', value: '78.5%', trend: '+12.4%', up: true },
                  { label: 'Customer Lifetime Value', value: '$1,240', trend: '-2.1%', up: false },
                  { label: 'Net Profit Margin', value: '64.2%', trend: '+8.7%', up: true },
                ].map((stat) => (
                  <div key={stat.label} className="flex justify-between items-center py-4 border-b border-white/5 last:border-0">
                    <div>
                      <span className="text-bnb-silver/40 text-[10px] font-bold uppercase tracking-widest block mb-1">{stat.label}</span>
                      <span className="font-bold text-bnb-cream text-lg">{stat.value}</span>
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${stat.up ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      {stat.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {stat.trend}
                    </div>
                  </div>
                ))}
              </div>
           </div>
           
           <div className="glass-panel p-8 rounded-[40px] border-white/5">
              <h3 className="text-lg font-bold mb-8 text-bnb-cream">Asset Performance</h3>
              <div className="space-y-6">
                {[
                  { name: 'Luxury Ocean Suite', revenue: '$4,200', bookings: 12, color: 'bg-bnb-accent' },
                  { name: 'City Penthouse', revenue: '$3,850', bookings: 9, color: 'bg-blue-500' },
                  { name: 'Mountain View Cabin', revenue: '$2,400', bookings: 15, color: 'bg-green-500' },
                ].map((room) => (
                  <div key={room.name} className="flex items-center gap-4 group">
                    <div className={`w-1 h-10 rounded-full ${room.color} opacity-40 group-hover:opacity-100 transition-opacity`} />
                    <div className="flex-1">
                      <p className="font-bold text-bnb-cream text-sm mb-1">{room.name}</p>
                      <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">{room.bookings} reservations this month</p>
                    </div>
                    <div className="text-right">
                      <p className="text-bnb-cream font-bold text-sm">{room.revenue}</p>
                      <ArrowUpRight className="w-3 h-3 text-bnb-silver/20 ml-auto mt-1" />
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="ghost" className="w-full mt-10 text-[10px] font-bold uppercase tracking-[0.2em] text-bnb-silver/40 hover:text-bnb-accent border border-white/5 rounded-2xl py-4">
                View Asset Details
              </Button>
           </div>
        </div>
      </div>
    </div>
  );
}
