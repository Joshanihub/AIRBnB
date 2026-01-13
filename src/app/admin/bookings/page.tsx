'use client';

import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Booking } from '@/types';
import { Search, Filter, Eye, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function BookingsManagementPage() {
  const { data: bookings, isLoading } = useAdminData(adminApiService.getBookings);

  const columns = [
    {
      header: 'Booking ID',
      accessor: (item: Booking) => <span className="font-bold text-bnb-cream">#{item.id}</span>
    },
    {
      header: 'Client',
      accessor: (item: Booking) => (
        <div>
          <div className="font-bold text-bnb-cream">{item.user_name}</div>
          <div className="text-[10px] uppercase tracking-wider font-bold text-bnb-silver">Registered Guest</div>
        </div>
      )
    },
    {
      header: 'Room',
      accessor: (item: Booking) => <span className="font-medium text-bnb-silver">{item.room_name}</span>
    },
    {
      header: 'Dates',
      accessor: (item: Booking) => (
        <div className="text-sm font-medium text-bnb-silver/70">
          {item.check_in} — {item.check_out}
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: Booking) => {
        const variants: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
          'confirmed': 'success',
          'pending': 'warning',
          'cancelled': 'error',
          'paid': 'success',
          'checked_in': 'neutral',
          'checked_out': 'neutral'
        };
        return <Badge variant={variants[item.status] || 'neutral'}>{item.status}</Badge>;
      }
    },
    {
      header: 'Total Amount',
      accessor: (item: Booking) => (
        <span className="font-bold text-bnb-accent">
          ${item.total_amount?.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Booking) => (
        <div className="flex gap-2">
          <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-bnb-accent/10 hover:text-bnb-accent transition-all">
            <Eye className="w-5 h-5" />
          </button>
          <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-red-500/10 hover:text-red-500 transition-all">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter">Bookings Management</h1>
          <p className="text-sm font-medium text-bnb-silver/60">View and manage all guest reservations.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-silver/40" />
            <input 
              type="text" 
              placeholder="Search bookings..." 
              className="bg-white/5 border border-white/10 rounded-xl pl-12 pr-6 h-12 w-64 text-bnb-cream focus:ring-1 focus:ring-bnb-accent outline-none"
            />
          </div>
          <Button variant="glass" size="md" className="gap-2 h-12">
            <Filter className="w-5 h-5" /> Filter
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <DataTable columns={columns} data={bookings || []} isLoading={isLoading} />
      </div>
    </div>
  );
}
