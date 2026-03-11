'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import {
  BarChart3,
  Download,
  Calendar,
  Filter,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  FileText,
  Eye,
  X,
  MapPin,
  Users,
  DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  CartesianGrid,
  Tooltip, 
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis
} from 'recharts';
import { clsx } from 'clsx';
import { Room } from '@/types';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';

export default function ReportsPage() {
  const [timeframe, setTimeframe] = useState<'30days' | 'quarterly' | 'yearly'>('30days');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Room | null>(null);

  const { data: stats } = useAdminData(adminApiService.getDashboardStats);
  const { data: roomsResponse } = useAdminData(adminApiService.getRooms);
  const rooms = useMemo(() => {
    return Array.isArray(roomsResponse) ? roomsResponse : roomsResponse?.data || [];
  }, [roomsResponse]);

  // Advanced Filters
  const [assetType, setAssetType] = useState('all');
  const [revenueThreshold, setRevenueThreshold] = useState('0');

  const { data: reportsData } = useAdminData(() => adminApiService.getReportsData(timeframe));
  const reportData = useMemo(() => {
    return reportsData?.revenueData || [];
  }, [reportsData]);

  const filteredAssets = useMemo(() => {
    return rooms.filter(room => {
      const matchesType = assetType === 'all' || room.description?.toLowerCase().includes(assetType.toLowerCase());
      const matchesRev = room.price_per_night >= parseInt(revenueThreshold);
      return matchesType && matchesRev;
    });
  }, [rooms, assetType, revenueThreshold]);

  const handleExportCSV = () => {
    const headers = ['Month', 'Revenue', 'Expenses'];
    const csvContent = [
      headers.join(','),
      ...reportData.map(d => `${d.month},${d.revenue},${d.expenses}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Report_${timeframe}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Intelligence & Analytics</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Real-time performance metrics and predictive insights.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={handleExportCSV} className="gap-2 h-12 px-4 border border-bnb-accent/30 bg-bnb-accent/10 rounded-2xl hover:bg-bnb-accent/20 text-bnb-accent hover:text-white">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button onClick={() => window.print()} className="btn-primary h-12 gap-2 px-8">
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
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Asset Category</label>
                <select
                  value={assetType}
                  onChange={e => setAssetType(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-bnb-cream outline-none"
                >
                  <option value="all" className="bg-bnb-dark">All Categories</option>
                  <option value="suite" className="bg-bnb-dark">Suites</option>
                  <option value="villa" className="bg-bnb-dark">Villas</option>
                  <option value="cabin" className="bg-bnb-dark">Cabins</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Min. Monthly Revenue ($)</label>
                <input
                  type="number"
                  value={revenueThreshold}
                  onChange={e => setRevenueThreshold(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-bnb-cream outline-none"
                />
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
            <h3 className="text-lg font-bold text-bnb-cream">Capital Flow vs Operations</h3>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-bnb-accent" />
                <span className="text-xs font-bold text-bnb-silver/60 uppercase tracking-wider">Gross Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-bnb-silver/20" />
                <span className="text-xs font-bold text-bnb-silver/60 uppercase tracking-wider">Burn Rate</span>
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
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 600 }} />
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
              <h3 className="text-lg font-bold mb-8 text-bnb-cream">Efficiency Scorecard</h3>
              <div className="space-y-6">
                {[
                  { label: 'Avg. Stay Revenue', value: `$${(filteredAssets.reduce((a,c)=>a+c.price_per_night,0)/filteredAssets.length || 0).toFixed(2)}`, trend: '+5.2%', up: true },
                  { label: 'Portfolio Size', value: filteredAssets.length, trend: 'Live', up: true },
                  { label: 'Gross Potential', value: `$${filteredAssets.reduce((a,c)=>a+c.price_per_night,0).toLocaleString()}`, trend: '+8.7%', up: true },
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
              <h3 className="text-lg font-bold mb-8 text-bnb-cream">Asset Contribution</h3>
              <div className="space-y-6 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                {filteredAssets.map((room) => (
                  <div key={room.id} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/10">
                       <Image 
                         src={room.images?.[0] || '/placeholder.jpg'} 
                         alt={room.name}
                         width={40}
                         height={40}
                         className="w-full h-full object-cover"
                       />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-bnb-cream text-sm mb-1">{room.name}</p>
                      <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">${room.price_per_night} per night</p>
                    </div>
                    <button
                      onClick={() => setSelectedAsset(room)}
                      className="h-8 px-3 rounded-lg bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all text-[10px] font-bold uppercase tracking-widest"
                    >
                      Analyze
                    </button>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>

      {/* Asset Detail Overlay */}
      {selectedAsset && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-2xl rounded-[40px] border-white/10 p-10 shadow-2xl relative overflow-hidden">
             <button onClick={() => setSelectedAsset(null)} className="absolute top-8 right-8 text-bnb-silver/40 hover:text-bnb-cream"><X size={20}/></button>

             <div className="flex items-center gap-6 mb-10">
               <div className="w-24 h-24 rounded-3xl overflow-hidden border border-bnb-accent/20">
                 <Image 
                   src={selectedAsset.images?.[0] || '/placeholder.jpg'} 
                   alt={selectedAsset.name}
                   width={96}
                   height={96}
                   className="w-full h-full object-cover"
                 />
               </div>
               <div>
                 <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">{selectedAsset.name}</h2>
                 <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest flex items-center gap-2 mt-1">
                   <MapPin size={10} className="text-bnb-accent" /> {selectedAsset.address}
                 </p>
               </div>
             </div>

             <div className="grid grid-cols-3 gap-6 mb-10">
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                 <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Daily Revenue</p>
                 <p className="text-xl font-bold text-bnb-cream">${selectedAsset.price_per_night}</p>
               </div>
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                 <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Occupancy</p>
                 <p className="text-xl font-bold text-bnb-accent">88%</p>
               </div>
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                 <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Net Growth</p>
                 <p className="text-xl font-bold text-green-400">+12%</p>
               </div>
             </div>

             <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em]">Operational Insights</h4>
                <p className="text-sm text-bnb-silver/60 leading-relaxed">
                  This asset is currently outperforming its category average. Recommend dynamic pricing increase of 5% for the upcoming high season.
                </p>
                <div className="pt-6 border-t border-white/5 flex gap-4">
                  <Button className="btn-primary flex-1 h-12">Download Full Report</Button>
                  <Button variant="ghost" className="flex-1 h-12 border border-white/10 text-bnb-silver">Set Price Alert</Button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
