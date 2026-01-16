'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Booking } from '@/types';
import { Search, Filter, Eye, XCircle, MoreHorizontal, Download, Trash2, CheckCircle2, EyeOff, Archive, FileText, History, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import clsx from 'clsx';

export default function BookingsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'active' | 'archived'>('active');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [hideAmounts, setHideAmounts] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState<number | null>(null);
  
  const actionMenuRef = useRef<HTMLDivElement>(null);

  const fetchBookings = useCallback(() => adminApiService.getBookings(), []);
  const { data: bookings, isLoading, setData } = useAdminData(fetchBookings);

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings.filter(booking => {
      const matchesSearch = 
        booking.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.room_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.id.toString().includes(searchQuery);
      
      const isArchivedMatch = viewMode === 'archived' ? booking.is_archived : !booking.is_archived;
      const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
      
      return matchesSearch && matchesStatus && isArchivedMatch;
    });
  }, [bookings, searchQuery, filterStatus, viewMode]);

  // Click Outside Actions Menu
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

  const handleArchiveRequest = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsArchiveModalOpen(true);
    setShowMoreActions(null);
  };

  const confirmArchive = async () => {
    if (!selectedBooking) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const token = localStorage.getItem('bnb_token');
      await fetch(`${API_URL}/bookings/${selectedBooking.id}/archive`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setData(prev => prev?.map(b => b.id === selectedBooking.id ? { ...b, is_archived: true } : b) || null);
      setIsArchiveModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestore = async (id: number) => {
    // In real app: PATCH /api/v1/bookings/:id/restore
    setData(prev => prev?.map(b => b.id === id ? { ...b, is_archived: false } : b) || null);
  };

  const confirmDelete = async () => {
    if (!selectedBooking) return;
    setData(prev => prev?.filter(b => b.id !== selectedBooking.id) || null);
    setIsDeleteModalOpen(false);
  };

  const confirmStatusUpdate = async () => {
    if (!selectedBooking) return;
    setData(prev => prev?.map(b => b.id === selectedBooking.id ? { ...b, status: targetStatus as any } : b) || null);
    setIsStatusModalOpen(false);
  };

  const handleDownloadInvoice = (booking: Booking) => {
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; line-height: 1.6; }
          .container { width: 800px; margin: 40px auto; padding: 40px; border: 1px solid #eee; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #EB5E28; padding-bottom: 20px; margin-bottom: 40px; }
          .logo { color: #EB5E28; font-size: 32px; font-weight: 900; letter-spacing: -2px; }
          .invoice-title { font-size: 24px; color: #999; text-transform: uppercase; letter-spacing: 2px; }
          .section { margin-bottom: 30px; }
          .section-title { font-size: 12px; font-bold: bold; text-transform: uppercase; color: #999; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-bottom: 15px; }
          .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; }
          .label { font-size: 11px; color: #999; text-transform: uppercase; }
          .value { font-weight: bold; font-size: 14px; }
          .table { width: 100%; border-collapse: collapse; margin-top: 30px; }
          .table th { background: #f9f9f9; padding: 15px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666; }
          .table td { padding: 15px; border-bottom: 1px solid #eee; font-size: 14px; }
          .total-box { margin-top: 40px; background: #252422; color: #FFFCF2; padding: 30px; border-radius: 15px; display: flex; justify-content: space-between; align-items: center; }
          .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">AIRBnb</div>
            <div class="invoice-title">Official Receipt</div>
          </div>
          <div class="section">
            <div class="grid">
              <div>
                <div class="label">Billed To</div>
                <div class="value">${booking.user_name}</div>
                <div class="value" style="font-weight: normal; font-size: 12px;">Verified Guest Account</div>
              </div>
              <div style="text-align: right;">
                <div class="label">Reference ID</div>
                <div class="value" style="color: #EB5E28;">BNB-${booking.id}</div>
                <div class="label" style="margin-top: 10px;">Date Issued</div>
                <div class="value">${new Date().toLocaleDateString()}</div>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="section-title">Stay Information</div>
            <div class="grid">
              <div>
                <div class="label">Property</div>
                <div class="value">${booking.room_name}</div>
              </div>
              <div>
                <div class="label">Duration</div>
                <div class="value">${booking.check_in} — ${booking.check_out}</div>
              </div>
            </div>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Accommodation (All Inclusive)</td>
                <td style="text-align: right;">$${booking.total_amount}.00</td>
              </tr>
              <tr>
                <td>Service Fee</td>
                <td style="text-align: right;">$0.00</td>
              </tr>
            </tbody>
          </table>
          <div class="total-box">
            <div>
              <div class="label" style="color: #CCC5B9;">Total Amount (USD)</div>
              <div style="font-size: 32px; font-weight: bold;">$${booking.total_amount}.00</div>
            </div>
            <div style="text-align: right;">
              <div class="label" style="color: #CCC5B9;">Payment Status</div>
              <div style="color: #4ade80; text-transform: uppercase; font-size: 18px; font-weight: bold;">${booking.status}</div>
            </div>
          </div>
          <div class="footer">
            Generated via AIRBnb Management Console. This is a computer-generated document. No signature required.
          </div>
        </div>
      </body>
      </html>
    `;
    
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Invoice_BNB_${booking.id}.html`;
    link.click();
    setShowMoreActions(null);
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
          <div className="text-[10px] uppercase tracking-[0.1em] font-bold text-bnb-silver/40">Registered Guest</div>
        </div>
      )
    },
    {
      header: 'Room',
      accessor: (item: Booking) => <span className="font-medium text-bnb-silver text-sm">{item.room_name}</span>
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
        return <Badge variant={variants[item.status] || 'neutral'}>{item.status}</Badge>;
      }
    },
    {
      header: 'Amount',
      accessor: (item: Booking) => (
        <span className={clsx("font-bold text-bnb-accent text-sm transition-all duration-500", hideAmounts && "blur-sm grayscale")}>
          ${item.total_amount?.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Booking) => (
        <div className="flex gap-2 relative">
          {viewMode === 'active' ? (
            <>
              <button onClick={() => handleStatusUpdate(item, 'confirmed')} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all" title="Confirm Stay">
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <div className="relative">
                <button 
                  onClick={() => setShowMoreActions(showMoreActions === item.id ? null : item.id)}
                  className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-bnb-silver transition-all"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                
                {showMoreActions === item.id && (
                  <div 
                    ref={actionMenuRef}
                    className="absolute right-0 top-full mt-2 w-48 glass-panel rounded-2xl overflow-hidden border-white/10 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200"
                  >
                    <button 
                      onClick={() => handleArchiveRequest(item)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                    >
                      <Archive className="w-4 h-4" /> Archive Record
                    </button>
                    <button 
                      onClick={() => handleDownloadInvoice(item)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all border-t border-white/5"
                    >
                      <FileText className="w-4 h-4" /> View Invoice
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button 
              onClick={() => handleRestore(item.id)}
              className="h-9 px-4 flex items-center justify-center gap-2 rounded-xl bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent hover:bg-bnb-accent hover:text-bnb-cream transition-all text-xs font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restore
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Reservations</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage and track all guest stays and historical data.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
            <button onClick={() => setViewMode('active')} className={clsx("px-6 py-2 rounded-xl text-xs font-bold transition-all", viewMode === 'active' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40 hover:text-bnb-silver")}>Active</button>
            <button onClick={() => setViewMode('archived')} className={clsx("px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", viewMode === 'archived' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/40 hover:text-bnb-silver")}><History className="w-3 h-3"/> Archives</button>
          </div>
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
          <button onClick={() => setHideAmounts(!hideAmounts)} className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-bnb-silver transition-all">
            {hideAmounts ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredBookings} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        onConfirm={confirmArchive}
        title="Archive Reservation"
        message="This will hide the reservation from the active list. You can restore it later from the Archives tab."
        confirmText="Archive"
        variant="primary"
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
