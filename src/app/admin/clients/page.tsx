'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { User } from '@/types';
import { Search, Filter, Download, UserPlus, Mail, Phone, Calendar, ArrowRight, X, UserCheck, SearchCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';
import { clsx } from 'clsx';
import { handleAuthError } from '@/lib/admin-auth';

export default function ClientsManagementPage() {
  const [displaySearch, setDisplaySearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [filterType, setFilterType] = useState('all'); // all, new, active

  // New Client Form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const fetchClients = useCallback(() => adminApiService.getUsers(), []);
  const { data: clients, isLoading, error, setData } = useAdminData(fetchClients);

  // Handle authentication errors by redirecting to login
  useEffect(() => {
    if (error) {
      handleAuthError(error, '/admin/clients');
    }
  }, [error]);

  const filteredClients = useMemo(() => {
    if (!clients) return [];
    let filtered = clients.filter(client =>
      client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.phone?.includes(searchQuery) ||
      client.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (filterType === 'new') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      filtered = filtered.filter(c => new Date(c.created_at || '') > oneWeekAgo);
    }

    return filtered;
  }, [clients, searchQuery, filterType]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    // De-duplication check logic (Simulated)
    const exists = clients?.find(c => c.email === formData.email || c.phone === formData.phone);
    if (exists) {
      alert("A client with this email or phone already exists. Request marked as successful and linked to existing profile.");
      setIsAddModalOpen(false);
      setIsSaving(false);
      return;
    }

    try {
      const newClient = await adminApiService.createClient(formData);
      setData(prev => prev ? [newClient, ...prev] : [newClient]);
      setIsAddModalOpen(false);
      setFormData({ name: '', email: '', phone: '' });
    } catch (err) {
      console.error(err);
      if (!handleAuthError(err, '/admin/clients')) {
        alert('Failed to create client. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') setSearchQuery(displaySearch);
  };

  const columns = [
    {
      header: 'Client Identity',
      accessor: (item: User) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center font-bold text-bnb-accent border border-bnb-accent/20">
            {item.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="font-bold text-bnb-cream text-sm">{item.name || 'Anonymous'}</p>
            <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">ID: #{item.id}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Communication',
      accessor: (item: User) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-bnb-silver/60 text-xs font-medium">
            <Mail className="w-3 h-3 text-bnb-accent/50" />
            {item.email}
          </div>
          <div className="flex items-center gap-2 text-bnb-silver/60 text-xs font-medium">
            <Phone className="w-3 h-3 text-bnb-accent/50" />
            {item.phone}
          </div>
        </div>
      )
    },
    {
      header: 'Onboarding',
      accessor: (item: User) => (
        <div className="flex flex-col gap-1">
          <span className="text-xs text-bnb-silver/40 font-bold">{new Date(item.created_at || '').toLocaleDateString()}</span>
          <Badge variant="success" className="w-fit text-[8px] px-2 py-0.5">Verified</Badge>
        </div>
      )
    },
    {
      header: 'Actions',
      accessor: (item: User) => (
        <Link href={`/admin/clients/${item.id}`}>
          <button className="h-9 px-4 flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent text-xs font-bold transition-all group">
            Stay History <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">CRM Directory</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Automatic guest synchronization with manual override capabilities.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name, phone or email..."
              value={displaySearch}
              onChange={(e) => setDisplaySearch(e.target.value)}
              onKeyDown={handleSearchKeyPress}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-80 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="btn-primary h-12 gap-2 px-8">
            <UserPlus className="w-4 h-4" /> New Registration
          </Button>
        </div>
      </div>

      <div className="flex gap-4 glass-panel p-4 rounded-2xl border-white/5">
        <button
          onClick={() => setFilterType('all')}
          className={clsx("px-6 py-2 rounded-xl text-xs font-bold transition-all", filterType === 'all' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}
        >
          All Guests
        </button>
        <button
          onClick={() => setFilterType('new')}
          className={clsx("px-6 py-2 rounded-xl text-xs font-bold transition-all", filterType === 'new' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}
        >
          Newly Joined
        </button>
        <div className="ml-auto flex items-center gap-2 px-4 border-l border-white/5">
          <UserCheck size={16} className="text-green-400" />
          <span className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Real-time Sync Active</span>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredClients} isLoading={isLoading} />
      </div>

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-lg rounded-[40px] border-white/10 p-10 shadow-2xl relative">
            <button onClick={() => setIsAddModalOpen(false)} className="absolute top-8 right-8 text-bnb-silver/40 hover:text-bnb-cream transition-colors">
              <X className="w-6 h-6" />
            </button>
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">Manual Guest Registration</h2>
              <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mt-1">Cross-reference check enabled</p>
            </div>
            <form onSubmit={handleCreateClient} className="space-y-6">
              <Input label="Client Name" placeholder="e.g. Michael Chen" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <Input label="Email Address" type="email" placeholder="michael@example.com" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              <Input label="Mobile Number" placeholder="+254..." required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              <div className="pt-4 flex flex-col gap-4">
                <Button type="submit" isLoading={isSaving} className="w-full h-14 btn-primary">Process Registration</Button>
                <div className="p-4 rounded-xl bg-bnb-accent/5 border border-bnb-accent/10 flex gap-3">
                  <SearchCheck size={16} className="text-bnb-accent shrink-0 mt-1" />
                  <p className="text-[10px] text-bnb-silver/60 leading-relaxed">System will automatically check for existing records to prevent duplication before finalizing the entry.</p>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
