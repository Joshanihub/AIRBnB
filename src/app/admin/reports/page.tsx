'use client';

import { useState, useMemo } from 'react';
import { BarChart3, Download, Calendar, Filter, TrendingUp, TrendingDown, ArrowUpRight, FileText } from 'lucide-react';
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
import { clsx } from 'clsx';

export default function ReportsPage() {
  const [timeframe, setTimeframe] = useState<'30days' | 'quarterly' | 'yearly'>('30days');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const reportData = useMemo(() => {
    // In a real app, this would filter based on 'timeframe' state
    // For now, we simulate the UI response
    return dashboardStats.revenueExpensesData;
  }, [timeframe]);

  const handleExportCSV = () => {
    const headers = ['Month', 'Revenue', 'Expenses'];
    const csvContent = [
      headers.join(','),
      ...reportData.map(d => `${d.name},${d.revenue},${d.expenses}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Business_Report_${timeframe}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleGeneratePDF = () => {
    // Using window.print() as a real-world high-fidelity PDF generator shortcut
    window.print();
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Intelligence & Analytics</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Deep dive into your property performance and financial health.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={handleExportCSV} className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10 text-bnb-silver">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button onClick={handleGeneratePDF} className="btn-primary h-12 gap-2 px-8">
            <FileText className="w-4 h-4" /> Generate PDF
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-6 items-center border-white/5 print:hidden">
        <div className="flex items-center gap-3 text-xs font-bold text-bnb-silver/60 uppercase tracking-widest ml-2">
          <Calendar className="w-4 h-4 text-bnb-accent" /> Timeframe:
        </div>
        <div className="flex gap-2">
          {[
            { id: '30days', label: 'Last 30 Days' },
            { id: 'quarterly', label: 'Quarterly' },
            { id: 'yearly', label: 'Yearly' }
          ].map((range) => (
            <button 
              key={range.id}
              onClick={() => setTimeframe(range.id as any)}
              className={clsx(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                timeframe === range.id 
                  ? "bg-bnb-accent text-bnb-cream border-bnb-accent shadow-lg shadow-bnb-accent/20" 
                  : "bg-white/5 text-bnb-silver border-white/5 hover:bg-white/10"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
        <div className="h-6 w-[1px] bg-white/5 hidden md:block" />
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={clsx(
            "transition-all duration-300 flex items-center justify-center hover:bg-white/5 px-4 py-2 gap-2 font-bold text-xs uppercase tracking-widest rounded-xl",
            showAdvanced ? "text-bnb-accent bg-bnb-accent/5" : "text-bnb-silver"
          )}
        >
          <Filter className="w-4 h-4" /> Advanced Filters
        </button>
      </div>

      {showAdvanced && (
        <div className="glass-panel p-8 rounded-3xl border-bnb-accent/10 animate-in slide-in-from-top-4 duration-500 print:hidden">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Property Group</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-bnb-cream outline-none">
                  <option className="bg-bnb-dark">All Properties</option>
                  <option className="bg-bnb-dark">Coastal Region</option>
                  <option className="bg-bnb-dark">Upcountry</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Revenue Threshold</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-bnb-cream outline-none">
                  <option className="bg-bnb-dark">Any Amount</option>
                  <option className="bg-bnb-dark">Over $1,000</option>
                  <option className="bg-bnb-dark">Over $5,000</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button className="btn-primary w-full h-10 text-[10px] uppercase tracking-widest">Apply Intelligence</Button>
              </div>
           </div>
        </div>
      )}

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
              <AreaChart data={reportData}>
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
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                    color: '#FFFCF2'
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
