'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { User } from '@/types';
import { Search, Filter, Download, UserPlus, Mail, Phone, Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ClientsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const fetchClients = useCallback(() => {
    // In a real app, pass search and filter params to the API
    return adminApiService.getUsers(); 
  }, []);

  const { data: clients, isLoading } = useAdminData(fetchClients);

  const filteredClients = useMemo(() => {
    if (!clients) return [];
    return clients.filter(client => {
      const matchesSearch = 
        client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.phone?.includes(searchQuery) ||
        client.email?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || (filterStatus === 'active' ? true : false); // Mock logic for now
      
      return matchesSearch && matchesStatus;
    });
  }, [clients, searchQuery, filterStatus]);

  const handleExport = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Role', 'Joined Date'];
    const csvContent = [
      headers.join(','),
      ...filteredClients.map(c => [c.id, c.name, c.email, c.phone, c.role, c.created_at].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `clients_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      header: 'Client Name',
      accessor: (item: User) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-bold text-bnb-accent border border-white/5">
            {item.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="font-bold text-bnb-cream text-sm">{item.name || 'Anonymous'}</p>
            <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">Customer ID: #{item.id}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Contact Information',
      accessor: (item: User) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-bnb-silver/60 text-xs">
            <Mail className="w-3 h-3 text-bnb-accent/50" />
            {item.email || 'No Email'}
          </div>
          <div className="flex items-center gap-2 text-bnb-silver/60 text-xs">
            <Phone className="w-3 h-3 text-bnb-accent/50" />
            {item.phone}
          </div>
        </div>
      )
    },
    {
      header: 'Member Since',
      accessor: (item: User) => (
        <div className="flex items-center gap-2 text-xs text-bnb-silver/40 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: User) => (
        <Badge variant="success">Active</Badge>
      )
    },
    {
      header: 'Actions',
      accessor: (item: User) => (
        <div className="flex gap-2">
          <button className="h-9 px-4 flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent text-xs font-bold transition-all">
            View History <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Client Directory</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage guest profiles, booking history, and preferences.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search clients..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <Button variant="ghost" size="md" className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10 text-bnb-silver" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button className="btn-primary h-12 gap-2 px-8">
            <UserPlus className="w-4 h-4" /> Add Client
          </Button>
        </div>
      </div>

      <div className="glass-panel p-4 rounded-2xl flex gap-4 border-white/5 overflow-x-auto">
        {['all', 'active', 'inactive'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status as any)}
            className={clsx(
              "px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
              filterStatus === status ? "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20" : "text-bnb-silver/40 hover:text-bnb-silver"
            )}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredClients} isLoading={isLoading} />
      </div>
    </div>
  );
}

function clsx(...args: any[]) {
  return args.filter(Boolean).join(' ');
}
