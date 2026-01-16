'use client';

import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Calendar, Tag, Trash2, History, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ArchivesPage() {
  const { data: archives, isLoading, setData } = useAdminData(async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const token = localStorage.getItem('bnb_token');
    const res = await fetch(`${API_URL}/bookings/archives`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  });

  const columns = [
    {
      header: 'Booking ID',
      accessor: (item: any) => <span className="font-bold text-bnb-cream">#{item.id}</span>
    },
    {
      header: 'Client',
      accessor: (item: any) => (
        <div>
          <p className="font-bold text-bnb-cream text-sm">{item.user_name}</p>
          <p className="text-[10px] text-bnb-silver/40 uppercase font-bold mt-1">Archived on {new Date(item.archived_at).toLocaleDateString()}</p>
        </div>
      )
    },
    {
      header: 'Property',
      accessor: (item: any) => <span className="text-bnb-silver text-sm">{item.room_name}</span>
    },
    {
      header: 'Revenue',
      accessor: (item: any) => <span className="font-bold text-bnb-accent">${item.total_amount}</span>
    },
    {
      header: 'Actions',
      accessor: (item: any) => (
        <div className="flex gap-2">
          <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all" title="Restore Record">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all" title="Permanent Delete">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
          <History className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">System Archives</h1>
          <p className="text-sm font-medium text-bnb-silver/40">Historical records and soft-deleted reservations.</p>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={archives || []} isLoading={isLoading} />
      </div>
    </div>
  );
}
