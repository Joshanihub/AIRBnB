'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import api from '@/services/api';
import { DataTable } from '@/components/admin/DataTable';
import { User, Users, Mail, ShieldCheck, UserPlus, Trash2, ShieldAlert, Zap, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast, ToastType } from '@/components/ui/Toast';
import { GatedFeature } from '@/components/common/GatedFeature';
import { useTranslation } from '@/hooks/useTranslation';

export default function TeamManagementPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean, id?: string}>({
    message: '', type: 'info', visible: false, id: 'team-toast'
  });

  const fetchTeam = useCallback(() => api.get('/admin/clients').then(res => res.data), []); // Reusing clients endpoint for now or create specific one
  const { data: team, isLoading, setData } = useAdminData(fetchTeam);

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true, id: 'team-toast' });
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      await api.post('/addons/team/add', { email });
      showToast(t('common.save') + " successful: Team member added.", "success");
      setEmail('');
      // Refresh team list logic
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to add member.", "error");
    } finally {
      setIsAdding(false);
    }
  };

  const columns = [
    {
      header: 'Manager',
      accessor: (item: any) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 shrink-0 text-bnb-silver/40">
            <User size={20} />
          </div>
          <div>
            <p className="font-bold text-bnb-cream text-sm">{item.name || 'Pending Invitation'}</p>
            <p className="text-[10px] text-bnb-silver/40 font-medium uppercase tracking-widest">{item.email}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Access Level',
      accessor: (item: any) => (
        <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-[10px] font-bold uppercase tracking-widest">Asset Manager</span>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: any) => (
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]" />
            <span className="text-[10px] font-black text-bnb-silver/60 uppercase tracking-widest">Active</span>
        </div>
      )
    },
    {
      header: 'Actions',
      accessor: (item: any) => (
        <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-400 transition-all">
          <Trash2 size={18} />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <Toast id={toast.id || 'team-toast'} isVisible={toast.visible} message={toast.message} type={toast.type} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-[10px] font-black uppercase tracking-widest mb-4">
            <Users size={14} className="fill-bnb-accent" /> Team Operations
          </div>
          <h1 className="text-4xl font-black text-bnb-cream tracking-tighter leading-none">Team Expansion</h1>
          <p className="text-bnb-silver/40 text-sm mt-2 font-medium">Delegate management of your global assets to verified managers.</p>
        </div>

        <GatedFeature featureCode="TEAM_EXPANSION">
            <form onSubmit={handleAddMember} className="flex gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-80">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/20" />
                    <input
                        type="email"
                        required
                        placeholder="Manager email address..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 h-14 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 transition-all"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <Button type="submit" isLoading={isAdding} className="btn-primary h-14 px-8 gap-2 shrink-0">
                    <UserPlus size={18} /> <span className="hidden sm:inline">Add Member</span>
                </Button>
            </form>
        </GatedFeature>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-6">
              <div className="glass-panel rounded-[40px] overflow-hidden border-white/5 shadow-2xl">
                  <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                      <h3 className="font-bold text-bnb-cream flex items-center gap-2">
                          <ShieldCheck size={18} className="text-bnb-accent" /> Active Team Members
                      </h3>
                      <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bnb-silver/20" />
                          <input type="text" placeholder="Filter team..." className="bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs text-bnb-cream outline-none focus:border-bnb-accent/20" />
                      </div>
                  </div>
                  <DataTable columns={columns} data={team || []} isLoading={isLoading} />
              </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
              <div className="glass-panel p-8 rounded-[40px] border-bnb-accent/20 bg-bnb-accent/[0.02] space-y-6">
                  <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                      <Zap size={24} className="fill-bnb-accent" />
                  </div>
                  <h4 className="text-xl font-bold text-bnb-cream tracking-tight">Expansion Details</h4>
                  <div className="space-y-4">
                      <div className="flex justify-between items-center text-xs">
                          <span className="text-bnb-silver/40 font-bold uppercase">Plan Tier</span>
                          <span className="text-bnb-accent font-black uppercase">Enterprise</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                          <span className="text-bnb-silver/40 font-bold uppercase">Seats Used</span>
                          <span className="text-bnb-cream font-black">{(team || []).length} / 10</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-bnb-accent" style={{ width: `${((team || []).length / 10) * 100}%` }} />
                      </div>
                  </div>
                  <p className="text-[10px] text-bnb-silver/40 leading-relaxed font-medium">
                      Managers can view bookings, communicate with guests, and update maintenance requests but cannot delete assets or modify bank details.
                  </p>
              </div>

              <div className="glass-panel p-8 rounded-[40px] border-white/5 space-y-4">
                  <div className="flex items-center gap-3 text-bnb-silver/60">
                      <ShieldAlert size={20} />
                      <h5 className="font-bold text-sm">Security Audit</h5>
                  </div>
                  <p className="text-[10px] text-bnb-silver/40 leading-relaxed">
                      All team actions are logged in the global audit trail for compliance and safety.
                  </p>
                  <button className="text-[10px] font-black text-bnb-accent uppercase tracking-widest hover:underline">View Logs</button>
              </div>
          </div>
      </div>
    </div>
  );
}
