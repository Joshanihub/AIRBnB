'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Booking } from '@/types';
import { Search, Filter, Eye, XCircle, MoreHorizontal, Download, Trash2, CheckCircle2, EyeOff, Archive, FileText, History, RotateCcw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import clsx from 'clsx';
import { handleAuthError } from '@/lib/admin-auth';

export default function BookingsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'active' | 'archived'>('active');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [hideAmounts, setHideAmounts] = useState(true);
  const [showMoreActions, setShowMoreActions] = useState<number | null>(null);
  
  const actionMenuRef = useRef<HTMLDivElement>(null);

  const fetchBookings = useCallback(() => adminApiService.getBookings(), []);
  const { data: bookings, isLoading, error, setData } = useAdminData(fetchBookings);

  // Handle authentication errors by redirecting to login
  useEffect(() => {
    if (error) {
      handleAuthError(error, '/admin/bookings');
    }
  }, [error]);

  // Auto-confirmation logic simulation
  useEffect(() => {
    if (bookings) {
      const hasUnconfirmedBookings = bookings.some(b => b.status === 'pending');
      if (hasUnconfirmedBookings) {
        // In a real app, the backend handles this, but we'll show the admin they can sync
        console.log("Found bookings that could be auto-confirmed");
      }
    }
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings.filter(booking => {
      const matchesSearch = 
        booking.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.room_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.id.toString().includes(searchQuery);
      
      const isArchivedMatch = viewMode === 'archived' ? false : true;
      const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
      
      return matchesSearch && matchesStatus && isArchivedMatch;
    });
  }, [bookings, searchQuery, filterStatus, viewMode]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
        setShowMoreActions(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStatusUpdate = (booking: Booking, status: string) => {
    setSelectedBooking(booking);
    setTargetStatus(status);
    setIsStatusModalOpen(true);
  };

  const confirmStatusUpdate = async () => {
    if (!selectedBooking) return;
    setData(prev => prev?.map(b => b.id === selectedBooking.id ? { ...b, status: targetStatus as any } : b) || null);
    setIsStatusModalOpen(false);
  };

  const columns = [
    {
      header: 'Booking ID',
      accessor: (item: Booking) => <span className="font-bold text-bnb-cream tracking-tight">#{item.id}</span>
    },
    {
      header: 'Client',
      accessor: (item: Booking) => (
        <div>
          <div className="font-bold text-bnb-cream text-sm">{item.user_name}</div>
          <div className="text-[10px] uppercase tracking-[0.1em] font-bold text-bnb-silver/40">Verified Guest</div>
        </div>
      )
    },
    {
      header: 'Stay Details',
      accessor: (item: Booking) => (
        <div className="space-y-1">
          <p className="font-medium text-bnb-silver text-xs">{item.room_name}</p>
          <p className="text-[10px] text-bnb-silver/30 font-bold">{item.check_in} — {item.check_out}</p>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: Booking) => {
        const variants: Record<string, 'success' | 'warning' | 'error' | 'neutral' | 'info'> = {
          'confirmed': 'success',
          'pending': 'warning',
          'cancelled': 'error',
          'paid': 'info',
        };
        return (
          <div className="flex flex-col gap-1">
            <Badge variant={variants[item.status] || 'neutral'}>{item.status}</Badge>
            {item.status === 'pending' && (
              <span className="text-[8px] font-bold text-bnb-accent/60 uppercase tracking-widest flex items-center gap-1">
                <AlertCircle size={8} /> Awaiting Confirmation
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: 'Amount',
      accessor: (item: Booking) => (
        <span className={clsx("font-bold text-bnb-accent text-sm transition-all duration-300", hideAmounts && "blur-md select-none")}>
          ${item.total_amount?.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Booking) => (
        <div className="flex gap-2 relative">
          {viewMode === 'active' && item.status === 'pending' && (
            <button 
              onClick={() => handleStatusUpdate(item, 'confirmed')}
              className="h-9 px-3 flex items-center justify-center gap-2 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500 hover:text-white transition-all text-[10px] font-bold uppercase tracking-widest"
              title="Confirm Payment & Booking"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
            </button>
          )}
          <button
            onClick={() => setShowMoreActions(showMoreActions === item.id ? null : item.id)}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-bnb-silver transition-all"
          >
            <MoreHorizontal className="w-4 h-4" />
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
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Status management driven by payment verification.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
            <button onClick={() => setViewMode('active')} className={clsx("px-6 py-2 rounded-xl text-xs font-bold transition-all", viewMode === 'active' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>Active</button>
            <button onClick={() => setViewMode('archived')} className={clsx("px-6 py-2 rounded-xl text-xs font-bold transition-all", viewMode === 'archived' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40")}>Archives</button>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <button
            onClick={() => setHideAmounts(!hideAmounts)}
            className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-bnb-silver transition-all"
            title={hideAmounts ? "Show Financials" : "Hide Financials"}
          >
            {hideAmounts ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredBookings} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        onConfirm={confirmStatusUpdate}
        title="Payment Confirmation"
        message={`This will manually confirm the reservation. Ensure payment of $${selectedBooking?.total_amount} has been verified in the Financial Ledger.`}
        confirmText="Confirm Reservation"
        variant="primary"
      />
    </div>
  );
}
