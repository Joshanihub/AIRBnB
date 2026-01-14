'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Booking } from '@/types';
import { Search, Filter, Eye, XCircle, MoreHorizontal, Download, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

export default function BookingsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [targetStatus, setTargetStatus] = useState('');

  const fetchBookings = useCallback(() => adminApiService.getBookings(), []);
  const { data: bookings, isLoading, setData } = useAdminData(fetchBookings);

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings.filter(booking => {
      const matchesSearch = 
        booking.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.room_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.id.toString().includes(searchQuery);
      
      const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, filterStatus]);

  const handleDelete = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsDeleteModalOpen(true);
  };

  const handleStatusUpdate = (booking: Booking, status: string) => {
    setSelectedBooking(booking);
    setTargetStatus(status);
    setIsStatusModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedBooking) return;
    setData(prev => prev?.filter(b => b.id !== selectedBooking.id) || null);
    setIsDeleteModalOpen(false);
  };

  const confirmStatusUpdate = async () => {
    if (!selectedBooking) return;
    try {
      // In a real app: await adminApiService.updateBookingStatus(selectedBooking.id, targetStatus);
      setData(prev => prev?.map(b => b.id === selectedBooking.id ? { ...b, status: targetStatus as any } : b) || null);
      setIsStatusModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = () => {
    const headers = ['ID', 'Client', 'Room', 'Check In', 'Check Out', 'Status', 'Amount'];
    const csvContent = [
      headers.join(','),
      ...filteredBookings.map(b => [
        b.id, 
        `"${b.user_name}"`, 
        `"${b.room_name}"`, 
        b.check_in, 
        b.check_out, 
        b.status, 
        b.total_amount
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `bookings_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      header: 'Booking ID',
      accessor: (item: Booking) => (
        <span className="font-bold text-bnb-cream tracking-tight">#{item.id}</span>
      )
    },
    {
      header: 'Client',
      accessor: (item: Booking) => (
        <div>
          <div className="font-bold text-bnb-cream text-sm">{item.user_name}</div>
          <div className="text-[10px] uppercase tracking-[0.1em] font-bold text-bnb-silver/40">Registered Guest</div>
        </div>
      )
    },
    {
      header: 'Room',
      accessor: (item: Booking) => (
        <span className="font-medium text-bnb-silver text-sm">{item.room_name}</span>
      )
    },
    {
      header: 'Dates',
      accessor: (item: Booking) => (
        <div className="text-xs font-medium text-bnb-silver/60 leading-relaxed">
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
      header: 'Amount',
      accessor: (item: Booking) => (
        <span className="font-bold text-bnb-accent text-sm">
          ${item.total_amount?.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Booking) => (
        <div className="flex gap-2">
          {item.status === 'paid' && (
            <button 
              onClick={() => handleStatusUpdate(item, 'confirmed')}
              className="h-9 w-9 flex items-center justify-center rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500 hover:text-white transition-all"
              title="Confirm Booking"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
          <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all">
            <Eye className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDelete(item)}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Reservations</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage and track all guest stays and requests.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search bookings..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-2xl px-4 h-12 text-sm text-bnb-silver outline-none focus:ring-1 focus:ring-bnb-accent/50 transition-all cursor-pointer"
          >
            <option value="all" className="bg-bnb-dark">All Status</option>
            <option value="pending" className="bg-bnb-dark">Pending</option>
            <option value="paid" className="bg-bnb-dark">Paid</option>
            <option value="confirmed" className="bg-bnb-dark">Confirmed</option>
            <option value="cancelled" className="bg-bnb-dark">Cancelled</option>
          </select>
          <Button variant="ghost" size="md" className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredBookings} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Reservation"
        message="This action is permanent. Are you sure you want to delete this guest reservation?"
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        onConfirm={confirmStatusUpdate}
        title="Update Booking Status"
        message={`Are you sure you want to mark this booking as ${targetStatus}?`}
        confirmText="Update Status"
        variant="primary"
      />
    </div>
  );
}
