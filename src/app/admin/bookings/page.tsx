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
      accessor: (item: Booking) => <span className="font-bold text-dark">#{item.id}</span>
    },
    {
      header: 'Client',
      accessor: (item: Booking) => (
        <div>
          <div className="font-bold text-dark">{item.userName}</div>
          <div className="text-[10px] uppercase tracking-wider font-bold text-secondary">Registered Guest</div>
        </div>
      )
    },
    {
      header: 'Room',
      accessor: (item: Booking) => <span className="font-medium text-text-main">{item.roomName}</span>
    },
    {
      header: 'Dates',
      accessor: (item: Booking) => (
        <div className="text-sm font-medium text-text-main/70">
          {item.checkIn} — {item.checkOut}
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: Booking) => {
        const variants: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
          'Confirmed': 'success',
          'Pending': 'warning',
          'Cancelled': 'error',
        };
        return <Badge variant={variants[item.status] || 'neutral'}>{item.status}</Badge>;
      }
    },
    {
      header: 'Payment',
      accessor: (item: Booking) => (
        <Badge variant={item.paymentStatus === 'Paid' ? 'success' : 'warning'}>
          {item.paymentStatus}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Booking) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-xl hover:bg-accent/10 hover:text-accent">
            <Eye className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-xl hover:bg-red-500/10 hover:text-red-500">
            <XCircle className="w-5 h-5" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-text-main tracking-tighter">Bookings Management</h1>
          <p className="text-sm font-medium text-text-main/60">View and manage all guest reservations.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
            <input 
              type="text" 
              placeholder="Search bookings..." 
              className="glass-input pl-12 pr-6 h-12 w-64"
            />
          </div>
          <Button variant="glass" size="md" className="gap-2 h-12">
            <Filter className="w-5 h-5" /> Filter
          </Button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <DataTable columns={columns} data={bookings || []} isLoading={isLoading} />
      </div>
    </div>
  );
}
